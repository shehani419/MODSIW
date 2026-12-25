// Turns unit Markdown into HTML, with KaTeX formulas and inline SVG diagrams.
// Pure functions with no file access, so they are easy to test.
import katex from "katex";
import { Marked } from "marked";

export type Frontmatter = Record<string, string | null>;

/** Split "---\nkey: value\n---\nbody" into its fields and the body. */
export function parseFrontmatter(source: string): { data: Frontmatter; body: string } {
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(text);
  if (!match) return { data: {}, body: text };
  const data: Frontmatter = {};
  for (const line of match[1].split("\n")) {
    const i = line.indexOf(":");
    if (i === -1) continue;
    const key = line.slice(0, i).trim();
    const raw = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
    data[key] = raw === "" || raw === "null" ? null : raw;
  }
  return { data, body: text.slice(match[0].length) };
}

/** Remove <!-- notes for writers -->, which students should not see. */
export function stripComments(md: string): string {
  return md.replace(/<!--[\s\S]*?-->/g, "");
}

/**
 * Split Markdown at headings of one level, e.g. "## ".
 * Returns the text before the first heading, and each heading with its body.
 */
export function splitByHeading(
  md: string,
  level: 2 | 3,
): { intro: string; sections: { title: string; body: string }[] } {
  const marker = "#".repeat(level) + " ";
  const lines = md.split("\n");
  const intro: string[] = [];
  const sections: { title: string; body: string[] }[] = [];
  for (const line of lines) {
    if (line.startsWith(marker)) {
      sections.push({ title: line.slice(marker.length).trim(), body: [] });
    } else if (sections.length) {
      sections[sections.length - 1].body.push(line);
    } else {
      intro.push(line);
    }
  }
  return {
    intro: intro.join("\n").trim(),
    sections: sections.map((s) => ({ title: s.title, body: s.body.join("\n").trim() })),
  };
}

/** Remove the first "# Title" line. The page shows the title itself. */
export function stripTitle(md: string): string {
  return md.replace(/^\s*# .*\n?/, "");
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Resolves "diagrams/x.svg" to the SVG text, or undefined if not found. */
export type DiagramResolver = (href: string) => string | undefined;

/**
 * Render Markdown to HTML.
 * - $...$ and $$...$$ become KaTeX formulas.
 * - Images under diagrams/ are inlined as SVG data, so no extra download.
 * - Raw HTML in the Markdown is not passed through.
 */
export function renderMarkdown(md: string, resolveDiagram?: DiagramResolver): string {
  const formulas: string[] = [];
  const keep = (html: string) => `KATEXFORMULA${formulas.push(html) - 1}END`;

  let text = stripComments(md);
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex: string) =>
    keep(katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false })),
  );
  text = text.replace(/(?<![\\$])\$([^$\n]+?)\$/g, (_, tex: string) =>
    keep(katex.renderToString(tex.trim(), { displayMode: false, throwOnError: false })),
  );

  const marked = new Marked({
    gfm: true,
    renderer: {
      html: ({ text: raw }) => escapeHtml(raw),
      image: ({ href, text: alt }) => {
        const svg = resolveDiagram?.(href);
        if (!svg) return `<span class="missing-image">${escapeHtml(alt)}</span>`;
        const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
        return `<img class="diagram" src="${src}" alt="${escapeHtml(alt)}" loading="lazy">`;
      },
      link(token) {
        const label = this.parser.parseInline(token.tokens);
        const safe = /^(https?:|mailto:|#|\/)/i.test(token.href) ? token.href : "#";
        return `<a href="${escapeHtml(safe)}" rel="noopener noreferrer">${label}</a>`;
      },
    },
  });

  const html = marked.parse(text, { async: false });
  return html.replace(/KATEXFORMULA(\d+)END/g, (_, i: string) => formulas[Number(i)]);
}

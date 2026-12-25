import { describe, expect, it } from "vitest";
import { parseFrontmatter, renderMarkdown, splitByHeading } from "@/lib/markdown";

describe("parseFrontmatter", () => {
  it("reads fields and body", () => {
    const { data, body } = parseFrontmatter("---\nstatus: draft\ncheckedBy: null\n---\n# Hi\n");
    expect(data).toEqual({ status: "draft", checkedBy: null });
    expect(body).toBe("# Hi\n");
  });

  it("handles Windows line endings", () => {
    expect(parseFrontmatter("---\r\nstatus: draft\r\n---\r\nx").data.status).toBe("draft");
  });
});

describe("splitByHeading", () => {
  it("splits question, hint and answer", () => {
    const md = "Question text\n\n### Hint\nA hint\n\n### Answer\nThe answer";
    const { intro, sections } = splitByHeading(md, 3);
    expect(intro).toBe("Question text");
    expect(sections.map((s) => s.body)).toEqual(["A hint", "The answer"]);
  });
});

describe("renderMarkdown", () => {
  it("renders inline and display formulas with KaTeX", () => {
    const html = renderMarkdown("Union $A \\cup B$\n\n$$n(A)$$");
    expect(html).toContain('class="katex"');
    expect(html).toContain("katex-display");
    expect(html).not.toContain("KATEXFORMULA");
  });

  it("does not pass raw HTML through", () => {
    const html = renderMarkdown('<script>alert("x")</script>');
    expect(html).not.toContain("<script>");
  });

  it("removes writer notes", () => {
    expect(renderMarkdown("<!-- note -->\nText")).not.toContain("note");
  });

  it("inlines diagrams and blocks unsafe links", () => {
    const html = renderMarkdown("![Venn](diagrams/venn.svg) [x](javascript:alert(1))", (href) =>
      href === "diagrams/venn.svg" ? "<svg></svg>" : undefined,
    );
    expect(html).toContain("data:image/svg+xml;base64,");
    expect(html).toContain('href="#"');
  });
});

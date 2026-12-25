// Checks syllabus, paper format and subject past paper files, and unit names.
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { isStatus } from "@/lib/status";
import { RESERVED_UNIT_NAMES } from "@/lib/routes";

const CONTENT = path.join(import.meta.dirname, "..", "content");

function walk(dir: string, name: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return walk(full, name);
    return e.name === name ? [full] : [];
  });
}

const read = (f: string) => JSON.parse(fs.readFileSync(f, "utf8"));
const rel = (f: string) => path.relative(CONTENT, f).replace(/\\/g, "/");

describe("syllabus files", () => {
  for (const file of walk(CONTENT, "syllabus.json")) {
    it(`${rel(file)} is valid`, () => {
      const s = read(file);
      expect(isStatus(s.status)).toBe(true);
      expect(s.source.title).toBeTruthy();
      expect(Array.isArray(s.topics) && s.topics.length > 0).toBe(true);
      const ids = s.topics.map((t: { id: string }) => t.id);
      expect(new Set(ids).size).toBe(ids.length);
      if (s.status === "teacher-checked") {
        expect(s.source.url).toMatch(/^https:\/\//);
      }
    });
  }
});

describe("paper format files", () => {
  for (const file of walk(CONTENT, "paper-format.json")) {
    it(`${rel(file)} is valid`, () => {
      const f = read(file);
      expect(isStatus(f.status)).toBe(true);
      expect(f.parts.length).toBeGreaterThan(0);
      if (f.status === "teacher-checked") {
        for (const p of f.parts) {
          expect(p.questions, `${p.id} questions`).toBeGreaterThan(0);
          expect(p.marksEach, `${p.id} marksEach`).toBeGreaterThan(0);
        }
      }
    });
  }
});

describe("subject past papers", () => {
  // Subject-level files sit at content/<lang>/<level>/<subject>/past-papers.json
  const files = walk(CONTENT, "past-papers.json").filter((f) => rel(f).split("/").length === 4);

  it("exist for the sample subject", () => {
    expect(files.length).toBeGreaterThan(0);
  });

  for (const file of files) {
    it(`${rel(file)} has links only, unless permission is recorded`, () => {
      const json = read(file);
      expect(isStatus(json.status)).toBe(true);
      for (const p of json.papers) {
        if (p.storedCopy) expect(p.permissionRef).toBeTruthy();
        for (const url of [p.paperUrl, p.markingSchemeUrl]) {
          if (url) expect(url).toMatch(/^https:\/\//);
        }
      }
    });
  }
});

describe("unit names", () => {
  it("do not use names reserved for dashboard pages", () => {
    const units = walk(CONTENT, "meta.json").map((f) => read(f).unit);
    expect(units.filter((u: string) => RESERVED_UNIT_NAMES.includes(u))).toEqual([]);
  });
});

describe("loaders hide drafts", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  const address = { lang: "si", level: "ol", subject: "maths", grade: "10" };

  it("hide the draft syllabus, format and past papers from users", async () => {
    vi.stubEnv("SHOW_DRAFTS", "");
    const { getSyllabus, getPaperFormat, listPastPapers } = await import("@/lib/content");
    expect(getSyllabus(address)).toBeUndefined();
    expect(getPaperFormat(address)).toBeUndefined();
    expect(listPastPapers(address)).toBeUndefined();
  });

  it("show them when previewing drafts, skipping papers without links", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("SHOW_DRAFTS", "true");
    const { getSyllabus, getPaperFormat, listPastPapers } = await import("@/lib/content");
    expect(getSyllabus(address)?.topics[0].unit).toBe("sets");
    expect(getPaperFormat(address)?.parts.length).toBe(2);
    expect(listPastPapers(address)?.papers).toEqual([]);
  });
});

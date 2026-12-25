// Checks every unit folder in content/.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseFrontmatter } from "@/lib/markdown";
import { isStatus } from "@/lib/status";

const CONTENT = path.join(__dirname, "..", "content");
const REQUIRED = [
  "meta.json",
  "lesson.md",
  "videos.json",
  "questions.md",
  "past-papers.json",
  "fact-cards.md",
];

function findUnitDirs(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory());
  if (fs.existsSync(path.join(dir, "meta.json"))) return [dir];
  return entries.flatMap((e) => findUnitDirs(path.join(dir, e.name)));
}

const units = findUnitDirs(CONTENT);

describe("content", () => {
  it("has at least one unit", () => {
    expect(units.length).toBeGreaterThan(0);
  });

  for (const dir of units) {
    const name = path.relative(CONTENT, dir).replace(/\\/g, "/");

    describe(name, () => {
      it("has every required file", () => {
        expect(REQUIRED.filter((f) => !fs.existsSync(path.join(dir, f)))).toEqual([]);
      });

      it("every file has a valid status", () => {
        for (const f of REQUIRED) {
          const text = fs.readFileSync(path.join(dir, f), "utf8");
          const status = f.endsWith(".json")
            ? JSON.parse(text).status
            : parseFrontmatter(text).data.status;
          expect(isStatus(status), `${f} status "${status}"`).toBe(true);
        }
      });

      it("meta.json matches the folder it is in", () => {
        const meta = JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8"));
        const [lang, level, subject, grade, folder] = name.split("/");
        expect(meta.language).toBe(lang);
        expect(meta.level).toBe(level);
        expect(meta.subject).toBe(subject);
        expect(`grade-${meta.grade}`).toBe(grade);
        expect(folder.endsWith(`-${meta.unit}`)).toBe(true);
      });

      it("teacher-checked files say who checked them and when", () => {
        for (const f of REQUIRED) {
          const text = fs.readFileSync(path.join(dir, f), "utf8");
          const data = f.endsWith(".json") ? JSON.parse(text) : parseFrontmatter(text).data;
          if (data.status === "teacher-checked") {
            expect(data.checkedBy, `${f} checkedBy`).toBeTruthy();
            expect(data.checkedOn, `${f} checkedOn`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
          }
        }
      });

      it("past papers are links only, unless permission is recorded", () => {
        const json = JSON.parse(fs.readFileSync(path.join(dir, "past-papers.json"), "utf8"));
        for (const p of json.papers) {
          if (p.storedCopy) expect(p.permissionRef).toBeTruthy();
        }
      });

      it("diagrams are SVG only", () => {
        const diagrams = path.join(dir, "diagrams");
        if (!fs.existsSync(diagrams)) return;
        expect(fs.readdirSync(diagrams).filter((f) => !f.endsWith(".svg"))).toEqual([]);
      });
    });
  }
});

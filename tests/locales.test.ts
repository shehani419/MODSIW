// Every language file must have exactly the same keys as si.json.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { languages } from "@/lib/config";

const dir = path.join(__dirname, "..", "locales");

function keys(obj: unknown, prefix = ""): string[] {
  if (typeof obj !== "object" || obj === null) return [prefix];
  return Object.entries(obj).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k));
}

const load = (code: string) => JSON.parse(fs.readFileSync(path.join(dir, `${code}.json`), "utf8"));
const reference = keys(load("si")).sort();

describe("locales", () => {
  for (const lang of languages) {
    it(`${lang.code}.json has the same keys as si.json`, () => {
      expect(keys(load(lang.code)).sort()).toEqual(reference);
    });

    it(`${lang.code}.json has no empty words`, () => {
      const empty = keys(load(lang.code)).filter((k) => {
        const value = k.split(".").reduce((o, p) => o[p], load(lang.code));
        return typeof value !== "string" || value.trim() === "";
      });
      expect(empty).toEqual([]);
    });
  }

  it("every config nameKey exists in the words", async () => {
    const { levels, subjects } = await import("@/lib/config");
    const all = new Set(reference);
    const needed = [...languages, ...levels, ...subjects].map((x) => x.nameKey);
    expect(needed.filter((k) => !all.has(k))).toEqual([]);
  });
});

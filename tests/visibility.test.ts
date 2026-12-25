// Students must only ever see teacher-checked content.
import { afterEach, describe, expect, it, vi } from "vitest";
import { draftsAllowed, isVisible } from "@/lib/status";

const env = (vars: Record<string, string>) => vars as unknown as NodeJS.ProcessEnv;

describe("isVisible", () => {
  it("shows teacher-checked content", () => {
    expect(isVisible("teacher-checked", env({ NODE_ENV: "production" }))).toBe(true);
  });

  it("hides drafts by default", () => {
    expect(isVisible("draft", env({ NODE_ENV: "development" }))).toBe(false);
  });

  it("shows drafts only in development with SHOW_DRAFTS=true", () => {
    expect(isVisible("draft", env({ NODE_ENV: "development", SHOW_DRAFTS: "true" }))).toBe(true);
  });

  it("never shows drafts in production, even with SHOW_DRAFTS=true", () => {
    expect(draftsAllowed(env({ NODE_ENV: "production", SHOW_DRAFTS: "true" }))).toBe(false);
    expect(isVisible("draft", env({ NODE_ENV: "production", SHOW_DRAFTS: "true" }))).toBe(false);
  });
});

describe("content loader", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  const address = { lang: "si", level: "ol", subject: "maths", grade: "10" };

  it("does not list the draft sample unit to students", async () => {
    vi.stubEnv("SHOW_DRAFTS", "");
    const { listUnits, getUnit } = await import("@/lib/content");
    expect(listUnits(address)).toEqual([]);
    expect(getUnit(address, "sets")).toBeUndefined();
  });

  it("shows the draft sample unit when previewing drafts", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("SHOW_DRAFTS", "true");
    const { listUnits, getUnit } = await import("@/lib/content");
    expect(listUnits(address).map((u) => u.unit)).toEqual(["sets"]);
    const unit = getUnit(address, "sets");
    expect(unit?.meta.status).toBe("draft");
    expect(unit?.questions?.data.length).toBe(2);
    expect(unit?.factCards?.data.length).toBe(3);
  });

  it("refuses unsafe folder names", async () => {
    const { listUnits } = await import("@/lib/content");
    expect(listUnits({ ...address, lang: "../.." })).toEqual([]);
  });
});

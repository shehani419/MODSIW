// Loads button and menu words from locales/<code>.json.
// The files are read by language code, so a new language needs only a new
// file and a line in config/languages.json, not a code change.
import fs from "node:fs";
import path from "node:path";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import type si from "../../locales/si.json";
import { isEnabledLanguage } from "./config";

/** si.json is the reference. Every other file must have the same keys. */
export type Dictionary = typeof si;

const cache = new Map<string, Dictionary>();

export function loadDictionary(code: string): Dictionary {
  if (!isEnabledLanguage(code)) throw new Error(`Language not enabled: ${code}`);
  // Keep words in memory on the live site. In development, read the file
  // each time, so edits show without restarting the server.
  const useCache = process.env.NODE_ENV === "production";
  let dict = useCache ? cache.get(code) : undefined;
  if (!dict) {
    const file = path.join(process.cwd(), "locales", `${code}.json`);
    dict = JSON.parse(fs.readFileSync(file, "utf8")) as Dictionary;
    if (useCache) cache.set(code, dict);
  }
  return dict;
}

/** The dictionary for the language in the current address (/si/..., /en/...). */
export async function getDictionary(): Promise<Dictionary> {
  const code = await lang();
  if (!isEnabledLanguage(code)) notFound();
  return loadDictionary(code);
}

/** Look up a dotted key such as "subject.maths". Returns the key if missing. */
export function t(dict: Dictionary, key: string): string {
  let value: unknown = dict;
  for (const part of key.split(".")) {
    if (value && typeof value === "object" && part in value) {
      value = (value as Record<string, unknown>)[part];
    } else {
      return key;
    }
  }
  return typeof value === "string" ? value : key;
}

// Reads the lists in config/. Pages use these lists instead of hard-coding
// languages, levels or subjects, so adding one needs no code change.
import languagesJson from "../../config/languages.json";
import levelsJson from "../../config/levels.json";
import subjectsJson from "../../config/subjects.json";

export type Language = (typeof languagesJson.languages)[number];
export type Level = (typeof levelsJson.levels)[number];
export type Subject = (typeof subjectsJson.subjects)[number];

export const languages: Language[] = languagesJson.languages;
export const levels: Level[] = levelsJson.levels;
export const subjects: Subject[] = subjectsJson.subjects;

export const enabledLanguages = languages.filter((l) => l.enabled);
export const enabledLevels = levels.filter((l) => l.enabled);

export const defaultLanguage =
  languages.find((l) => l.default && l.enabled)?.code ?? enabledLanguages[0].code;

export function isEnabledLanguage(code: string): boolean {
  return enabledLanguages.some((l) => l.code === code);
}

export function getLevel(code: string): Level | undefined {
  return enabledLevels.find((l) => l.code === code);
}

export function subjectsForLevel(levelCode: string): Subject[] {
  return subjects.filter((s) => s.enabled && s.levels.includes(levelCode));
}

export function getSubject(levelCode: string, code: string): Subject | undefined {
  return subjectsForLevel(levelCode).find((s) => s.code === code);
}

/** True when the grade belongs to the level, e.g. ("ol", "10"). */
export function isGradeOf(level: Level, grade: string): boolean {
  return level.grades.some((g) => String(g) === grade);
}

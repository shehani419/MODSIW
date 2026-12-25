// Builds what the AI may read for one subject and grade: our team's
// syllabus summary and the teacher-checked lessons. Nothing from other
// subjects or grades is included. This is the "subject lock".
import { getLevel, getSubject, isEnabledLanguage, isGradeOf, languages } from "@/lib/config";
import {
  getPaperFormat,
  getSyllabus,
  getUnitSourceText,
  listUnits,
  type PaperFormat,
  type SyllabusTopic,
  type UnitAddress,
} from "@/lib/content";
import { loadDictionary, t } from "@/lib/i18n";

export type SubjectContext = {
  address: UnitAddress;
  subjectName: string;
  languageName: string;
  topics: SyllabusTopic[];
  paperFormat?: PaperFormat;
  /** The text the AI reads. Built the same way every time, so it can be cached. */
  text: string;
};

/** English names, because the instructions to the AI are in English. */
function englishName(nameKey: string): string {
  return t(loadDictionary("en"), nameKey);
}

function topicText(topic: SyllabusTopic): string {
  const lines = [`[${topic.id}] Chapter ${topic.chapter}: ${topic.title}`];
  if (topic.sections.length) lines.push(`  Sections: ${topic.sections.join("; ")}`);
  if (topic.competency) lines.push(`  Competency: ${topic.competency}`);
  if (topic.learningOutcomes.length) {
    lines.push("  Learning outcomes:", ...topic.learningOutcomes.map((o) => `  - ${o}`));
  }
  return lines.join("\n");
}

function formatText(format: PaperFormat): string {
  const lines = [`Paper format (duration: ${format.durationMinutes ?? "not set"} minutes):`];
  for (const part of format.parts) {
    lines.push(
      `- [${part.id}] ${part.title}: ${part.questionType}, ` +
        `${part.questions ?? "any number of"} questions, ${part.marksEach ?? "any"} marks each`,
    );
  }
  return lines.join("\n");
}

/**
 * The context for one subject and grade, or undefined when the address is
 * unknown or there is no visible syllabus yet.
 */
export function buildSubjectContext(address: UnitAddress): SubjectContext | undefined {
  const level = getLevel(address.level);
  const subject = getSubject(address.level, address.subject);
  const language = languages.find((l) => l.code === address.lang);
  if (!level || !subject || !language || !isEnabledLanguage(address.lang)) return undefined;
  if (!isGradeOf(level, address.grade)) return undefined;

  const syllabus = getSyllabus(address);
  if (!syllabus || syllabus.topics.length === 0) return undefined;

  const subjectName = englishName(subject.nameKey);
  // The locale files name each language in its own script, so ask Intl for the English name.
  const languageName = new Intl.DisplayNames(["en"], { type: "language" }).of(language.code) ?? language.code;
  const paperFormat = getPaperFormat(address);

  const lessons = listUnits(address)
    .map((unit) => {
      const body = getUnitSourceText(address, unit.unit);
      return body ? `<lesson unit="${unit.unit}" title="${unit.title}">\n${body}\n</lesson>` : undefined;
    })
    .filter((x): x is string => !!x);

  const text = [
    `Subject: ${subjectName}`,
    `Level: ${englishName(level.nameKey)}`,
    `Grade: ${address.grade}`,
    `Students' language: ${languageName}`,
    "",
    `Syllabus topics (from ${syllabus.source.title}, ${syllabus.source.publisher}):`,
    ...syllabus.topics.map(topicText),
    ...(paperFormat ? ["", formatText(paperFormat)] : []),
    ...(lessons.length ? ["", "Teacher-checked lessons:", ...lessons] : []),
  ].join("\n");

  return { address, subjectName, languageName, topics: syllabus.topics, paperFormat, text };
}

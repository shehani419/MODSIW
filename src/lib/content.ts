// Loads units from the content/ folder.
// Later the teacher dashboard will save units in Supabase, and this file will
// read from there instead. Pages only use the functions below, so they will
// not need to change.
import "server-only";
import fs from "node:fs";
import path from "node:path";
import {
  parseFrontmatter,
  renderMarkdown,
  splitByHeading,
  stripComments,
  stripTitle,
} from "./markdown";
import { isVisible, isStatus, type Status } from "./status";

const SAFE_SEGMENT = /^[a-z0-9-]+$/;

/** A path inside content/. Kept in one place so builds only include content/. */
function contentPath(...parts: string[]): string {
  return path.join(process.cwd(), "content", ...parts);
}

export type UnitMeta = {
  id: string;
  language: string;
  level: string;
  subject: string;
  grade: number;
  unit: string;
  order: number;
  title: string;
  summary: string;
  keywords: string[];
  status: Status;
  checkedBy: string | null;
  checkedOn: string | null;
};

export type Part<T> = { status: Status; data: T };

export type Question = { title: string; questionHtml: string; hintHtml: string; answerHtml: string };
export type FactCard = { title: string; html: string };
export type Video = { youtubeId: string; title: string; channel: string };
export type PastPaper = {
  year: number | null;
  paper: string;
  questionNumbers: number[];
  url: string;
  publisher: string;
};

export type Unit = {
  meta: UnitMeta;
  lesson?: Part<string>;
  videos?: Part<Video[]>;
  questions?: Part<Question[]>;
  pastPapers?: Part<PastPaper[]>;
  factCards?: Part<FactCard[]>;
};

export type UnitAddress = { lang: string; level: string; subject: string; grade: string };

/** Folder parts for one grade, e.g. ["si", "ol", "maths", "grade-10"]. */
function gradeParts({ lang, level, subject, grade }: UnitAddress): string[] | undefined {
  if (![lang, level, subject, grade].every((s) => SAFE_SEGMENT.test(s))) return undefined;
  return [lang, level, subject, `grade-${grade}`];
}

function unitFolders(grade: string[]): string[] {
  const dir = contentPath(...grade);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && SAFE_SEGMENT.test(d.name))
    .map((d) => d.name);
}

function readText(unit: string[], ...file: string[]): string | undefined {
  const full = contentPath(...unit, ...file);
  return fs.existsSync(full) ? fs.readFileSync(full, "utf8") : undefined;
}

function readJson<T>(unit: string[], name: string): T | undefined {
  const text = readText(unit, name);
  return text === undefined ? undefined : (JSON.parse(text) as T);
}

function readMeta(unit: string[]): UnitMeta | undefined {
  const meta = readJson<UnitMeta>(unit, "meta.json");
  if (!meta || !isStatus(meta.status)) return undefined;
  return meta;
}

/** Units of one grade that students may see, in syllabus order. */
export function listUnits(address: UnitAddress): UnitMeta[] {
  const grade = gradeParts(address);
  if (!grade) return [];
  return unitFolders(grade)
    .map((folder) => readMeta([...grade, folder]))
    .filter((m): m is UnitMeta => !!m && isVisible(m.status))
    .sort((a, b) => a.order - b.order);
}

function findUnit(address: UnitAddress, unit: string): string[] | undefined {
  const grade = gradeParts(address);
  if (!grade || !SAFE_SEGMENT.test(unit)) return undefined;
  const folder = unitFolders(grade).find((f) => readMeta([...grade, f])?.unit === unit);
  return folder ? [...grade, folder] : undefined;
}

function diagramResolver(unit: string[]) {
  return (href: string) => {
    const m = /^diagrams\/([a-z0-9-]+\.svg)$/.exec(href);
    return m ? readText(unit, "diagrams", m[1]) : undefined;
  };
}

function readMarkdownPart(unitDir: string[], name: string) {
  const text = readText(unitDir, name);
  if (text === undefined) return undefined;
  const { data, body } = parseFrontmatter(text);
  const status = data.status ?? "";
  if (!isStatus(status) || !isVisible(status)) return undefined;
  return { status, body: stripTitle(stripComments(body)) };
}

function visibleJsonPart<T, K extends string>(unitDir: string[], name: string, key: K) {
  const json = readJson<{ status: string } & Record<K, T[]>>(unitDir, name);
  if (!json || !isStatus(json.status) || !isVisible(json.status)) return undefined;
  return { status: json.status, items: json[key] ?? [] };
}

/** One unit with only the parts students may see. */
export function getUnit(address: UnitAddress, unit: string): Unit | undefined {
  const unitDir = findUnit(address, unit);
  if (!unitDir) return undefined;
  const meta = readMeta(unitDir);
  if (!meta || !isVisible(meta.status)) return undefined;
  const diagrams = diagramResolver(unitDir);
  const result: Unit = { meta };

  const lesson = readMarkdownPart(unitDir, "lesson.md");
  if (lesson) result.lesson = { status: lesson.status, data: renderMarkdown(lesson.body, diagrams) };

  const questions = readMarkdownPart(unitDir, "questions.md");
  if (questions) {
    const data = splitByHeading(questions.body, 2).sections.map((s) => {
      // Inside each question: question text, then "### hint", then "### answer".
      const parts = splitByHeading(s.body, 3);
      return {
        title: s.title,
        questionHtml: renderMarkdown(parts.intro, diagrams),
        hintHtml: renderMarkdown(parts.sections[0]?.body ?? "", diagrams),
        answerHtml: renderMarkdown(parts.sections[1]?.body ?? "", diagrams),
      };
    });
    if (data.length) result.questions = { status: questions.status, data };
  }

  const cards = readMarkdownPart(unitDir, "fact-cards.md");
  if (cards) {
    const data = splitByHeading(cards.body, 2).sections.map((s) => ({
      title: s.title,
      html: renderMarkdown(s.body, diagrams),
    }));
    if (data.length) result.factCards = { status: cards.status, data };
  }

  const videos = visibleJsonPart<Video, "videos">(unitDir, "videos.json", "videos");
  if (videos) {
    const data = videos.items.filter((v) => /^[A-Za-z0-9_-]{11}$/.test(v.youtubeId));
    if (data.length) result.videos = { status: videos.status, data };
  }

  const papers = visibleJsonPart<PastPaper, "papers">(unitDir, "past-papers.json", "papers");
  if (papers) {
    const data = papers.items.filter((p) => /^https:\/\//.test(p.url));
    if (data.length) result.pastPapers = { status: papers.status, data };
  }

  return result;
}

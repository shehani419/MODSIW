// Creates a new unit folder from a topic in the grade's syllabus.json.
//
//   npm run new-unit -- <language> <level> <subject> <grade> <unit>
//   npm run new-unit -- si ol maths 10 logarithms-1
//
// The folder gets the chapter number and every file a unit needs, all marked
// "draft". Run it with no unit name to list the topics of a grade.
import fs from "node:fs";
import path from "node:path";

const [lang, level, subject, grade, unit] = process.argv.slice(2);
const SAFE = /^[a-z0-9-]+$/;

function fail(message) {
  console.error(`\n${message}\n`);
  process.exit(1);
}

if (![lang, level, subject, grade].every((s) => s && SAFE.test(s))) {
  fail("Usage: npm run new-unit -- <language> <level> <subject> <grade> <unit>\n" +
    "Example: npm run new-unit -- si ol maths 10 logarithms-1");
}

const gradeDir = path.join(process.cwd(), "content", lang, level, subject, `grade-${grade}`);
const syllabusFile = path.join(gradeDir, "syllabus.json");
if (!fs.existsSync(syllabusFile)) fail(`No syllabus found: ${syllabusFile}`);
const syllabus = JSON.parse(fs.readFileSync(syllabusFile, "utf8"));

if (!unit) {
  console.log(`\nTopics in ${lang}/${level}/${subject}/grade-${grade}:\n`);
  for (const t of syllabus.topics) {
    const exists = fs.existsSync(path.join(gradeDir, `${String(t.chapter).padStart(2, "0")}-${t.unit}`));
    console.log(`  ${String(t.chapter).padStart(2)}. ${t.unit.padEnd(48)} ${exists ? "(created)" : ""}`);
  }
  process.exit(0);
}

const topic = syllabus.topics.find((t) => t.unit === unit);
if (!topic) fail(`"${unit}" is not a topic in ${syllabusFile}. Run without a unit name to list them.`);

const folder = path.join(gradeDir, `${String(topic.chapter).padStart(2, "0")}-${unit}`);
if (fs.existsSync(folder)) fail(`Already exists: ${folder}`);

// Headings inside the new files. The website reads parts by order, not by
// these words, so any language works.
const words = {
  si: { intro: "හැඳින්වීම", hint: "ඉඟිය", answer: "විසඳුම", question: "ප්‍රශ්නය", summary: "සාරාංශය" },
  en: { intro: "Introduction", hint: "Hint", answer: "Worked answer", question: "Question", summary: "Summary" },
};
const w = words[lang] ?? words.en;
const front = "---\nstatus: draft\ncheckedBy: null\ncheckedOn: null\n---\n\n";
const sections = topic.sections?.length
  ? topic.sections.map((s) => `## ${s}\n\nPLACEHOLDER\n`).join("\n")
  : "## PLACEHOLDER\n\nPLACEHOLDER\n";

const files = {
  "meta.json": JSON.stringify(
    {
      id: `${level}-${subject}-${grade}-${unit}`,
      language: lang,
      level,
      subject,
      grade: Number(grade),
      unit,
      order: topic.chapter,
      title: topic.title,
      summary: "PLACEHOLDER",
      keywords: [],
      syllabusRef: topic.id,
      status: "draft",
      checkedBy: null,
      checkedOn: null,
    },
    null,
    2,
  ) + "\n",
  "lesson.md":
    front +
    "<!-- PLACEHOLDER. Write the lesson in our own words. Do not copy the textbook. -->\n\n" +
    `# ${topic.title}\n\n## ${w.intro}\n\nPLACEHOLDER\n\n${sections}\n## ${w.summary}\n\nPLACEHOLDER\n`,
  "questions.md":
    front +
    "<!-- PLACEHOLDER. Each question: question text, then ### hint, then ### worked answer. -->\n\n" +
    `# ${topic.title}\n\n## ${w.question} 1\n\nPLACEHOLDER\n\n### ${w.hint}\n\nPLACEHOLDER\n\n### ${w.answer}\n\nPLACEHOLDER\n`,
  "fact-cards.md":
    front +
    "<!-- PLACEHOLDER. Each card starts with ## and holds one short fact. -->\n\n" +
    `# ${topic.title}\n\n## PLACEHOLDER\n\nPLACEHOLDER\n`,
  "videos.json": JSON.stringify(
    {
      status: "draft",
      checkedBy: null,
      checkedOn: null,
      note: "Store only the YouTube video ID. Videos play in YouTube's own player.",
      videos: [{ youtubeId: "", title: "PLACEHOLDER", channel: "PLACEHOLDER", language: lang, durationMinutes: null }],
    },
    null,
    2,
  ) + "\n",
  "past-papers.json": JSON.stringify(
    {
      status: "draft",
      checkedBy: null,
      checkedOn: null,
      note: "Links only. Do not store copies of past papers unless we have written permission. See docs/past-papers-policy.md.",
      papers: [
        { year: null, paper: "PLACEHOLDER", questionNumbers: [], url: "", publisher: "PLACEHOLDER", storedCopy: false, permissionRef: null },
      ],
    },
    null,
    2,
  ) + "\n",
};

// Add a diagrams/ folder only when the unit has SVG diagrams.
fs.mkdirSync(folder, { recursive: true });
for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(folder, name), text);

console.log(`\nCreated ${path.relative(process.cwd(), folder)}`);
console.log("All files are drafts. Write them, run npm test, then ask a subject teacher to check them.\n");

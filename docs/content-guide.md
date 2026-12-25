# Content guide

For our development team, who write all the content on the site.

## Using the textbooks

The government textbooks (Educational Publications Department) are our
reference for the chapter order, what each chapter covers, and the correct
terms in Sinhala and English.

- Write everything in **our own words**. Do not copy the textbook's text,
  examples, exercises or diagrams.
- Never put the textbook PDFs in the project. If you keep them inside the
  project folder, put them in `reference/`, which git ignores.

## Writing style

- Use simple words and short sentences.
- Explain one idea at a time.
- Use the same terms as the school textbook.
- Write formulas with KaTeX: `$A \cup B$` inside a sentence, or `$$ ... $$`
  on their own line.
- Draw diagrams as SVG files in the unit's `diagrams/` folder. Keep them
  simple, with clear labels and a `<title>` that describes the diagram.

## Adding a new unit

Every unit is a chapter in the grade's `syllabus.json`.

1. List the chapters of a grade:
   ```
   npm run new-unit -- si ol maths 10
   ```
2. Create the unit from its chapter:
   ```
   npm run new-unit -- si ol maths 10 logarithms-1
   ```
   The folder is named with the chapter number, like `19-logarithms-1`.
3. Open `meta.json`. Fill in `summary` and `keywords`. Leave `status` as
   `"draft"`.
4. Write `lesson.md`, `questions.md` and `fact-cards.md`.
5. Add YouTube video IDs to `videos.json`. The ID is the part after `v=` in
   the link.
6. Add past paper links to `past-papers.json`. Do not add copies.
7. Add or change the SVG diagrams.
8. Ask a teacher to check every file.

## Checking (draft to teacher-checked)

Only a teacher can change `status` to `"teacher-checked"`. The teacher:

1. Reads the file carefully.
2. Checks every fact, formula, answer and diagram.
3. For videos, watches each video and checks it matches the syllabus.
4. For past papers, checks every link opens the right paper.
5. Sets `status` to `"teacher-checked"`, `checkedBy` to their name, and
   `checkedOn` to today's date.

If anything in a checked file changes later, the file goes back to `"draft"`.

## Model questions

Each question starts with `## ` and has three parts, in this order:

1. The question text
2. A `### ` heading, then the hint (helps the student start, without giving
   the answer)
3. A second `### ` heading, then the worked answer, step by step

The website reads the parts by their order, so the heading words can be in
any language.

## Fact cards

Each card starts with `## `. The heading is the card title.

## Previewing drafts on your computer

Students never see drafts. To see your draft while writing:

1. Put `SHOW_DRAFTS=true` in `.env.local`.
2. Run `npm run dev` and open http://localhost:3000.

Drafts show a yellow "draft" warning. This setting does nothing on the live
website.

## Grade and subject files

Besides units, each grade and subject has files the dashboard and the AI use.

### `grade-<n>/syllabus.json`

Our own short summary of the official NIE syllabus for this grade. The AI
paper creator and Ask AI follow it.

The chapter lists (`chapter`, `title`, `sections`) were taken from the
textbooks. The team still needs to add each topic's `competency` and
`learningOutcomes` from the official NIE syllabus, and the syllabus link in
`source.url`.

- Write the summary in our own words. Do not paste the whole official
  document. Put its link in `source.url`.
- One entry in `topics` for each syllabus topic. Use `unit` to link a topic
  to our unit (for example `"sets"`), or `null` if we have no unit yet.
- Before it is marked `teacher-checked`, `source.url` must be the official link.

### `grade-<n>/paper-format.json`

What a model paper for this grade looks like: its parts, the number of
questions and the marks. Fill it in from the official exam or term test
format. Before it is marked `teacher-checked`, every part needs `questions`
and `marksEach`.

### `<subject>/past-papers.json`

Every O/L past paper of the subject, with `paperUrl` and `markingSchemeUrl`.
Both must be official `https://` links. Use `units` to list which of our
units the paper covers. Follow [past-papers-policy.md](past-papers-policy.md).

`npm test` checks all these rules.

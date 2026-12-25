# content/

All learning material. It is kept apart from the code, so teachers can add
and fix lessons without touching the website code.

## Order of folders

```
content/<language>/<level>/<subject>/grade-<number>/<order>-<unit>/
```

Example: `content/si/ol/maths/grade-10/18-sets/`

The number is the chapter number in the textbook and in `syllabus.json`.
Create units with `npm run new-unit` (see `docs/content-guide.md`).

## Files in every unit

| File | What it holds |
| --- | --- |
| `meta.json` | Title, order, keywords and the unit's status |
| `lesson.md` | A short lesson. Formulas use KaTeX, like `$A \cup B$` |
| `videos.json` | YouTube video IDs only |
| `questions.md` | Model questions. Each has a hint and a worked answer |
| `past-papers.json` | Links to past papers. No copies |
| `fact-cards.md` | Short fact cards. Each card starts with `## ` |
| `diagrams/` | SVG diagrams used by the lesson and the cards |

## Status: draft or teacher-checked

Every file has a `status`:

- `"draft"`: new or changed. Students do **not** see it.
- `"teacher-checked"`: a teacher has checked it. Students see it.

When a teacher checks a file, they set `status` to `teacher-checked` and fill
in `checkedBy` and `checkedOn` (date, like `2027-01-15`).

If any text in a checked file changes, set it back to `draft` until a teacher
checks it again.

The AI tutor only reads `teacher-checked` content.

See `docs/content-guide.md` for the full guide.

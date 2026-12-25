# src/app/

The website pages, using the Next.js App Router. There is one dashboard for
everyone, organised by subject and grade.

Page addresses:

```
/<language>                                          Home: choose a subject and grade
/<language>/<level>/<subject>/<grade>                Dashboard tab: units
/<language>/<level>/<subject>/<grade>/past-papers    Dashboard tab: past papers
/<language>/<level>/<subject>/<grade>/paper-creator  Dashboard tab: paper creator
/<language>/<level>/<subject>/<grade>/<unit>         One unit
```

Example: `/si/ol/maths/10/sets`

`past-papers`, `paper-creator` and `ask` are reserved, so no unit may use
those names. A test checks this.

## Built

- `[lang]/layout.tsx`: the frame for every page: fonts, header, language switcher
- `[lang]/page.tsx`: home: subjects, grades, and "continue learning"
- `[lang]/[level]/[subject]/[grade]/page.tsx`: units tab
- `.../past-papers/page.tsx`: every O/L paper with its marking scheme (links)
- `.../paper-creator/page.tsx`: shows the syllabus and paper format the AI
  will follow. **Creating papers is not built yet.**
- `.../[unit]/page.tsx`: lesson, videos, questions (hint first), past paper
  questions, fact cards
- `[lang]/not-found.tsx`: the "page not found" page
- `../proxy.ts`: sends `/` to the default language, `/si`

## Not built yet

- Creating papers with the AI
- Ask AI tab
- Search

## Rules for pages

- Get all button and menu words from `locales/`, never type them here.
- Show only `teacher-checked` content. Label AI-made content as made by AI.
- Read the address (`params`) inside a `<Suspense>` boundary, so the page
  frame can load instantly (a Next.js 16 rule).

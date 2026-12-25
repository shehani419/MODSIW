# src/app/

The website pages, using the Next.js App Router.

Page addresses follow the same order as the content:

```
/<language>/<level>/<subject>/<grade>/<unit>
/si/ol/maths/10/sets
```

## Built

- `[lang]/layout.tsx`: the frame for every page: fonts, header, language switcher
- `[lang]/page.tsx`: **student dashboard**: subjects, grades, and "continue learning"
- `[lang]/[level]/[subject]/[grade]/page.tsx`: the list of units for one grade
- `[lang]/[level]/[subject]/[grade]/[unit]/page.tsx`: one unit: lesson, videos,
  questions (hint first), past papers, fact cards
- `[lang]/not-found.tsx`: the "page not found" page
- `../proxy.ts`: sends `/` to the default language, `/si`

## Not built yet

- Teacher dashboard (login, units, question bank, model papers, past paper
  search, AI answers)
- Search page
- AI tutor page

## Rules for pages

- Get all button and menu words from `locales/`, never type them here.
- Show only `teacher-checked` content.
- Read the address (`params`) inside a `<Suspense>` boundary, so the page
  frame can load instantly (a Next.js 16 rule).

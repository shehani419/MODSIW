# src/app/

> **Not built yet.**

The website pages, using the Next.js App Router.

Planned page addresses follow the same order as the content:

```
/<language>/<level>/<subject>/<grade>/<unit>
/si/ol/maths/10/sets
```

Planned pages:

- Home page: choose a subject and a grade
- Unit list for a subject and grade
- Unit page: lesson, videos, questions, past papers, fact cards
- Search page
- Tutor page

Rules for pages:

- Get all button and menu words from `locales/`, never type them here.
- Show only `teacher-checked` content.
- Keep pages light so they load fast on cheap phones and slow internet.

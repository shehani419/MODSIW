# Adding a language

`npm test` checks that every language file has the same keys.

1. Add the language to `config/languages.json`, with `"enabled": false`
   for now. Pick a font that shows the script correctly.
2. Copy `locales/en.json` to `locales/<code>.json` and translate every value.
   Do not change the keys.
3. Add the language's own name (for example `language.ta`) to every
   locale file.
4. If the script needs a new font, add it in `src/app/[lang]/layout.tsx`
   with `next/font/google`.
5. Create `content/<code>/` and add units, following the same folders as
   `content/si/`.
6. Ask a speaker of the language to check the locale file, and a teacher to
   check the content.
7. Set `"enabled": true` in `config/languages.json`.

No page design changes are needed.

## Adding a subject or level

The same idea works for subjects and levels:

- New subject: add it to `config/subjects.json`, add its name to every
  locale file under `subject.`, and add its content folders.
- New level (like A/L): add it to `config/levels.json` with its grades, add
  its name under `level.`, and add its content folders.

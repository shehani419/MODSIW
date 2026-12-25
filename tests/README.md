# tests/

Automatic checks. Run them with:

```
npm test
```

## Built

- `locales.test.ts`: every language file has the same keys, and no empty words
- `content.test.ts`: every unit has all its files, a valid status, a matching
  folder, and past papers are links only unless permission is recorded
- `visibility.test.ts`: drafts are never shown to students, and never in
  production
- `markdown.test.ts`: formulas, diagrams, and blocking unsafe HTML and links

## Not built yet

- The tutor only uses checked content and always gives a source.
- No secret keys appear in the code.

# config/

Lists of what the website supports: languages, levels and subjects.

The website reads these lists. It does not hard-code them. To add a language,
level or subject, add an entry here and add the matching content folder.
You do not need to change any page design.

- `languages.json`: the languages. The one with `"default": true` is shown first.
- `levels.json`: the levels (O/L now, A/L later) and their grades.
- `subjects.json`: the subjects and the levels they belong to.

Names shown to students are not stored here. They live in `locales/` under
the `nameKey` given for each entry.

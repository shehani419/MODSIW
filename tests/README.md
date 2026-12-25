# tests/

> **Not built yet.**

Automatic checks. Planned tests:

- Every language file in `locales/` has the same keys.
- Every unit folder has all the files it needs.
- Every content file has a valid `status` (`draft` or `teacher-checked`).
- Draft content never appears on a student page.
- Past paper entries have a link, and `storedCopy` is `false` unless there is
  a `permissionRef`.
- The tutor only uses checked content and always gives a source.
- No secret keys appear in the code.

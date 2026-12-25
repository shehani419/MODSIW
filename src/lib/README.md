# src/lib/

Shared helpers used by pages, components and the tutor.

## Built

- `config.ts`: reads the lists in `config/`
- `i18n.ts`: loads words from `locales/` for the language in the address
- `content.ts`: loads units from `content/`, keeping only parts students may
  see. **Later this will read from Supabase**, and pages will not need to change.
- `markdown.ts`: turns lesson Markdown into HTML, with KaTeX formulas and
  inline SVG diagrams. Raw HTML in content is not passed through.
- `status.ts`: the draft / teacher-checked rule
- `progress.ts`: student progress, saved in the phone's own storage

## Not built yet

- Supabase connection helpers

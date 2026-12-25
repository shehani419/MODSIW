# src/components/

Small parts used on many pages.

## Built

- `Icon.tsx`: simple line icons drawn in SVG (no icon library)
- `LanguageSwitcher.tsx`: links to the same page in each enabled language
- `YouTubePlayer.tsx`: shows a small picture first; YouTube's own player loads
  only after a tap
- `Progress.tsx`: "I finished this unit" button and "continue learning" list.
  Progress is saved only on the student's phone.

## Not built yet

- Search box
- Tutor chat

## Rules

- No fixed words inside components. Take words from `locales/` and pass them in.
- Large, readable text. Touch targets at least 44px high.
- No heavy libraries. Every kilobyte counts on slow internet.

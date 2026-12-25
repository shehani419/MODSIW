# src/tutor/

> **Not built yet.**

The AI tutor. It uses the Claude API.

## Rules

- **Server only.** Code here runs on the server, never in the browser. The
  `ANTHROPIC_API_KEY` must never reach a student's phone.
- **Only teacher-checked content.** The tutor finds matching parts of
  `teacher-checked` units (through search in `supabase/`) and answers only
  from them.
- **Shows its source.** Every answer names the unit and part it came from,
  with a link.
- **Hint first.** The tutor gives a hint first. The student taps to see the
  full answer.
- **Says when it does not know.** If no checked content matches, the tutor
  says so and suggests asking a teacher. It does not guess.
- **Answers in the student's language.**

## Planned parts

- Finding the matching checked content
- Building the request to Claude
- Splitting the reply into hint and full answer
- Checking that the reply has a source

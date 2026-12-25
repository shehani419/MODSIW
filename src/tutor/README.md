# src/tutor/

The AI parts of the site: the **paper creator** and **Ask AI**. They use the
Claude API.

> **Built:** the foundation (this folder). **Not built yet:** the pages and
> the routes that call it (paper creator tab, Ask AI tab).

## Rules

- **Server only.** Code here runs on the server, never in the browser. The
  `ANTHROPIC_API_KEY` must never reach a visitor's phone.
- **Subject lock.** Claude reads only the chosen subject and grade: our
  team's `syllabus.json` and the teacher-checked lessons. It is told to
  reply `OFF_TOPIC` to anything else.
- **Only checked content.** Drafts are never sent. Until a grade's
  `syllabus.json` is `teacher-checked`, the AI says "not ready" for it.
- **Shows its source.** Answers end with the syllabus topic ids they used.
  Papers put a topic id on every question.
- **Hint first.** Answers come as hint, then full answer.
- **Labelled.** Every result has `aiGenerated: true`. Pages must show
  `ai.label`: "Made by AI from the syllabus. Check before use."
- **Answers in the visitor's language.**

## Files

| File | What it does |
| --- | --- |
| `settings.ts` | Model and every cost limit, in one place |
| `client.ts` | Creates the Claude client; checks key, rate limit and daily limit |
| `grounding.ts` | Builds what Claude may read for one subject and grade |
| `prompts.ts` | The fixed instructions for Claude |
| `paper.ts` | `generatePaper()`: a model paper as checked JSON |
| `ask.ts` | `askTutor()`: a streamed answer to one question |
| `answer-format.ts` | `parseAnswer()`: splits a reply into hint, answer and sources (safe in the browser) |
| `limits.ts` | Rate limiter and cache |
| `errors.ts` | `AiError` codes; each has words in `locales/*.json` under `ai.errors` |

## Cost protection

- Each visitor: 10 questions and 4 papers an hour.
- The whole site: 300 AI requests a day (`AI_DAILY_LIMIT` changes it).
- Short replies: answers up to 4,000 tokens, papers up to 16,000.
- The same first question or paper request within 24 hours is answered
  from memory, without calling Claude.
- The fixed instructions and syllabus are sent with prompt caching, so
  repeated requests cost less.
- **Also set a monthly spending limit in the Anthropic Console.** The limits
  above live in the server's memory. They reset when the server restarts and
  are counted separately on each server, so the Console limit is the real cap.

## Model

`claude-opus-5-6` unless `CLAUDE_MODEL` is set. It needs the Anthropic
account's standard 30-day data retention. On models that support it, a
declined request is retried on another model automatically (server-side
fallback).

## Tests

`tests/ai.test.ts` uses a fake Claude client. It never calls the API and
costs nothing.

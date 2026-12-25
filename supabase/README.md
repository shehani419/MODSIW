# supabase/

> **Not built yet.**

The database and search, using Supabase (PostgreSQL).

- `migrations/`: SQL files that create the database tables. Empty for now.

## Plan

- The files in `content/` stay the main copy of all lessons.
- A script will copy `teacher-checked` content into the database so it can
  be searched.
- Search will work in Sinhala, English and Tamil.
- The AI tutor will use the same search to find checked content.
- No student accounts in the first version, so no student data is stored.

## Keys

- The anon key is public and may be used in the browser.
- The service role key is secret and is used only on the server.
- Real keys go in `.env.local`, never in the code. See `.env.example`.

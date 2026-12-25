# MODSIW

A free learning website for Sri Lankan O/L students.

[සිංහලෙන් කියවන්න (Read in Sinhala)](README.si.md)

> **Project status: early building.** The student pages work, using the
> sample "Sets" unit. The teacher dashboard, search and AI tutor are
> **not built yet**. Parts that are not built yet are marked 🚧.

## What this project is

MODSIW helps O/L students study at home, for free. Each topic has a short
lesson, videos, practice questions with worked answers, links to past papers,
and fact cards with diagrams.

The website is in **Sinhala first**, then English, then Tamil.

## Who it is for

- Students in **Grade 10 and Grade 11** preparing for the G.C.E. O/L exam
- Students using **cheap phones** and **slow internet**
- Teachers who want to write and check lessons

## Features

The website has two dashboards: one for **students** (no login) and one for
**teachers** (with login).

### Student dashboard

| Feature | Status |
| --- | --- |
| Lessons ordered by level › subject › grade › unit | ✅ Built (sample content only) |
| Short lessons with formulas (KaTeX) | ✅ Built |
| YouTube videos, played in YouTube's own player | ✅ Built (loads only after a tap) |
| Model questions with a hint, then a worked answer | ✅ Built (works without JavaScript) |
| Links to past papers | ✅ Built |
| Fact cards with SVG diagrams | ✅ Built |
| Progress saved on the student's own phone | ✅ Built |
| Sinhala and English | ✅ Built. Words are a first draft. |
| Tamil | Words drafted, turned off until a Tamil speaker checks them |
| Search | 🚧 Not built yet |
| AI tutor that answers only from checked content | 🚧 Not built yet |

### Teacher dashboard 🚧

| Feature | Status |
| --- | --- |
| Teacher login | 🚧 Not built yet |
| Write and edit units, and mark them teacher-checked | 🚧 Not built yet |
| Question bank with hints and worked answers | 🚧 Not built yet |
| Create model papers from the question bank, and print them | 🚧 Not built yet |
| Search past papers by year, topic and question number (links only) | 🚧 Not built yet |
| Get AI-drafted answers for questions, saved as draft until checked | 🚧 Not built yet |

Subjects in the first version: **Maths** and **Science**.
Other subjects and A/L will come later.

### How the AI tutor will work 🚧

- It answers **only from teacher-checked content**.
- It **shows its source**: which unit and which part.
- It gives a **hint first**. The student taps to see the full answer.
- If it cannot find checked content, it says so. It does not guess.
- It runs **only on the server**, so the secret key stays safe.

### Our rules

- Simple words, large text, clear icons.
- Must work well on cheap phones and slow internet.
- All button and menu words live in language files, never in the code.
- Content is either **draft** or **teacher-checked**. Students see only
  teacher-checked content.
- We link to past papers. We do not store copies without written permission.
- No student accounts in the first version.
- No secret keys in the code.

## Technology

- **Next.js 16** with **TypeScript**: the website ✅
- **KaTeX**: maths formulas ✅
- **SVG**: diagrams ✅
- **Noto Sans Sinhala / Tamil**: fonts that show the letters correctly, served
  from our own site ✅
- **Vitest**: automatic tests ✅
- **Supabase**: the database, teacher login and search 🚧
- **Claude API**: AI answers and the AI tutor, called only from the server 🚧

## Folder structure

```
MODSIW/
├── README.md              This file (English)
├── README.si.md           This file in Sinhala
├── .env.example           List of settings, with empty values
├── .gitignore             Keeps real .env files out of git
├── package.json           Packages and commands (npm run dev, npm test)
│
├── config/                Lists of languages, levels and subjects
├── locales/               Button and menu words: si.json, en.json, ta.json
├── content/               All lessons, separate from the code
│   └── si/ol/maths/grade-10/01-sets/   The sample unit
├── src/
│   ├── app/               Website pages (student pages built)
│   ├── components/        Reusable parts: icons, video player, progress
│   ├── tutor/             AI tutor, server only 🚧
│   ├── lib/               Shared helpers: config, words, content, Markdown
│   └── proxy.ts           Sends "/" to the Sinhala home page
├── supabase/              Database and search 🚧
│   └── migrations/        Database tables 🚧
├── public/fonts/          Only for fonts not on Google Fonts (empty)
├── tests/                 Automatic checks
└── docs/                  Guides for teachers and developers
```

Each main folder has its own `README.md` that says what it is for.

### What each folder does

- **`config/`**: says which languages, levels and subjects the site has.
  The website reads these lists, so adding something new does not need a
  redesign.
- **`locales/`**: every word on a button, menu or message, in each language.
- **`content/`**: the lessons. Folders go in this order:
  `language / level / subject / grade / unit`.
- **`src/app/`**: the pages. Student pages are built. Teacher pages 🚧.
- **`src/components/`**: parts used on many pages, like the video player
  and the progress button.
- **`src/tutor/`**: the AI tutor. Runs on the server only. 🚧
- **`src/lib/`**: helpers for reading config, words and content, and for
  turning lessons into web pages.
- **`supabase/`**: database tables, teacher login and search. 🚧
- **`tests/`**: checks that keep the site correct.
- **`docs/`**: guides, including how to write content and the past papers
  rule.

### What is inside a unit

```
content/si/ol/maths/grade-10/01-sets/
├── meta.json          Title, order, keywords and status
├── lesson.md          The short lesson
├── videos.json        YouTube video IDs
├── questions.md       Model questions, each with a hint and a worked answer
├── past-papers.json   Links to past papers
├── fact-cards.md      Short fact cards
└── diagrams/
    └── venn-diagram.svg
```

All files in the sample unit are placeholders marked `"draft"`. Students
cannot see them yet. See "Run the website" below to preview them.

## How to add a new unit

1. Go to the right folder, for example `content/si/ol/maths/grade-10/`.
2. Copy the `01-sets` folder. Name the copy with the next number and a short
   English name, like `02-logarithms`.
3. In `meta.json`, change the `id`, `unit`, `order`, `title`, `summary` and
   `keywords`. Keep `status` as `"draft"`.
4. Write the lesson, questions and fact cards.
5. Add YouTube video IDs and past paper links.
6. Run `npm test` to check the unit.
7. Ask a teacher to check every file. The teacher changes `status` to
   `"teacher-checked"` and adds their name and the date.

Full guide: [docs/content-guide.md](docs/content-guide.md)

Later, teachers will do this in the teacher dashboard instead. 🚧

## How to add a language

1. Add it to `config/languages.json` with `"enabled": false`.
2. Copy `locales/en.json` to `locales/<code>.json` and translate the values.
   Keep the keys the same. `npm test` checks this.
3. If the script needs a new font, add it in `src/app/[lang]/layout.tsx`.
4. Add content in `content/<code>/`.
5. Have a speaker check the words and a teacher check the content.
6. Set `"enabled": true`.

Full guide: [docs/adding-a-language.md](docs/adding-a-language.md)

## Run the website

1. Install [Node.js](https://nodejs.org/) (LTS version).
2. Get the code:
   ```
   git clone https://github.com/shehani419/MODSIW.git
   cd MODSIW
   ```
3. Install packages:
   ```
   npm install
   ```
4. Copy the settings file:
   ```
   cp .env.example .env.local
   ```
   Never commit `.env.local`. To see draft content while writing, set
   `SHOW_DRAFTS=true` in it.
5. Start the website:
   ```
   npm run dev
   ```
6. Open http://localhost:3000

Other commands:

| Command | What it does |
| --- | --- |
| `npm test` | Runs the automatic checks |
| `npm run lint` | Checks the code style |
| `npm run build` | Builds the website for the live server |

Supabase setup will be added with the teacher dashboard. 🚧

## Roadmap

**Stage 0: Plan** ✅
- Folder structure, language files, sample unit, README

**Stage 1: Student website** ✅
- Next.js app, Sinhala by default, English too
- Units: lesson, videos, questions, past papers, fact cards
- KaTeX formulas and SVG diagrams
- Progress saved on the phone
- Light pages for cheap phones and slow internet

**Stage 2: Teacher login and units** 🚧
- Supabase database and teacher login
- Write, edit and check units in the teacher dashboard

**Stage 3: Question bank and model papers** 🚧
- Save questions with hints and worked answers
- Build model papers and print them

**Stage 4: Past paper search** 🚧
- Search by year, subject, topic and question number

**Stage 5: AI** 🚧
- AI-drafted answers for teachers, saved as draft
- AI tutor for students: checked content only, shows its source, hint first

**Stage 6: More** 🚧
- Search for students
- Tamil
- More O/L subjects, then A/L
- Works offline for saved units

## License

To be decided.

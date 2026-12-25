# MODSIW

A free learning website for Sri Lankan O/L students.

[සිංහලෙන් කියවන්න (Read in Sinhala)](README.si.md)

> **Project status: planning.** Only the folder structure, language files and
> one sample unit exist. The website itself is **not built yet**.
> Parts that are not built yet are marked 🚧.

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

| Feature | Status |
| --- | --- |
| Lessons ordered by level › subject › grade › unit | 🚧 Not built yet (sample content only) |
| Short lessons with formulas (KaTeX) | 🚧 Not built yet |
| YouTube videos, played in YouTube's own player | 🚧 Not built yet |
| Model questions with a hint, then a worked answer | 🚧 Not built yet |
| Links to past papers | 🚧 Not built yet |
| Fact cards with SVG diagrams | 🚧 Not built yet |
| Search | 🚧 Not built yet |
| AI tutor that answers only from the content of that subject | 🚧 Not built yet |
| Sinhala, English and Tamil | Language files: first draft. Website: 🚧 |

Subjects in the first version: **Maths** and **Science**.
Other subjects and A/L will come later.

### How the AI tutor will work 🚧

- It answers **only from the content of that subject**.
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

## Technology (planned)

- **Next.js** with **TypeScript**: the website
- **Supabase**: the database and search
- **KaTeX**: maths formulas
- **SVG**: diagrams
- **Claude API**: the AI tutor, called only from the server
- **Noto Sans Sinhala / Noto Sans Tamil**: fonts that show the letters correctly

## Folder structure

```
MODSIW/
├── README.md              This file (English)
├── README.si.md           This file in Sinhala
├── .env.example           List of secret settings, with empty values
├── .gitignore             Keeps real .env files out of git
│
├── config/                Lists of languages, levels and subjects
├── locales/               Button and menu words: si.json, en.json, ta.json
├── content/               All lessons, separate from the code
│   └── si/ol/maths/grade-10/01-sets/   The sample unit
├── src/
│   ├── app/               Website pages 🚧
│   ├── components/        Reusable parts like buttons and cards 🚧
│   ├── tutor/             AI tutor, server only 🚧
│   └── lib/               Shared helpers 🚧
├── supabase/              Database and search 🚧
│   └── migrations/        Database tables 🚧
├── public/fonts/          Sinhala and Tamil fonts 🚧
├── tests/                 Automatic checks 🚧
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
- **`src/app/`**: the pages students visit. 🚧
- **`src/components/`**: parts used on many pages, like the video player
  and question cards. 🚧
- **`src/tutor/`**: the AI tutor. Runs on the server only. 🚧
- **`src/lib/`**: helpers for reading config, words and content. 🚧
- **`supabase/`**: database tables and search. 🚧
- **`public/fonts/`**: font files. 🚧
- **`tests/`**: checks that keep the site correct. 🚧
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

All files in the sample unit are placeholders marked `"draft"`.

## How to add a new unit

1. Go to the right folder, for example `content/si/ol/maths/grade-10/`.
2. Copy the `01-sets` folder. Name the copy with the next number and a short
   English name, like `02-logarithms`.
3. In `meta.json`, change the `id`, `unit`, `order`, `title`, `summary` and
   `keywords`. Keep `status` as `"draft"`.
4. Write the lesson, questions and fact cards.
5. Add YouTube video IDs and past paper links.
6. Ask a teacher to check every file. The teacher changes `status` to
   `"teacher-checked"` and adds their name and the date.

Full guide: [docs/content-guide.md](docs/content-guide.md)

## How to add a language

1. Add it to `config/languages.json` with `"enabled": false`.
2. Copy `locales/en.json` to `locales/<code>.json` and translate the values.
   Keep the keys the same.
3. Add a font that shows the script correctly.
4. Add content in `content/<code>/`.
5. Have a speaker check the words and a teacher check the content.
6. Set `"enabled": true`.

Full guide: [docs/adding-a-language.md](docs/adding-a-language.md)

## Setup steps (planned) 🚧

> These steps will work once the website is built. They do not work yet.

1. Install [Node.js](https://nodejs.org/) (LTS version).
2. Get the code:
   ```
   git clone <repository-url>
   cd MODSIW
   ```
3. Install packages:
   ```
   npm install
   ```
4. Copy the settings file and fill in your own keys:
   ```
   cp .env.example .env.local
   ```
   Never commit `.env.local`.
5. Create a Supabase project and run the database migrations.
6. Start the website:
   ```
   npm run dev
   ```
7. Open http://localhost:3000

## Roadmap

**Stage 0: Plan** ✅
- Folder structure, language files, sample unit, README

**Stage 1: First website** 🚧
- Next.js app with Sinhala pages
- Show teacher-checked units: lesson, videos, questions, past papers, fact cards
- KaTeX formulas and SVG diagrams
- Fast on cheap phones and slow internet

**Stage 2: More content** 🚧
- Grade 10 and 11 Maths and Science units in Sinhala
- Teacher checking process

**Stage 3: Search** 🚧
- Supabase database and search in Sinhala

**Stage 4: AI tutor** 🚧
- Answers only from checked content, shows its source, hint first

**Stage 5: More languages** 🚧
- English, then Tamil

**Later** 🚧
- More O/L subjects
- A/L
- Works offline for saved units

## License

To be decided.

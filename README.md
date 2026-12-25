# MODSIW

A free learning website for Sri Lankan O/L students.

[සිංහලෙන් කියවන්න (Read in Sinhala)](README.si.md)

> **Project status: early building.** The subject dashboard works, using the
> sample "Sets" unit. The AI paper creator, Ask AI and search are
> **not built yet**. Parts that are not built yet are marked 🚧.

## What this project is

MODSIW helps O/L students study at home, for free. Each topic has a short
lesson, videos, practice questions with worked answers, links to past papers,
and fact cards with diagrams.

The website is in **Sinhala first**, then English, then Tamil.

## Who it is for

- Students in **Grade 10 and Grade 11** preparing for the G.C.E. O/L exam
- **Teachers** looking for past papers, marking schemes and model papers
- People using **cheap phones** and **slow internet**, as well as computers

Students and teachers do not contact each other through the site. It is a
free resource for each of them.

## Features

There is **one dashboard for everyone**: students, teachers and parents. No
login. Nobody uploads or edits content on the site: **our development team
supplies all the content**.

Pick a subject and grade (for example *Maths · Grade 10*) to open its
dashboard. It has these tabs:

| Tab | What it holds | Status |
| --- | --- | --- |
| **Units** | Lesson, videos, fact cards, model questions (hint first, then the worked answer) | ✅ Built (sample content only) |
| **Past papers** | Every O/L paper of the subject with its marking scheme, by year. Links only. | ✅ Built (no real links yet) |
| **Paper creator** | AI creates model papers and questions that follow the grade's syllabus | Page and syllabus view ✅, AI 🚧 |
| **Ask AI** | AI agent that answers questions about the chosen subject only, following the Sri Lankan syllabus | 🚧 Not built yet |
| **Search** | Search within the subject | 🚧 Not built yet |

Also:

| Feature | Status |
| --- | --- |
| Progress saved on the user's own device | ✅ Built |
| Wider layout on computer screens | ✅ Built |
| Sinhala and English | ✅ Built. Words are a first draft. |
| Tamil | Words drafted, turned off until a Tamil speaker checks them |

Subjects in the first version: **Maths** and **Science**.
Other subjects and A/L will come later.

### How the AI will work 🚧

- It covers **only the subject the user has chosen**.
- It follows **our team's summary of the Sri Lankan syllabus** for that grade
  (`syllabus.json`), and the grade's paper format (`paper-format.json`).
- It **shows which syllabus topic** an answer or question comes from.
- For questions, it gives a **hint first**, then the full answer.
- Everything it makes is labelled **"Made by AI from the syllabus. Check
  before use."**, because nobody has checked it.
- It runs **only on the server**, so the secret key stays safe.

### Our rules

- Simple words, large text, clear icons.
- Must work well on cheap phones and slow internet, and on computers.
- All button and menu words live in language files, never in the code.
- Content our team writes is either **draft** or **teacher-checked**
  (reviewed by a subject teacher on our team). Users see only
  teacher-checked content.
- AI-made content is always labelled as made by AI.
- We link to past papers and marking schemes. We do not store copies without
  written permission.
- No user accounts in the first version.
- No secret keys in the code.

## Technology

- **Next.js 16** with **TypeScript**: the website ✅
- **KaTeX**: maths formulas ✅
- **SVG**: diagrams ✅
- **Noto Sans Sinhala / Tamil**: fonts that show the letters correctly, served
  from our own site ✅
- **Vitest**: automatic tests ✅
- **Supabase**: maybe later, for search, if the content grows large 🚧
- **Claude API**: the paper creator and Ask AI, called only from the server 🚧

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
│   ├── si/ol/…/syllabus.json  Chapter lists for every grade (Sinhala)
│   ├── en/ol/…/syllabus.json  Chapter lists for every grade (English)
│   └── si/ol/maths/grade-10/18-sets/   The sample unit
├── src/
│   ├── app/               Website pages
│   ├── components/        Reusable parts: icons, video player, progress
│   ├── tutor/             AI paper creator and Ask AI, server only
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
- **`src/app/`**: the pages: home, subject dashboard tabs and units.
- **`src/components/`**: parts used on many pages, like the video player
  and the progress button.
- **`src/tutor/`**: the AI paper creator and Ask AI. Runs on the server only. The pages that use it are not built yet.
- **`src/lib/`**: helpers for reading config, words and content, and for
  turning lessons into web pages.
- **`supabase/`**: kept for later, if search needs a database. 🚧
- **`tests/`**: checks that keep the site correct.
- **`docs/`**: guides, including how to write content and the past papers
  rule.

### What is inside a grade and a unit

```
content/si/ol/maths/
├── past-papers.json         All O/L past papers and marking schemes (links)
└── grade-10/
    ├── syllabus.json        Our summary of the official syllabus (for the AI)
    ├── paper-format.json    What a model paper looks like (for the AI)
    └── 18-sets/             One unit (chapter 18)
        ├── meta.json        Title, order, keywords and status
        ├── lesson.md        The short lesson
        ├── videos.json      YouTube video IDs
        ├── questions.md     Model questions, each with a hint and a worked answer
        ├── past-papers.json Past paper questions on this unit (links)
        ├── fact-cards.md    Short fact cards
        └── diagrams/
            └── venn-diagram.svg
```

All these sample files are placeholders marked `"draft"`. Users cannot see
them yet. See "Run the website" below to preview them.

## How to add a new unit

Every unit is a chapter in the grade's `syllabus.json`. To see the chapters
of a grade:

```
npm run new-unit -- si ol maths 10
```

1. Create the unit from its chapter, for example Grade 10 Maths, chapter 19:
   ```
   npm run new-unit -- si ol maths 10 logarithms-1
   ```
   This makes `content/si/ol/maths/grade-10/19-logarithms-1/` with every
   file a unit needs, all marked `"draft"`.
2. In `meta.json`, fill in the `summary` and `keywords`.
3. Write the lesson, questions and fact cards **in our own words**. Use the
   textbook as a reference, but do not copy its text, examples or diagrams.
4. Add SVG diagrams in a `diagrams/` folder if needed.
5. Add YouTube video IDs and past paper links.
6. Run `npm test` to check the unit.
7. Ask a subject teacher on our team to check every file. The teacher changes `status` to
   `"teacher-checked"` and adds their name and the date.

Full guide: [docs/content-guide.md](docs/content-guide.md)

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

The AI parts need a Claude API key: put `ANTHROPIC_API_KEY` in `.env.local`. Without it, AI features say "not ready".

## Roadmap

**Stage 0: Plan** ✅
- Folder structure, language files, sample unit, README

**Stage 1: Website and units** ✅
- Next.js app, Sinhala by default, English too
- Units: lesson, videos, questions, past papers, fact cards
- KaTeX formulas and SVG diagrams, progress saved on the device

**Stage 2: Subject dashboard** ✅
- One dashboard per subject and grade, with tabs
- Past papers and marking schemes tab (links)
- Syllabus and paper format files, shown on the paper creator page
- Wider layout on computer screens

**Stage 3: AI** 🚧 (needs a Claude API key)
- AI foundation: subject lock, syllabus grounding, cost limits, AI label ✅
- Paper creator: model papers and questions that follow the syllabus
- Ask AI: answers about the chosen subject only, following the syllabus

**Stage 4: Content** 🚧
- Real Grade 10 and 11 Maths and Science units, syllabus summaries, paper
  formats and past paper links, written and checked by our team

**Stage 5: More** 🚧
- Search
- Tamil
- More O/L subjects, then A/L
- Works offline for saved units

## License

To be decided.

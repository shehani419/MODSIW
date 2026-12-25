// One unit: lesson, videos, model questions, past papers and fact cards.
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import "katex/dist/katex.min.css";
import { Icon } from "@/components/Icon";
import { UnitProgressButton } from "@/components/Progress";
import { YouTubePlayer } from "@/components/YouTubePlayer";
import { enabledLevels, getLevel, getSubject, isGradeOf, subjectsForLevel } from "@/lib/config";
import { getUnit, listUnits, type Unit } from "@/lib/content";
import { getDictionary, t, type Dictionary } from "@/lib/i18n";
import type { Status } from "@/lib/status";

type Params = PageProps<"/[lang]/[level]/[subject]/[grade]/[unit]">["params"];

// A page does not receive params from the page above it, so this lists
// every level, subject, grade and unit itself.
export async function generateStaticParams() {
  const code = await lang();
  const params = enabledLevels.flatMap((level) =>
    subjectsForLevel(level.code).flatMap((subject) =>
      level.grades.flatMap((g) => {
        const grade = String(g);
        return listUnits({ lang: code, level: level.code, subject: subject.code, grade }).map(
          (u) => ({ level: level.code, subject: subject.code, grade, unit: u.unit }),
        );
      }),
    ),
  );
  // Next.js needs at least one entry. While no unit is teacher-checked yet,
  // use a placeholder. Its name is not a valid unit, so it shows "not found".
  if (params.length === 0) {
    const level = enabledLevels[0];
    return [
      {
        level: level.code,
        subject: subjectsForLevel(level.code)[0].code,
        grade: String(level.grades[0]),
        unit: "__placeholder__",
      },
    ];
  }
  return params;
}

async function loadUnit(params: Params): Promise<Unit> {
  const { level: levelCode, subject: subjectCode, grade, unit } = await params;
  const code = await lang();
  const level = getLevel(levelCode);
  const subject = level && getSubject(level.code, subjectCode);
  if (!level || !subject || !isGradeOf(level, grade)) notFound();
  const found = getUnit({ lang: code, level: level.code, subject: subject.code, grade }, unit);
  if (!found) notFound();
  return found;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const unit = await loadUnit(params);
  return { title: unit.meta.title, description: unit.meta.summary };
}

function DraftNotice({ status, dict }: { status: Status; dict: Dictionary }) {
  if (status !== "draft") return null;
  return (
    <p className="draft-banner" role="note">
      {dict.unit.draftBanner}
    </p>
  );
}

// The page frame loads at once. The unit itself streams in.
export default async function UnitPage({ params }: { params: Params }) {
  const dict = await getDictionary();
  return (
    <Suspense fallback={<p className="loading">{dict.status.loading}</p>}>
      <UnitView params={params} />
    </Suspense>
  );
}

async function UnitView({ params }: { params: Params }) {
  const unit = await loadUnit(params);
  const { level, subject, grade } = await params;
  const code = await lang();
  const dict = await getDictionary();
  const { meta } = unit;
  const listHref = `/${code}/${level}/${subject}/${grade}`;
  const href = `${listHref}/${meta.unit}`;

  const sections = [
    unit.lesson && { id: "lesson", icon: "book", label: dict.unit.lesson },
    unit.videos && { id: "videos", icon: "play", label: dict.unit.videos },
    unit.questions && { id: "questions", icon: "question", label: dict.unit.modelQuestions },
    unit.pastPapers && { id: "past-papers", icon: "paper", label: dict.unit.pastPapers },
    unit.factCards && { id: "fact-cards", icon: "card", label: dict.unit.factCards },
  ].filter((s): s is { id: string; icon: string; label: string } => !!s);

  return (
    <article className="unit">
      <Link href={listHref} className="back-link">
        <Icon name="back" size={22} />
        {dict.nav.back}
      </Link>
      <h1>{meta.title}</h1>
      <DraftNotice status={meta.status} dict={dict} />

      {sections.length > 1 && (
        <nav className="section-nav" aria-label={meta.title}>
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="chip">
              <Icon name={s.icon} size={20} />
              {s.label}
            </a>
          ))}
        </nav>
      )}

      {unit.lesson && (
        <section id="lesson">
          <h2>
            <Icon name="book" />
            {dict.unit.lesson}
          </h2>
          <DraftNotice status={unit.lesson.status} dict={dict} />
          <div className="prose" dangerouslySetInnerHTML={{ __html: unit.lesson.data }} />
        </section>
      )}

      {unit.videos && (
        <section id="videos">
          <h2>
            <Icon name="play" />
            {dict.unit.videos}
          </h2>
          <DraftNotice status={unit.videos.status} dict={dict} />
          <ul className="video-list">
            {unit.videos.data.map((v) => (
              <li key={v.youtubeId}>
                <YouTubePlayer youtubeId={v.youtubeId} title={v.title} playLabel={dict.unit.playVideo} />
                <p className="video-title">{v.title}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {unit.questions && (
        <section id="questions">
          <h2>
            <Icon name="question" />
            {dict.unit.modelQuestions}
          </h2>
          <DraftNotice status={unit.questions.status} dict={dict} />
          <ol className="question-list">
            {unit.questions.data.map((q) => (
              <li key={q.title} className="question-card">
                <h3>{q.title}</h3>
                <div className="prose" dangerouslySetInnerHTML={{ __html: q.questionHtml }} />
                {/* Hint first. The full answer is a separate tap. Works without JavaScript. */}
                <details>
                  <summary>{dict.tutor.showHint}</summary>
                  <div className="prose" dangerouslySetInnerHTML={{ __html: q.hintHtml }} />
                </details>
                <details>
                  <summary>{dict.tutor.showFullAnswer}</summary>
                  <h4>{dict.unit.workedAnswer}</h4>
                  <div className="prose" dangerouslySetInnerHTML={{ __html: q.answerHtml }} />
                </details>
              </li>
            ))}
          </ol>
        </section>
      )}

      {unit.pastPapers && (
        <section id="past-papers">
          <h2>
            <Icon name="paper" />
            {dict.unit.pastPapers}
          </h2>
          <DraftNotice status={unit.pastPapers.status} dict={dict} />
          <ul className="tile-list">
            {unit.pastPapers.data.map((p) => (
              <li key={p.url}>
                <a href={p.url} className="tile" target="_blank" rel="noopener noreferrer">
                  <Icon name="paper" />
                  <span className="tile-title">
                    {p.year} · {p.paper}
                    {p.questionNumbers.length > 0 && (
                      <small>
                        {dict.unit.questionNumbers}: {p.questionNumbers.join(", ")}
                      </small>
                    )}
                  </span>
                  <Icon name="external" size={20} />
                  <span className="visually-hidden">{dict.unit.openPaper}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {unit.factCards && (
        <section id="fact-cards">
          <h2>
            <Icon name="card" />
            {dict.unit.factCards}
          </h2>
          <DraftNotice status={unit.factCards.status} dict={dict} />
          <ul className="fact-cards">
            {unit.factCards.data.map((c) => (
              <li key={c.title} className="fact-card">
                <h3>{c.title}</h3>
                <div className="prose" dangerouslySetInnerHTML={{ __html: c.html }} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="unit-footer">
        <UnitProgressButton
          id={meta.id}
          href={href}
          title={meta.title}
          label={dict.unit.markFinished}
          finishedLabel={dict.unit.finished}
        />
        <p className="subject-line">
          {t(dict, `subject.${meta.subject}`)} · {t(dict, `grade.${meta.grade}`)}
        </p>
      </div>
    </article>
  );
}

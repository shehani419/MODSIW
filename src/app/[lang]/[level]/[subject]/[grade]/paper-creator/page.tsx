// Subject dashboard tab: the model paper creator.
// Shows the syllabus and paper format the AI will follow.
// Creating papers with the AI is not built yet (needs the Claude API key).
import { Suspense } from "react";
import { lang } from "next/root-params";
import { Icon } from "@/components/Icon";
import { resolveSubject, SubjectDashboard } from "@/components/SubjectDashboard";
import { getPaperFormat, getSyllabus } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { gradeParams } from "@/lib/routes";

export async function generateStaticParams() {
  return gradeParams();
}

type Params = PageProps<"/[lang]/[level]/[subject]/[grade]/paper-creator">["params"];

export default async function PaperCreatorPage({ params }: { params: Params }) {
  const dict = await getDictionary();
  return (
    <Suspense fallback={<p className="loading">{dict.status.loading}</p>}>
      <PaperCreator params={params} />
    </Suspense>
  );
}

async function PaperCreator({ params }: { params: Params }) {
  const { level, subject: subjectCode, grade } = await params;
  const code = await lang();
  const subject = resolveSubject(level, subjectCode, grade);
  const dict = await getDictionary();
  const address = { lang: code, level, subject: subject.code, grade };
  const syllabus = getSyllabus(address);
  const format = getPaperFormat(address);
  const pc = dict.paperCreator;

  return (
    <SubjectDashboard
      dict={dict}
      lang={code}
      level={level}
      subject={subject}
      grade={grade}
      active="paper-creator"
    >
      <h2>{pc.title}</h2>
      <p>{pc.intro}</p>
      <p className="ai-notice" role="note">
        <Icon name="sparkle" size={22} />
        {pc.aiNotice}
      </p>
      <p className="empty">{pc.notReady}</p>

      {!syllabus ? (
        <p className="hint-text">{pc.noSyllabus}</p>
      ) : (
        <section>
          <h3>{pc.syllabusHeading}</h3>
          {syllabus.status === "draft" && (
            <p className="draft-banner" role="note">
              {dict.unit.draftBanner}
            </p>
          )}
          <p className="hint-text">
            {syllabus.source.url ? (
              <a href={syllabus.source.url} target="_blank" rel="noopener noreferrer">
                {pc.officialSyllabus}: {syllabus.source.title}
              </a>
            ) : (
              <>
                {pc.officialSyllabus}: {syllabus.source.title}
              </>
            )}
          </p>
          <ol className="syllabus-list">
            {syllabus.topics.map((topic) => (
              <li key={topic.id} value={topic.chapter}>
                <strong>{topic.title}</strong>
                {topic.competency && <p>{topic.competency}</p>}
                {topic.learningOutcomes.length > 0 && (
                  <ul>
                    {topic.learningOutcomes.map((o) => (
                      <li key={o}>{o}</li>
                    ))}
                  </ul>
                )}
                {topic.learningOutcomes.length === 0 && topic.sections.length > 0 && (
                  <p className="hint-text">{topic.sections.join(" · ")}</p>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      {format && (
        <section>
          <h3>{pc.formatHeading}</h3>
          {format.status === "draft" && (
            <p className="draft-banner" role="note">
              {dict.unit.draftBanner}
            </p>
          )}
          {format.durationMinutes && (
            <p>
              {format.durationMinutes} {pc.minutes}
            </p>
          )}
          <ul className="format-list">
            {format.parts.map((part) => (
              <li key={part.id}>
                <strong>{part.title}</strong>
                {part.questions !== null && (
                  <span>
                    {" "}
                    · {part.questions} {pc.questions}
                  </span>
                )}
                {part.marksEach !== null && (
                  <span>
                    {" "}
                    · {part.marksEach} {pc.marks}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </SubjectDashboard>
  );
}

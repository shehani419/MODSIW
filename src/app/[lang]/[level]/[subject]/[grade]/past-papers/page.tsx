// Subject dashboard tab: every past paper of the subject, with its marking scheme.
// Links only. The papers stay on the official websites.
import { Suspense } from "react";
import { lang } from "next/root-params";
import { Icon } from "@/components/Icon";
import { resolveSubject, SubjectDashboard } from "@/components/SubjectDashboard";
import { listPastPapers, type SubjectPastPaper } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { gradeParams } from "@/lib/routes";

export async function generateStaticParams() {
  return gradeParams();
}

type Params = PageProps<"/[lang]/[level]/[subject]/[grade]/past-papers">["params"];

export default async function PastPapersPage({ params }: { params: Params }) {
  const dict = await getDictionary();
  return (
    <Suspense fallback={<p className="loading">{dict.status.loading}</p>}>
      <PastPapers params={params} />
    </Suspense>
  );
}

function groupByYear(papers: SubjectPastPaper[]) {
  const groups = new Map<number | null, SubjectPastPaper[]>();
  for (const p of papers) groups.set(p.year, [...(groups.get(p.year) ?? []), p]);
  return [...groups.entries()];
}

async function PastPapers({ params }: { params: Params }) {
  const { level, subject: subjectCode, grade } = await params;
  const code = await lang();
  const subject = resolveSubject(level, subjectCode, grade);
  const dict = await getDictionary();
  const result = listPastPapers({ lang: code, level, subject: subject.code });
  const papers = result?.papers ?? [];

  return (
    <SubjectDashboard
      dict={dict}
      lang={code}
      level={level}
      subject={subject}
      grade={grade}
      active="past-papers"
    >
      <h2>{dict.pastPapers.title}</h2>
      {result?.status === "draft" && (
        <p className="draft-banner" role="note">
          {dict.unit.draftBanner}
        </p>
      )}
      {papers.length === 0 ? (
        <p className="empty">{dict.pastPapers.empty}</p>
      ) : (
        <>
          <p className="hint-text">{dict.pastPapers.linkNote}</p>
          {groupByYear(papers).map(([year, list]) => (
            <section key={year ?? "unknown"} className="paper-year">
              <h3>{year ?? dict.pastPapers.unknownYear}</h3>
              <ul className="tile-list">
                {list.map((p) => (
                  <li key={`${p.paper}-${p.paperUrl}`} className="paper-row">
                    <span className="paper-name">{p.paper}</span>
                    <span className="paper-links">
                      {p.paperUrl && (
                        <a href={p.paperUrl} className="button" target="_blank" rel="noopener noreferrer">
                          <Icon name="paper" size={22} />
                          {dict.pastPapers.paper}
                        </a>
                      )}
                      {p.markingSchemeUrl && (
                        <a
                          href={p.markingSchemeUrl}
                          className="button button-secondary"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Icon name="check" size={22} />
                          {dict.pastPapers.markingScheme}
                        </a>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </SubjectDashboard>
  );
}

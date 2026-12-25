// Subject dashboard, first tab: the list of units for one subject and grade.
import Link from "next/link";
import { Suspense } from "react";
import { lang } from "next/root-params";
import { resolveSubject, SubjectDashboard } from "@/components/SubjectDashboard";
import { listUnits } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { gradeParams } from "@/lib/routes";

export async function generateStaticParams() {
  return gradeParams();
}

type Params = PageProps<"/[lang]/[level]/[subject]/[grade]">["params"];

// The page frame loads at once. The part that depends on the address streams in.
export default async function UnitListPage({ params }: { params: Params }) {
  const dict = await getDictionary();
  return (
    <Suspense fallback={<p className="loading">{dict.status.loading}</p>}>
      <UnitList params={params} />
    </Suspense>
  );
}

async function UnitList({ params }: { params: Params }) {
  const { level, subject: subjectCode, grade } = await params;
  const code = await lang();
  const subject = resolveSubject(level, subjectCode, grade);
  const dict = await getDictionary();
  const units = listUnits({ lang: code, level, subject: subject.code, grade });
  const base = `/${code}/${level}/${subject.code}/${grade}`;

  return (
    <SubjectDashboard
      dict={dict}
      lang={code}
      level={level}
      subject={subject}
      grade={grade}
      active="units"
    >
      {units.length === 0 ? (
        <p className="empty">{dict.unitList.empty}</p>
      ) : (
        <ol className="tile-list tile-grid">
          {units.map((u) => (
            <li key={u.id}>
              <Link href={`${base}/${u.unit}`} className="tile">
                <span className="tile-number">{u.order}</span>
                <span className="tile-title">{u.title}</span>
                {u.status === "draft" && <span className="badge badge-draft">{dict.unit.draft}</span>}
              </Link>
            </li>
          ))}
        </ol>
      )}
    </SubjectDashboard>
  );
}

// List of units for one subject and grade.
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { Icon } from "@/components/Icon";
import { enabledLevels, getLevel, getSubject, isGradeOf, subjectsForLevel } from "@/lib/config";
import { listUnits } from "@/lib/content";
import { getDictionary, t } from "@/lib/i18n";

export async function generateStaticParams() {
  return enabledLevels.flatMap((level) =>
    subjectsForLevel(level.code).flatMap((subject) =>
      level.grades.map((grade) => ({
        level: level.code,
        subject: subject.code,
        grade: String(grade),
      })),
    ),
  );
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
  const { level: levelCode, subject: subjectCode, grade } = await params;
  const code = await lang();
  const level = getLevel(levelCode);
  const subject = level && getSubject(level.code, subjectCode);
  if (!level || !subject || !isGradeOf(level, grade)) notFound();

  const dict = await getDictionary();
  const units = listUnits({ lang: code, level: level.code, subject: subject.code, grade });
  const base = `/${code}/${level.code}/${subject.code}/${grade}`;

  return (
    <>
      <Link href={`/${code}`} className="back-link">
        <Icon name="back" size={22} />
        {dict.nav.back}
      </Link>
      <h1>
        <Icon name={subject.icon} size={32} />
        {t(dict, subject.nameKey)} · {t(dict, `grade.${grade}`)}
      </h1>

      {units.length === 0 ? (
        <p className="empty">{dict.unitList.empty}</p>
      ) : (
        <ol className="tile-list">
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
    </>
  );
}

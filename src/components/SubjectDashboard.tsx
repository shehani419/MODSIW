// The top of every subject dashboard page: back link, title and tabs.
// Tabs are plain links, so they work without JavaScript.
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLevel, getSubject, isGradeOf, type Subject } from "@/lib/config";
import { t, type Dictionary } from "@/lib/i18n";
import { Icon } from "./Icon";

export type DashboardTab = "units" | "past-papers" | "paper-creator";

const tabs: { id: DashboardTab; path: string; icon: string; key: keyof Dictionary["dashboard"] }[] = [
  { id: "units", path: "", icon: "book", key: "units" },
  { id: "past-papers", path: "/past-papers", icon: "paper", key: "pastPapers" },
  { id: "paper-creator", path: "/paper-creator", icon: "pencil", key: "paperCreator" },
];

/** Checks the address and returns the subject, or shows "not found". */
export function resolveSubject(levelCode: string, subjectCode: string, grade: string): Subject {
  const level = getLevel(levelCode);
  const subject = level && getSubject(level.code, subjectCode);
  if (!level || !subject || !isGradeOf(level, grade)) notFound();
  return subject;
}

export function SubjectDashboard({
  dict,
  lang,
  level,
  subject,
  grade,
  active,
  children,
}: {
  dict: Dictionary;
  lang: string;
  level: string;
  subject: Subject;
  grade: string;
  active: DashboardTab;
  children: React.ReactNode;
}) {
  const base = `/${lang}/${level}/${subject.code}/${grade}`;
  return (
    <div className="dashboard">
      <Link href={`/${lang}`} className="back-link">
        <Icon name="back" size={22} />
        {dict.nav.back}
      </Link>
      <h1>
        <Icon name={subject.icon} size={32} />
        {t(dict, subject.nameKey)} · {t(dict, `grade.${grade}`)}
      </h1>
      <nav className="tabs" aria-label={t(dict, subject.nameKey)}>
        {tabs.map((tab) => (
          <Link
            key={tab.id}
            href={`${base}${tab.path}`}
            className={tab.id === active ? "tab active" : "tab"}
            aria-current={tab.id === active ? "page" : undefined}
          >
            <Icon name={tab.icon} size={22} />
            {dict.dashboard[tab.key]}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}

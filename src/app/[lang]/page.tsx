// Student dashboard: pick a subject and grade, or continue a recent unit.
import Link from "next/link";
import { lang } from "next/root-params";
import { ContinueLearning } from "@/components/Progress";
import { Icon } from "@/components/Icon";
import { enabledLevels, subjectsForLevel } from "@/lib/config";
import { getDictionary, t } from "@/lib/i18n";

export default async function StudentHome() {
  const code = await lang();
  const dict = await getDictionary();

  return (
    <>
      <p className="tagline">{dict.site.tagline}</p>

      <ContinueLearning lang={code} heading={dict.home.continue} finishedLabel={dict.unit.finished} />

      {enabledLevels.map((level) => (
        <section key={level.code}>
          <h1>{t(dict, level.nameKey)}</h1>
          <p className="hint-text">{dict.home.chooseSubject}</p>
          <ul className="subject-list">
            {subjectsForLevel(level.code).map((subject) => (
              <li key={subject.code} className="subject-card">
                <h2>
                  <Icon name={subject.icon} size={32} />
                  {t(dict, subject.nameKey)}
                </h2>
                <div className="grade-buttons">
                  {level.grades.map((grade) => (
                    <Link
                      key={grade}
                      href={`/${code}/${level.code}/${subject.code}/${grade}`}
                      className="button"
                    >
                      {t(dict, `grade.${grade}`)}
                    </Link>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

// Shared lists of page addresses, used by generateStaticParams.
import { enabledLevels, subjectsForLevel } from "./config";

/** Every level / subject / grade combination, e.g. { level: "ol", subject: "maths", grade: "10" }. */
export function gradeParams() {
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

/** Page names used by the subject dashboard. A unit may not use these names. */
export const RESERVED_UNIT_NAMES = ["past-papers", "paper-creator", "ask"];

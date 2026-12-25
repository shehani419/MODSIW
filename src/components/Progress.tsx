"use client";
// Progress parts for the student dashboard. Data stays on the phone.
import Link from "next/link";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import {
  getServerSnapshot,
  getSnapshot,
  parseProgress,
  recentUnits,
  recordOpened,
  setFinished,
  subscribe,
} from "@/lib/progress";
import { Icon } from "./Icon";

function useProgress() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => parseProgress(raw), [raw]);
}

/** On a unit page: remembers the visit and shows an "I finished" button. */
export function UnitProgressButton({
  id,
  href,
  title,
  label,
  finishedLabel,
}: {
  id: string;
  href: string;
  title: string;
  label: string;
  finishedLabel: string;
}) {
  const progress = useProgress();
  const finished = progress[id]?.finished ?? false;

  useEffect(() => {
    recordOpened(id, href, title);
  }, [id, href, title]);

  return (
    <button
      type="button"
      className={finished ? "button button-done" : "button"}
      aria-pressed={finished}
      onClick={() => setFinished(id, !finished)}
    >
      <Icon name="check" size={24} />
      {finished ? finishedLabel : label}
    </button>
  );
}

/** On the home page: links back to the last units the student opened. */
export function ContinueLearning({
  lang,
  heading,
  finishedLabel,
}: {
  lang: string;
  heading: string;
  finishedLabel: string;
}) {
  const progress = useProgress();
  const recent = recentUnits(progress, lang);

  if (!recent.length) return null;
  return (
    <section className="continue">
      <h2>{heading}</h2>
      <ul className="tile-list">
        {recent.map((u) => (
          <li key={u.href}>
            <Link href={u.href} className="tile">
              <Icon name="book" />
              <span className="tile-title">{u.title}</span>
              {u.finished && <span className="badge badge-done">{finishedLabel}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

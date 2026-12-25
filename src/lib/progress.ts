// Student progress, saved only on the student's own phone (localStorage).
// No accounts, so nothing about the student leaves the phone.

const KEY = "modsiw.progress.v1";

export type UnitProgress = {
  href: string;
  title: string;
  lastOpened: number;
  finished: boolean;
};

export type ProgressStore = Record<string, UnitProgress>;

const listeners = new Set<() => void>();

/** For useSyncExternalStore: tells React when progress changes. */
export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** For useSyncExternalStore: the raw saved text (a string, so it compares cheaply). */
export function getSnapshot(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** On the server there is no saved progress. */
export function getServerSnapshot(): string | null {
  return null;
}

export function parseProgress(raw: string | null): ProgressStore {
  try {
    return raw ? (JSON.parse(raw) as ProgressStore) : {};
  } catch {
    return {};
  }
}

function write(store: ProgressStore) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    // Storage full or blocked: progress is a nice extra, so ignore it.
  }
  listeners.forEach((l) => l());
}

export function recordOpened(id: string, href: string, title: string): void {
  const store = parseProgress(getSnapshot());
  store[id] = { href, title, finished: store[id]?.finished ?? false, lastOpened: Date.now() };
  write(store);
}

export function setFinished(id: string, finished: boolean): void {
  const store = parseProgress(getSnapshot());
  if (store[id]) {
    store[id].finished = finished;
    write(store);
  }
}

/** The most recently opened units for one language, newest first. */
export function recentUnits(store: ProgressStore, lang: string, limit = 3): UnitProgress[] {
  return Object.values(store)
    .filter((u) => u.href.startsWith(`/${lang}/`))
    .sort((a, b) => b.lastOpened - a.lastOpened)
    .slice(0, limit);
}

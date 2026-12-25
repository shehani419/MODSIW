// The rule for who sees what.
// Students see only "teacher-checked" content.
// For writers previewing their work on their own computer, SHOW_DRAFTS=true
// also shows drafts, with a clear DRAFT label. It never works in production.

export const STATUSES = ["draft", "teacher-checked"] as const;
export type Status = (typeof STATUSES)[number];

export function isStatus(value: unknown): value is Status {
  return typeof value === "string" && (STATUSES as readonly string[]).includes(value);
}

export function draftsAllowed(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.NODE_ENV !== "production" && env.SHOW_DRAFTS === "true";
}

export function isVisible(status: Status, env: NodeJS.ProcessEnv = process.env): boolean {
  return status === "teacher-checked" || draftsAllowed(env);
}

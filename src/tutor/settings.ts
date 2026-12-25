// Settings for the AI features. All the numbers that control cost are here,
// so they are easy to find and change.

/** The model used when CLAUDE_MODEL is empty. */
export const DEFAULT_MODEL = "claude-opus-5-6";

export function aiModel(env: NodeJS.ProcessEnv = process.env): string {
  return env.CLAUDE_MODEL?.trim() || DEFAULT_MODEL;
}

/** True when the server has a Claude API key. Without one, AI features show "not ready". */
export function aiConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.ANTHROPIC_API_KEY?.trim());
}

/**
 * Models that support the API's server-side fallback when a request is declined.
 * Other models (for example Haiku) get no fallback parameter.
 */
export function supportsFallbacks(model: string): boolean {
  return /^claude-(opus-5|sonnet-5-[56]|fable-5)/.test(model);
}

export const FALLBACK_BETA = "server-side-fallback-2026-07-01";

export const LIMITS = {
  /** Questions one visitor may ask in one hour. */
  askPerHour: 10,
  /** Papers one visitor may create in one hour. */
  papersPerHour: 4,
  /** All AI requests from everyone in one day, on one server. Set AI_DAILY_LIMIT to change it. */
  dailyDefault: 300,
  /** Longest question a visitor may send, in characters. */
  questionChars: 500,
  /** Earlier question-and-answer pairs sent with a follow-up question. */
  historyTurns: 3,
  /** Most topics in one paper. */
  paperTopics: 10,
  /** Most questions in one paper. */
  paperQuestions: 20,
  /** Longest reply, in tokens. Includes the model's thinking. */
  askMaxTokens: 4000,
  paperMaxTokens: 16000,
  /** How long a saved answer or paper is reused for identical requests. */
  cacheHours: 24,
  cacheEntries: 500,
} as const;

export function dailyLimit(env: NodeJS.ProcessEnv = process.env): number {
  const n = Number(env.AI_DAILY_LIMIT);
  return Number.isInteger(n) && n > 0 ? n : LIMITS.dailyDefault;
}

// One error type for every AI failure. Each code has a message in the
// language files under "ai.errors", so students see simple words, not
// technical details.
import Anthropic from "@anthropic-ai/sdk";

export const AI_ERROR_CODES = [
  "notConfigured", // no API key on the server
  "notReady", // no teacher-checked syllabus for this grade yet
  "badRequest", // the request was empty, too long or named unknown topics
  "rateLimited", // this visitor has used their allowance for the hour
  "busy", // the site's daily limit, or Claude is overloaded
  "refused", // Claude declined the request
  "failed", // anything else
] as const;

export type AiErrorCode = (typeof AI_ERROR_CODES)[number];

export class AiError extends Error {
  constructor(
    public code: AiErrorCode,
    detail?: string,
  ) {
    super(detail ?? code);
    this.name = "AiError";
  }
}

/** Turns an SDK error into an AiError. The SDK has already retried where it helps. */
export function fromApiError(error: unknown): AiError {
  if (error instanceof AiError) return error;
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    return new AiError("notConfigured", error.message);
  }
  if (error instanceof Anthropic.RateLimitError) return new AiError("busy", error.message);
  if (error instanceof Anthropic.InternalServerError) return new AiError("busy", error.message);
  if (error instanceof Anthropic.APIError) {
    return new AiError(error.status === 529 ? "busy" : "failed", error.message);
  }
  if (error instanceof Anthropic.APIConnectionError) return new AiError("failed", error.message);
  return new AiError("failed", error instanceof Error ? error.message : String(error));
}

/** Checks why Claude stopped. Anything but a normal finish is an error. */
export function checkStop(stopReason: string | null | undefined): void {
  if (stopReason === "end_turn") return;
  if (stopReason === "refusal") throw new AiError("refused");
  throw new AiError("failed", `stopped: ${stopReason}`);
}

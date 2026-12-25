// The one place that creates the Claude client, and the checks every AI
// request passes first. Server only: the API key must never reach a browser.
import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { AiError } from "./errors";
import { dailyLimiter, RateLimiter } from "./limits";
import { aiConfigured, dailyLimit, FALLBACK_BETA, LIMITS, supportsFallbacks } from "./settings";

let client: Anthropic | undefined;

/** Reads ANTHROPIC_API_KEY from the environment. The SDK retries short failures itself. */
export function getClient(): Anthropic {
  return (client ??= new Anthropic({ timeout: 120_000 }));
}

const perVisitor = {
  ask: new RateLimiter(LIMITS.askPerHour),
  paper: new RateLimiter(LIMITS.papersPerHour),
};
let daily: RateLimiter | undefined;

/**
 * Lets one request through to Claude, or throws an AiError.
 * `visitorKey` should identify the visitor without storing who they are,
 * for example a hash of their IP address.
 */
export function admit(kind: keyof typeof perVisitor, visitorKey: string): void {
  if (!aiConfigured()) throw new AiError("notConfigured");
  if (!perVisitor[kind].take(visitorKey)) throw new AiError("rateLimited");
  daily ??= dailyLimiter(dailyLimit());
  if (!daily.take("all")) throw new AiError("busy", "daily limit reached");
}

/**
 * If Claude declines a request, the API can retry it on another model in the
 * same call. Only some models support this.
 */
export function fallbackParams(model: string) {
  return supportsFallbacks(model) ? { betas: [FALLBACK_BETA], fallbacks: "default" as const } : {};
}

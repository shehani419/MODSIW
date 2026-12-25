// Cost protection: a per-visitor rate limit, a daily limit for the whole
// server, and a cache so identical requests do not call Claude twice.
//
// These live in the server's memory. That is enough for one server. If the
// site later runs on many servers, move them to Supabase. Either way, also set
// a monthly spending limit in the Anthropic Console: that is the real cap.

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** Allows `max` uses per key in each fixed window of `windowMs`. */
export class RateLimiter {
  private hits = new Map<string, { start: number; count: number }>();

  constructor(
    private max: number,
    private windowMs: number = HOUR,
    private now: () => number = Date.now,
  ) {}

  /** Records one use. Returns false when the key has used its allowance. */
  take(key: string): boolean {
    const time = this.now();
    const entry = this.hits.get(key);
    if (!entry || time - entry.start >= this.windowMs) {
      this.hits.set(key, { start: time, count: 1 });
      this.prune(time);
      return true;
    }
    if (entry.count >= this.max) return false;
    entry.count += 1;
    return true;
  }

  private prune(time: number) {
    if (this.hits.size < 10_000) return;
    for (const [key, entry] of this.hits) {
      if (time - entry.start >= this.windowMs) this.hits.delete(key);
    }
  }
}

export function dailyLimiter(max: number, now: () => number = Date.now) {
  return new RateLimiter(max, DAY, now);
}

/** A small cache with a time limit. The oldest entry goes first when it is full. */
export class TtlCache<T> {
  private items = new Map<string, { value: T; expires: number }>();

  constructor(
    private maxEntries: number,
    private ttlMs: number,
    private now: () => number = Date.now,
  ) {}

  get(key: string): T | undefined {
    const item = this.items.get(key);
    if (!item) return undefined;
    if (this.now() >= item.expires) {
      this.items.delete(key);
      return undefined;
    }
    return item.value;
  }

  set(key: string, value: T) {
    this.items.delete(key);
    if (this.items.size >= this.maxEntries) {
      const oldest = this.items.keys().next().value;
      if (oldest !== undefined) this.items.delete(oldest);
    }
    this.items.set(key, { value, expires: this.now() + this.ttlMs });
  }
}

export const hours = (n: number) => n * HOUR;

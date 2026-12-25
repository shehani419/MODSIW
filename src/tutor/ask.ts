// The subject tutor: answers one question about one subject and grade,
// streaming the reply as it is written. Only the reply text is sent on,
// never Claude's thinking. Read the finished text with parseAnswer().
import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import type { UnitAddress } from "@/lib/content";
import { admit, fallbackParams, getClient } from "./client";
import { AiError, checkStop, fromApiError } from "./errors";
import { buildSubjectContext } from "./grounding";
import { hours, TtlCache } from "./limits";
import { ASK_RULES, systemBlocks } from "./prompts";
import { aiModel, LIMITS } from "./settings";

export type AskRequest = {
  address: UnitAddress;
  question: string;
  /** Earlier questions and answers, for a follow-up question. Oldest first. */
  history?: { question: string; answer: string }[];
};

export type AskReply = {
  aiGenerated: true;
  /** True when the reply came from the cache and Claude was not called. */
  cached: boolean;
  /** The topic ids the tutor may cite, to check its SOURCE lines. */
  topicIds: string[];
  /** The reply text, as UTF-8 bytes, ready to return from a route handler. */
  body: ReadableStream<Uint8Array>;
};

const cache = new TtlCache<string>(LIMITS.cacheEntries, hours(LIMITS.cacheHours));

const normalise = (text: string) => text.trim().replace(/\s+/g, " ");

function textStream(first: string, rest: () => AsyncIterable<string>, onDone: (full: string) => void, onCancel?: () => void) {
  const encoder = new TextEncoder();
  let full = first;
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      if (first) controller.enqueue(encoder.encode(first));
      try {
        for await (const piece of rest()) {
          full += piece;
          controller.enqueue(encoder.encode(piece));
        }
        onDone(full);
        controller.close();
      } catch (error) {
        controller.error(fromApiError(error));
      }
    },
    cancel: onCancel,
  });
}

export async function askTutor(
  request: AskRequest,
  visitorKey: string,
  deps: { client?: Anthropic } = {},
): Promise<AskReply> {
  const context = buildSubjectContext(request.address);
  if (!context) throw new AiError("notReady");

  const question = normalise(request.question ?? "");
  if (!question || question.length > LIMITS.questionChars) throw new AiError("badRequest");
  const history = (request.history ?? []).slice(-LIMITS.historyTurns);
  const topicIds = context.topics.map((t) => t.id);

  const model = aiModel();
  // Only a first question is cached. A follow-up depends on its conversation.
  const key = history.length === 0 ? JSON.stringify([model, request.address, question.toLowerCase()]) : undefined;
  const saved = key ? cache.get(key) : undefined;
  if (saved) {
    const empty = async function* () {};
    return { aiGenerated: true, cached: true, topicIds, body: textStream(saved, empty, () => {}) };
  }

  admit("ask", visitorKey);

  const messages: Anthropic.Beta.BetaMessageParam[] = [
    ...history.flatMap((turn): Anthropic.Beta.BetaMessageParam[] => [
      { role: "user", content: `<question>${normalise(turn.question).slice(0, LIMITS.questionChars)}</question>` },
      { role: "assistant", content: turn.answer.slice(0, 4000) },
    ]),
    { role: "user", content: `<question>${question}</question>` },
  ];

  const stream = (deps.client ?? getClient()).beta.messages.stream({
    model,
    max_tokens: LIMITS.askMaxTokens,
    output_config: { effort: "low" },
    system: systemBlocks(ASK_RULES, context.text),
    messages,
    ...fallbackParams(model),
  });

  async function* texts(events: AsyncIterator<Anthropic.Beta.BetaRawMessageStreamEvent>, firstEvent?: Anthropic.Beta.BetaRawMessageStreamEvent) {
    let event = firstEvent;
    while (event) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") yield event.delta.text;
      const next = await events.next();
      event = next.done ? undefined : next.value;
    }
    checkStop((await stream.finalMessage()).stop_reason);
  }

  // Wait for the first event, so a failed request is reported before any
  // reply is sent and the route can answer with a proper error.
  const events = stream[Symbol.asyncIterator]();
  let first: IteratorResult<Anthropic.Beta.BetaRawMessageStreamEvent>;
  try {
    first = await events.next();
  } catch (error) {
    throw fromApiError(error);
  }

  const body = textStream(
    "",
    () => texts(events, first.done ? undefined : first.value),
    (full) => {
      if (key) cache.set(key, full);
    },
    () => stream.abort(),
  );
  return { aiGenerated: true, cached: false, topicIds, body };
}

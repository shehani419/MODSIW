// Tests for the AI module. A fake Claude client is used, so these never call
// the real API and never cost money.
import type Anthropic from "@anthropic-ai/sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parseAnswer } from "@/tutor/answer-format";
import { askTutor } from "@/tutor/ask";
import { AiError, checkStop, fromApiError } from "@/tutor/errors";
import { buildSubjectContext } from "@/tutor/grounding";
import { RateLimiter, TtlCache } from "@/tutor/limits";
import { generatePaper, type PaperRequest } from "@/tutor/paper";
import { aiModel, DEFAULT_MODEL, LIMITS, supportsFallbacks } from "@/tutor/settings";

const maths = { lang: "si", level: "ol", subject: "maths", grade: "10" };
const science = { lang: "si", level: "ol", subject: "science", grade: "10" };

let visitor = 0;
const newVisitor = () => `visitor-${++visitor}`;

beforeEach(() => {
  // The syllabus files are still drafts, so tests show drafts.
  vi.stubEnv("SHOW_DRAFTS", "true");
  vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
  vi.stubEnv("CLAUDE_MODEL", "");
});
afterEach(() => vi.unstubAllEnvs());

async function errorCode(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof AiError) return error.code;
    throw error;
  }
  return "no error";
}

// ---- Fake client ----

type Params = Record<string, unknown> & { system: { text: string; cache_control?: unknown }[] };

function paperClient(output: unknown, stop_reason = "end_turn") {
  const parse = vi.fn(async (params: Params) => {
    void params;
    return { stop_reason, model: DEFAULT_MODEL, parsed_output: output };
  });
  return { client: { beta: { messages: { parse } } } as unknown as Anthropic, parse };
}

function streamClient(pieces: string[], stop_reason = "end_turn", failFirst?: Error) {
  const events = [
    { type: "message_start" },
    { type: "content_block_delta", index: 0, delta: { type: "thinking_delta", thinking: "secret thoughts" } },
    ...pieces.map((text) => ({ type: "content_block_delta", index: 1, delta: { type: "text_delta", text } })),
    { type: "message_stop" },
  ];
  const stream = vi.fn((params: Params) => {
    void params;
    return {
      async *[Symbol.asyncIterator]() {
        if (failFirst) throw failFirst;
        yield* events;
      },
      finalMessage: async () => ({ stop_reason }),
      abort: vi.fn(),
    };
  });
  return { client: { beta: { messages: { stream } } } as unknown as Anthropic, stream };
}

async function readAll(body: ReadableStream<Uint8Array>): Promise<string> {
  return new Response(body).text();
}

// ---- Subject lock ----

describe("subject context", () => {
  it("holds only the chosen subject's syllabus and lessons", () => {
    const context = buildSubjectContext(maths)!;
    expect(context.subjectName).toBe("Mathematics");
    expect(context.languageName).toBe("Sinhala");
    expect(context.text).toContain("[g10-maths-sets]");
    expect(context.text).toContain('<lesson unit="sets"');
    expect(context.text).not.toContain("g10-science-");
    expect(context.text).not.toContain("g11-maths-");
  });

  it("is empty for an unknown subject, grade or language", () => {
    expect(buildSubjectContext({ ...maths, subject: "history" })).toBeUndefined();
    expect(buildSubjectContext({ ...maths, grade: "12" })).toBeUndefined();
    expect(buildSubjectContext({ ...maths, lang: "xx" })).toBeUndefined();
  });

  it("is empty while the syllabus is still a draft", () => {
    vi.stubEnv("SHOW_DRAFTS", "");
    expect(buildSubjectContext(maths)).toBeUndefined();
  });

  it("is the same text every time, so it can be cached", () => {
    expect(buildSubjectContext(maths)!.text).toBe(buildSubjectContext(maths)!.text);
  });
});

// ---- Reading the tutor's reply ----

describe("parseAnswer", () => {
  it("splits the hint, answer and sources", () => {
    const reply = "Think about A.\n---ANSWER---\nThe answer is 3.\n---SOURCE---\ng10-maths-sets\n[g10-maths-made-up]";
    expect(parseAnswer(reply, ["g10-maths-sets"])).toEqual({
      offTopic: false,
      hint: "Think about A.",
      answer: "The answer is 3.",
      topicIds: ["g10-maths-sets"],
    });
  });

  it("recognises an off-topic reply", () => {
    expect(parseAnswer("  OFF_TOPIC \n")).toEqual({ offTopic: true });
  });

  it("treats a reply without separators as the answer", () => {
    expect(parseAnswer("Just an answer")).toMatchObject({ hint: "", answer: "Just an answer", topicIds: [] });
  });
});

// ---- Cost protection ----

describe("limits", () => {
  it("rate limits each visitor separately and resets after the window", () => {
    let now = 0;
    const limiter = new RateLimiter(2, 1000, () => now);
    expect([limiter.take("a"), limiter.take("a"), limiter.take("a")]).toEqual([true, true, false]);
    expect(limiter.take("b")).toBe(true);
    now = 1000;
    expect(limiter.take("a")).toBe(true);
  });

  it("forgets cached items after their time and drops the oldest when full", () => {
    let now = 0;
    const cache = new TtlCache<number>(2, 100, () => now);
    cache.set("a", 1);
    cache.set("b", 2);
    cache.set("c", 3);
    expect(cache.get("a")).toBeUndefined();
    expect(cache.get("c")).toBe(3);
    now = 100;
    expect(cache.get("c")).toBeUndefined();
  });
});

describe("settings", () => {
  it("uses CLAUDE_MODEL when it is set", () => {
    expect(aiModel({} as NodeJS.ProcessEnv)).toBe(DEFAULT_MODEL);
    expect(aiModel({ CLAUDE_MODEL: "claude-sonnet-5-6" } as unknown as NodeJS.ProcessEnv)).toBe("claude-sonnet-5-6");
  });

  it("adds the refusal fallback only for models that support it", () => {
    expect(supportsFallbacks("claude-opus-5-6")).toBe(true);
    expect(supportsFallbacks("claude-sonnet-5-6")).toBe(true);
    expect(supportsFallbacks("claude-haiku-5-5")).toBe(false);
  });
});

describe("errors", () => {
  it("only accepts a normal finish", () => {
    expect(() => checkStop("end_turn")).not.toThrow();
    expect(() => checkStop("refusal")).toThrow(expect.objectContaining({ code: "refused" }));
    expect(() => checkStop("max_tokens")).toThrow(expect.objectContaining({ code: "failed" }));
  });

  it("keeps AiErrors and turns other errors into 'failed'", () => {
    expect(fromApiError(new AiError("busy")).code).toBe("busy");
    expect(fromApiError(new Error("boom")).code).toBe("failed");
  });
});

// ---- Paper creator ----

const goodPaper = {
  title: "ආදර්ශ ප්‍රශ්න පත්‍රය",
  instructions: "සියලු ප්‍රශ්නවලට පිළිතුරු සපයන්න.",
  parts: [
    {
      partId: "part-1",
      title: "I කොටස",
      questions: [
        { topicId: "g10-maths-sets", question: "Q1", marks: 2, answer: "A1", markingPoints: ["P1"] },
        { topicId: "g10-science-structure-of-matter", question: "wrong subject", marks: 5, answer: "", markingPoints: [] },
        { topicId: "g10-maths-sets", question: "Q2", marks: 3, answer: "A2", markingPoints: ["P2"] },
      ],
    },
  ],
};

function paperRequest(count: number, topicIds = ["g10-maths-sets"]): PaperRequest {
  return { address: maths, topicIds, questionCount: count };
}

describe("generatePaper", () => {
  it("sends the cached syllabus, a schema and the fallback, and checks the reply", async () => {
    const { client, parse } = paperClient(goodPaper);
    const paper = await generatePaper(paperRequest(2), newVisitor(), { client });

    const params = parse.mock.calls[0][0];
    expect(params.model).toBe(DEFAULT_MODEL);
    expect(params.max_tokens).toBe(LIMITS.paperMaxTokens);
    expect(params.output_config).toMatchObject({ effort: "medium", format: { type: "json_schema" } });
    expect(params.fallbacks).toBe("default");
    expect(params.system[1].cache_control).toEqual({ type: "ephemeral" });
    expect(params.system[1].text).toContain("[g10-maths-sets]");
    expect(params.system[1].text).not.toContain("g10-science-");

    expect(paper.aiGenerated).toBe(true);
    // The question on another subject's topic is dropped.
    expect(paper.parts[0].questions.map((q) => [q.number, q.question])).toEqual([
      [1, "Q1"],
      [2, "Q2"],
    ]);
    expect(paper.totalMarks).toBe(5);
  });

  it("reuses a saved paper for the same request", async () => {
    const { client, parse } = paperClient(goodPaper);
    await generatePaper(paperRequest(3), newVisitor(), { client });
    await generatePaper(paperRequest(3), newVisitor(), { client });
    expect(parse).toHaveBeenCalledTimes(1);
  });

  it("rejects topics from another subject and bad question counts", async () => {
    const { client, parse } = paperClient(goodPaper);
    expect(await errorCode(generatePaper(paperRequest(4, ["g10-science-structure-of-matter"]), newVisitor(), { client }))).toBe("badRequest");
    expect(await errorCode(generatePaper(paperRequest(0), newVisitor(), { client }))).toBe("badRequest");
    expect(await errorCode(generatePaper(paperRequest(LIMITS.paperQuestions + 1), newVisitor(), { client }))).toBe("badRequest");
    expect(parse).not.toHaveBeenCalled();
  });

  it("reports a declined request and a missing key", async () => {
    expect(await errorCode(generatePaper(paperRequest(5), newVisitor(), paperClient(goodPaper, "refusal")))).toBe("refused");
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    expect(await errorCode(generatePaper(paperRequest(6), newVisitor(), paperClient(goodPaper)))).toBe("notConfigured");
  });

  it("limits how many papers one visitor can create in an hour", async () => {
    const { client } = paperClient(goodPaper);
    const me = newVisitor();
    for (let i = 0; i < LIMITS.papersPerHour; i++) {
      await generatePaper(paperRequest(7 + i), me, { client });
    }
    expect(await errorCode(generatePaper(paperRequest(15), me, { client }))).toBe("rateLimited");
  });

  it("does not send models without fallback support a fallback", async () => {
    vi.stubEnv("CLAUDE_MODEL", "claude-haiku-5-5");
    const { client, parse } = paperClient(goodPaper);
    await generatePaper(paperRequest(16), newVisitor(), { client });
    expect(parse.mock.calls[0][0]).not.toHaveProperty("fallbacks");
  });
});

// ---- Tutor ----

describe("askTutor", () => {
  it("streams only the reply text, never the thinking", async () => {
    const { client, stream } = streamClient(["Hint", "\n---ANSWER---\n", "Answer"]);
    const reply = await askTutor({ address: maths, question: "What is a set?" }, newVisitor(), { client });
    const text = await readAll(reply.body);
    expect(text).toBe("Hint\n---ANSWER---\nAnswer");
    expect(text).not.toContain("secret");
    expect(reply.aiGenerated).toBe(true);
    expect(reply.cached).toBe(false);

    const params = stream.mock.calls[0][0];
    expect(params.output_config).toEqual({ effort: "low" });
    expect(params.max_tokens).toBe(LIMITS.askMaxTokens);
    expect(params.messages).toEqual([{ role: "user", content: "<question>What is a set?</question>" }]);
  });

  it("answers the same first question from the cache", async () => {
    const { client, stream } = streamClient(["Cached answer"]);
    await readAll((await askTutor({ address: maths, question: "Same  question" }, newVisitor(), { client })).body);
    const again = await askTutor({ address: maths, question: "same question" }, newVisitor(), { client });
    expect(again.cached).toBe(true);
    expect(await readAll(again.body)).toBe("Cached answer");
    expect(stream).toHaveBeenCalledTimes(1);
  });

  it("uses only the chosen subject's syllabus", async () => {
    const { client, stream } = streamClient(["OFF_TOPIC"]);
    await readAll((await askTutor({ address: science, question: "Solve x + 1 = 2" }, newVisitor(), { client })).body);
    const system = stream.mock.calls[0][0].system;
    expect(system[1].text).toContain("g10-science-");
    expect(system[1].text).not.toContain("g10-maths-");
  });

  it("rejects empty and long questions before calling Claude", async () => {
    const { client, stream } = streamClient(["x"]);
    expect(await errorCode(askTutor({ address: maths, question: "   " }, newVisitor(), { client }))).toBe("badRequest");
    const long = "a".repeat(LIMITS.questionChars + 1);
    expect(await errorCode(askTutor({ address: maths, question: long }, newVisitor(), { client }))).toBe("badRequest");
    expect(stream).not.toHaveBeenCalled();
  });

  it("reports a failed request before sending any reply", async () => {
    const { client } = streamClient([], "end_turn", new AiError("busy"));
    expect(await errorCode(askTutor({ address: maths, question: "Will this fail?" }, newVisitor(), { client }))).toBe("busy");
  });

  it("ends the stream with an error when Claude declines", async () => {
    const { client } = streamClient(["partial"], "refusal");
    const reply = await askTutor({ address: maths, question: "Declined question" }, newVisitor(), { client });
    await expect(readAll(reply.body)).rejects.toMatchObject({ code: "refused" });
  });

  it("limits how many questions one visitor can ask in an hour", async () => {
    const { client } = streamClient(["ok"]);
    const me = newVisitor();
    for (let i = 0; i < LIMITS.askPerHour; i++) {
      await readAll((await askTutor({ address: maths, question: `Question ${i}` }, me, { client })).body);
    }
    expect(await errorCode(askTutor({ address: maths, question: "One more" }, me, { client }))).toBe("rateLimited");
  });

  it("sends earlier turns for a follow-up and does not cache it", async () => {
    const { client, stream } = streamClient(["Follow-up answer"]);
    const reply = await askTutor(
      { address: maths, question: "And then?", history: [{ question: "First?", answer: "First answer" }] },
      newVisitor(),
      { client },
    );
    await readAll(reply.body);
    expect(stream.mock.calls[0][0].messages).toEqual([
      { role: "user", content: "<question>First?</question>" },
      { role: "assistant", content: "First answer" },
      { role: "user", content: "<question>And then?</question>" },
    ]);
  });
});

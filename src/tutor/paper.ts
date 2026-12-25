// The model paper creator: Claude writes a paper from the syllabus topics a
// visitor chooses. The reply is checked against a schema, so pages get
// clean data, never loose text.
import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import type { UnitAddress } from "@/lib/content";
import { admit, fallbackParams, getClient } from "./client";
import { AiError, checkStop, fromApiError } from "./errors";
import { buildSubjectContext } from "./grounding";
import { hours, TtlCache } from "./limits";
import { PAPER_RULES, systemBlocks } from "./prompts";
import { aiModel, LIMITS } from "./settings";

export const PaperSchema = z.object({
  title: z.string(),
  instructions: z.string(),
  parts: z.array(
    z.object({
      partId: z.string(),
      title: z.string(),
      questions: z.array(
        z.object({
          topicId: z.string(),
          question: z.string(),
          marks: z.number().int(),
          answer: z.string(),
          markingPoints: z.array(z.string()),
        }),
      ),
    }),
  ),
});

export type PaperQuestion = z.infer<typeof PaperSchema>["parts"][number]["questions"][number] & {
  number: number;
};

export type GeneratedPaper = {
  /** Every AI result carries this, so pages always show the AI label. */
  aiGenerated: true;
  model: string;
  title: string;
  instructions: string;
  parts: { partId: string; title: string; questions: PaperQuestion[] }[];
  totalMarks: number;
};

export type PaperRequest = {
  address: UnitAddress;
  topicIds: string[];
  questionCount: number;
};

const cache = new TtlCache<GeneratedPaper>(LIMITS.cacheEntries, hours(LIMITS.cacheHours));

export async function generatePaper(
  request: PaperRequest,
  visitorKey: string,
  deps: { client?: Anthropic } = {},
): Promise<GeneratedPaper> {
  const context = buildSubjectContext(request.address);
  if (!context) throw new AiError("notReady");

  const known = new Set(context.topics.map((t) => t.id));
  const topicIds = [...new Set(request.topicIds)].sort();
  const count = request.questionCount;
  if (
    topicIds.length === 0 ||
    topicIds.length > LIMITS.paperTopics ||
    !topicIds.every((id) => known.has(id)) ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > LIMITS.paperQuestions
  ) {
    throw new AiError("badRequest");
  }

  const model = aiModel();
  const key = JSON.stringify([model, request.address, topicIds, count]);
  const saved = cache.get(key);
  if (saved) return saved;

  admit("paper", visitorKey);

  const chosen = context.topics.filter((t) => topicIds.includes(t.id));
  const ask =
    `Write a model paper with ${count} questions in total.\n` +
    `Cover these syllabus topics:\n${chosen.map((t) => `- ${t.id}: ${t.title}`).join("\n")}`;

  let message;
  try {
    message = await (deps.client ?? getClient()).beta.messages.parse({
      model,
      max_tokens: LIMITS.paperMaxTokens,
      output_config: { effort: "medium", format: betaZodOutputFormat(PaperSchema) },
      system: systemBlocks(PAPER_RULES, context.text),
      messages: [{ role: "user", content: ask }],
      ...fallbackParams(model),
    });
  } catch (error) {
    throw fromApiError(error);
  }

  checkStop(message.stop_reason);
  const output = message.parsed_output;
  if (!output) throw new AiError("failed", "empty reply");

  // Keep only questions on the chosen topics, and number them 1, 2, 3...
  let number = 0;
  const parts = output.parts
    .map((part) => ({
      partId: part.partId,
      title: part.title,
      questions: part.questions
        .filter((q) => topicIds.includes(q.topicId) && q.marks >= 0)
        .map((q) => ({ ...q, number: ++number })),
    }))
    .filter((part) => part.questions.length > 0);
  if (number === 0) throw new AiError("failed", "no usable questions");

  const paper: GeneratedPaper = {
    aiGenerated: true,
    model: message.model,
    title: output.title,
    instructions: output.instructions,
    parts,
    totalMarks: parts.flatMap((p) => p.questions).reduce((sum, q) => sum + q.marks, 0),
  };
  cache.set(key, paper);
  return paper;
}

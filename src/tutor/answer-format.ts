// The tutor's reply has three parts: a hint, the full answer and the
// syllabus topics it used. This file reads a reply back into those parts.
// It has no server code, so pages in the browser can use it while the reply
// is still arriving.

export const ANSWER_MARK = "---ANSWER---";
export const SOURCE_MARK = "---SOURCE---";
export const OFF_TOPIC = "OFF_TOPIC";

export type ParsedAnswer =
  | { offTopic: true }
  | { offTopic: false; hint: string; answer: string; topicIds: string[] };

export function parseAnswer(text: string, knownTopicIds?: Iterable<string>): ParsedAnswer {
  const trimmed = text.trim();
  if (trimmed === OFF_TOPIC) return { offTopic: true };

  const [beforeSource, sourcePart = ""] = splitOnce(trimmed, SOURCE_MARK);
  const [hint, answer] = beforeSource.includes(ANSWER_MARK)
    ? splitOnce(beforeSource, ANSWER_MARK)
    : ["", beforeSource];

  const known = knownTopicIds ? new Set(knownTopicIds) : undefined;
  const topicIds = [
    ...new Set(
      sourcePart
        .split(/\s+/)
        .map((id) => id.replace(/^[[\-*•]+|[\],.]+$/g, ""))
        .filter((id) => /^[a-z0-9-]+$/.test(id) && (!known || known.has(id))),
    ),
  ];
  return { offTopic: false, hint: hint.trim(), answer: answer.trim(), topicIds };
}

function splitOnce(text: string, mark: string): [string, string] {
  const i = text.indexOf(mark);
  return i < 0 ? [text, ""] : [text.slice(0, i), text.slice(i + mark.length)];
}

// What a piece of interface text is for, read from its form and its place.
// Copied from SCC substitution/3 (`tokens.ts`), which reads a DOM's text runs;
// here the runs are the strings a painter draws (paint/kit.ts `text`). Pure.

/** What a piece of interface text is for. */
export type TextRole = "handle" | "time" | "count" | "tag" | "name" | "title" | "control" | "copy";

export type TokenSpan = { start: number; end: number; text: string };

/** Middle dots, bullets and bars join different things on one line (`@ada · 2m`); they are not part of either. */
const separator = /\s*[·•|]\s*/g;

/** The parts of one run of text: split at separators, then at hashtags and mentions inside copy, each trimmed. */
export function splitTokens(run: string): TokenSpan[] {
  const pieces: { start: number; end: number }[] = [];
  let from = 0;
  for (const match of run.matchAll(separator)) {
    pieces.push({ start: from, end: match.index });
    from = match.index + match[0].length;
  }
  pieces.push({ start: from, end: run.length });

  const tokens: TokenSpan[] = [];
  for (const piece of pieces) {
    // A tag or mention inside a sentence links somewhere else; it is its own part.
    let cursor = piece.start;
    const text = run.slice(piece.start, piece.end);
    const isWholeMention = /^\s*[#@$][\p{L}\p{N}_.]+\s*$/u.test(text);
    if (!isWholeMention) {
      for (const match of text.matchAll(/(^|\s)([#@][\p{L}\p{N}_.]+)/gu)) {
        const start = piece.start + match.index + match[1]!.length;
        const end = start + match[2]!.length;
        push(tokens, run, cursor, start);
        push(tokens, run, start, end);
        cursor = end;
      }
    }
    push(tokens, run, cursor, piece.end);
  }
  return tokens;
}

function push(tokens: TokenSpan[], run: string, start: number, end: number) {
  while (start < end && /\s/.test(run[start]!)) start++;
  while (end > start && /\s/.test(run[end - 1]!)) end--;
  if (end > start) tokens.push({ start, end, text: run.slice(start, end) });
}

const relativeTime =
  /^(\d+\s?(s|m|h|d|w|mo|y|sec|secs|second|seconds|min|mins|minute|minutes|hr|hrs|hour|hours|day|days|wk|wks|week|weeks|month|months|year|years)( ago)?|now|just now|yesterday|today|ahora|ayer|hoy|hace \d+\s?\p{L}+|\d+\s?(초|분|시간|일|주|개월|달|년)\s?전?|방금|지금|어제|오늘|\d+\s?(秒|分|時間|日|週間|か月|年)前?|たった今|今|昨日|今日)$/iu;
const clockOrDate =
  /^(\d{1,2}:\d{2}(\s?[ap]m)?|\d{1,2}:\d{2}:\d{2}|(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.? \d{1,2}(, \d{4})?|\d{1,2} (jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?( \d{4})?|\d{4}[-./]\d{1,2}[-./]\d{1,2}|\d{1,2}월 \d{1,2}일)$/i;
const count =
  /^[+\-−$€₩¥]?\s?[\d.,]+\s?(%|[kmb]|mil|만|천|억|万|億)?(\s?(M|views?|likes?|replies|reposts?|comments?|followers?|following|posts?|subscribers?|videos?|watching|reviews?|shares?|회|명|개|件|人))?$/i;

/** Where the text sits: whether it is bold, a heading, and whether it is inside a control. */
export type TextContext = { bold: boolean; heading: boolean; interactive: boolean };

/** The role a part plays. Handles, tags, times and counts are recognised by form before anything about their place. */
export function textRole(text: string, context: TextContext): TextRole {
  const value = text.trim();
  if (/^@[\p{L}\p{N}_.]+$/u.test(value)) return "handle";
  if (/^[#$][\p{L}\p{N}_]+$/u.test(value)) return "tag";
  if (relativeTime.test(value) || clockOrDate.test(value)) return "time";
  if (count.test(value)) return "count";
  if (context.heading) return "title";
  // A username (mara.k, jules_cooks) names someone wherever it sits.
  if (/^[\p{Ll}\p{N}_.]+$/u.test(value) && /[\p{Ll}]/u.test(value) && (/[._\p{N}]/u.test(value) || context.bold)) return "name";
  const label = context.interactive && /^\p{Lu}[\p{Ll}]*( [\p{Ll}]+)?$/u.test(value);
  if (context.bold && value.length <= 40 && !/[.!?]$/.test(value)) return label ? "control" : "name";
  if (context.interactive && value.length <= 32) return "control";
  return "copy";
}

/** Markdown → display text, sentence and caption-chunk splitting (outputs are exact substrings of the display text). */

/** Strip inline markdown used in the narration (**bold**, `code`) — the words themselves are unchanged. */
export const mdToDisplay = (s: string) => s.replace(/\*\*(.+?)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1").trim();

const SENT_RE = /(?<=[.!?…][”"’)]?)\s+(?=[A-Z“"(0-9])/u;
const NO_SPLIT_AFTER = /\b(Std|e\.g|i\.e|vs)\.$/;

export function splitSentences(paragraph: string): string[] {
  const raw = paragraph.split(SENT_RE).map((s) => s.trim()).filter(Boolean);
  const out: string[] = [];
  for (const r of raw) {
    if (out.length && NO_SPLIT_AFTER.test(out[out.length - 1])) out[out.length - 1] += " " + r;
    else out.push(r);
  }
  return out;
}

export const MAX_CAPTION_CHARS = 84;

export function splitCaptionChunks(sentence: string, max = MAX_CAPTION_CHARS): string[] {
  if (sentence.length <= max) return [sentence];
  const words = sentence.split(" ");
  const chunks: string[] = [];
  let cur: string[] = [];
  const flush = () => {
    if (cur.length) chunks.push(cur.join(" "));
    cur = [];
  };
  for (let i = 0; i < words.length; i++) {
    cur.push(words[i]);
    const text = cur.join(" ");
    const remaining = words.slice(i + 1).join(" ");
    if (!remaining) break;
    const endsClause = /[,;:]$|—$/.test(words[i]) || words[i + 1] === "—";
    if (endsClause && text.length >= 30 && (remaining.length >= 18 || text.length + remaining.length + 1 > max)) {
      flush();
      continue;
    }
    if (text.length + 1 + words[i + 1].length > max) flush();
  }
  flush();
  if (chunks.length > 1 && chunks[chunks.length - 1].length < 14) {
    const last = chunks.pop()!;
    const merged = `${chunks[chunks.length - 1]} ${last}`;
    if (merged.length <= max + 12) chunks[chunks.length - 1] = merged;
    else chunks.push(last);
  }
  return chunks;
}

/** Timing / audio integrity. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import type { Timeline } from "../src/types.ts";

const ROOT = join(import.meta.dirname, "..");
const tl: Timeline = JSON.parse(readFileSync(join(ROOT, "src/data/timeline.json"), "utf8"));
const timings = JSON.parse(readFileSync(join(ROOT, "public/audio/sentence_timings.json"), "utf8"));

test("runtime between 30:00 and 45:00", () => {
  const s = tl.durationInFrames / tl.fps;
  assert.ok(s >= 1800 && s <= 2700, `${s}s`);
});
test("every sentence has non-empty audio and lies inside its scene", () => {
  for (const s of tl.sentences) {
    assert.ok(timings[s.id].duration > 0.2, s.id);
    const sc = tl.scenes.find((x) => x.paragraphs.includes(s.id.replace(/s\d+$/, "")))!;
    assert.ok(s.start >= sc.start && s.end <= sc.end, `${s.id} outside ${sc.id}`);
  }
});
test("no overlapping speech; captions ordered and non-overlapping", () => {
  for (let i = 1; i < tl.sentences.length; i++) assert.ok(tl.sentences[i].start >= tl.sentences[i - 1].end, tl.sentences[i].id);
  for (let i = 1; i < tl.captions.length; i++) assert.ok(tl.captions[i].start >= tl.captions[i - 1].end, `caption ${i}`);
});
test("captions start within 0.25 s of their sentence audio and are at most ~2 lines", () => {
  for (const c of tl.captions) {
    const s = tl.sentences.find((x) => x.id === c.sentenceId)!;
    assert.ok(c.start >= s.start - 8 && c.start <= s.end, c.text);
    assert.ok(c.text.length <= 100, c.text);
  }
  const firsts = new Map<string, number>();
  for (const c of tl.captions) if (!firsts.has(c.sentenceId)) firsts.set(c.sentenceId, c.start);
  for (const s of tl.sentences) assert.ok(Math.abs(firsts.get(s.id)! - s.start) <= 0.25 * tl.fps, s.id);
});
test("no silent gap longer than 2 s except chapter cards / title", () => {
  for (let i = 1; i < tl.sentences.length; i++) {
    const gap = (tl.sentences[i].start - tl.sentences[i - 1].end) / tl.fps;
    if (gap > 2) {
      const card = tl.chapters.find((c) => c.cardStart >= tl.sentences[i - 1].end && c.cardEnd <= tl.sentences[i].start);
      assert.ok(card, `gap ${gap.toFixed(2)} s before ${tl.sentences[i].id}`);
    }
  }
});
test("scene beats change the picture every ~25 s or faster on average", () => {
  const totalBeats = tl.scenes.reduce((a, s) => a + s.beatStarts.length, 0);
  const avg = tl.durationInFrames / tl.fps / totalBeats;
  assert.ok(avg <= 20, `average ${avg.toFixed(1)} s per visual change`);
});

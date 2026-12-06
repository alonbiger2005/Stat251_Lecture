/** Source preservation: every NARRATION paragraph exactly once, every math group shown, nothing extra. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { mdToDisplay } from "../tools/text-utils.ts";
import { parseScript } from "../tools/parse-script.ts";
import type { Timeline } from "../src/types.ts";

const ROOT = join(import.meta.dirname, "..");
const src = readFileSync(join(ROOT, "script/STAT251_Exam3_Video_Narration_Script.md"), "utf8");
const manifest = JSON.parse(readFileSync(join(ROOT, "manifest.json"), "utf8"));
const tl: Timeline = JSON.parse(readFileSync(join(ROOT, "src/data/timeline.json"), "utf8"));

test("locked script checksum", () => {
  const sha = createHash("sha256").update(src).digest("hex");
  assert.equal(sha, readFileSync(join(ROOT, "script/STAT251_Exam3_Video_Narration_Script.sha256"), "utf8").split(/\s+/)[0]);
  assert.equal(sha, "db28833c8c0a243edb926517dc964d54c2cf47e4c501ac0bd65a380eef2f7adb");
  assert.equal(manifest.sourceSha256, sha);
});

test("independent scan: NARRATION paragraphs ↔ manifest, exactly once and in order", () => {
  const lines = src.split(/\r?\n/);
  const expected: string[] = [];
  let inN = false;
  for (const l of lines.map((x) => x.trim())) {
    if (l === "**NARRATION**") inN = true;
    else if (l.startsWith("**ON-SCREEN") || l.startsWith("**VISUAL") || l.startsWith("# ") || l === "---" || l.startsWith("## ")) inN = false;
    else if (inN && l) expected.push(mdToDisplay(l));
  }
  const got = manifest.chapters.flatMap((c: { paragraphs: { narration: string }[] }) => c.paragraphs.map((p) => p.narration));
  assert.equal(got.length, 86);
  assert.deepEqual(got, expected);
  assert.equal(manifest.chapters.length, 14);
});

test("manifest matches a fresh parse", () => {
  const fresh = parseScript(src);
  assert.equal(JSON.stringify(fresh.chapters.map((c) => c.paragraphs.map((p) => p.narration))), JSON.stringify(manifest.chapters.map((c: { paragraphs: { narration: string }[] }) => c.paragraphs.map((p) => p.narration))));
});

test("captions reproduce every paragraph's exact words once, in order", () => {
  const bySent = new Map<string, string[]>();
  for (const c of tl.captions) bySent.set(c.sentenceId, [...(bySent.get(c.sentenceId) ?? []), c.text]);
  for (const ch of manifest.chapters)
    for (const p of ch.paragraphs) {
      const text = p.sentences.map((s: { id: string }) => (bySent.get(s.id) ?? []).join(" ")).join(" ");
      assert.equal(text, p.narration, p.id);
    }
  assert.equal(bySent.size, manifest.sentenceCount);
});

test("every ON-SCREEN EQUATIONS group (75) is shown at least once; no extra groups", () => {
  const shown = new Set(tl.scenes.flatMap((s) => s.math.map((m) => m.id)));
  const all = manifest.chapters.flatMap((c: { math: { id: string; raw: string }[] }) => c.math);
  assert.equal(all.length, 75);
  for (const m of all) assert.ok(shown.has(m.id), m.id);
  assert.equal(shown.size, all.length);
  for (const s of tl.scenes) for (const m of s.math) assert.equal(m.raw, all.find((x: { id: string }) => x.id === m.id).raw);
});

test("production metadata is never spoken", () => {
  for (const ch of manifest.chapters)
    for (const p of ch.paragraphs)
      for (const s of p.sentences) {
        assert.ok(!/\\(frac|hat|mathrm|widehat|sqrt)/.test(s.spoken), s.id);
        assert.ok(!/VISUAL DIRECTION|ON-SCREEN/.test(s.spoken), s.id);
      }
});

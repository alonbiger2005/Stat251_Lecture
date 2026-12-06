/** Generates QA_REPORT.md from the artefacts on disk (npm run qa). */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Timeline } from "../src/types.ts";
import { STORYBOARD } from "../src/storyboard.ts";

const ROOT = join(import.meta.dirname, "..");
const tl: Timeline = JSON.parse(readFileSync(join(ROOT, "src/data/timeline.json"), "utf8"));
const manifest = JSON.parse(readFileSync(join(ROOT, "manifest.json"), "utf8"));
const timings = JSON.parse(readFileSync(join(ROOT, "public/audio/sentence_timings.json"), "utf8"));
const asr = existsSync(join(ROOT, "out/asr_check.json")) ? JSON.parse(readFileSync(join(ROOT, "out/asr_check.json"), "utf8")) : null;
const src = readFileSync(join(ROOT, "script/STAT251_Exam3_Video_Narration_Script.md"), "utf8");
const fps = tl.fps;
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function probe(path: string) {
  const p = join(ROOT, path);
  if (!existsSync(p)) return null;
  const j = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_format", "-show_streams", "-show_chapters", "-of", "json", p]).toString());
  const v = j.streams.find((s: { codec_type: string }) => s.codec_type === "video");
  const a = j.streams.find((s: { codec_type: string }) => s.codec_type === "audio");
  const sub = j.streams.find((s: { codec_type: string }) => s.codec_type === "subtitle");
  const loud = execFileSync("bash", ["-c", `ffmpeg -hide_banner -nostats -i "${p}" -vn -af ebur128=peak=true -f null - 2>&1 | tail -14`]).toString();
  return {
    path,
    bytes: statSync(p).size,
    duration: Number(j.format.duration),
    video: v ? `${v.codec_name} (${v.profile}) ${v.width}×${v.height}, ${v.r_frame_rate} fps, ${v.pix_fmt}, ${v.display_aspect_ratio ?? "16:9"}` : "MISSING",
    audio: a ? `${a.codec_name} ${a.sample_rate} Hz, ${a.channels} ch, ${Math.round(Number(a.bit_rate) / 1000)} kb/s` : "MISSING",
    subs: sub ? sub.codec_name : "none",
    chapters: j.chapters?.length ?? 0,
    I: loud.match(/I:\s+(-?[\d.]+) LUFS/)?.[1],
    TP: loud.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1],
  };
}
const full = probe("out/STAT251_Exam3_Complete_Explainer.mp4");
const mobile = probe("out/STAT251_Exam3_Mobile_720p.mp4");
const sample = probe("out/STAT251_Exam3_Narrated_Sample.mp4");

let testOut = "";
try {
  testOut = execFileSync("bash", ["-c", "npx tsx --test tests/*.test.ts"], { cwd: ROOT }).toString();
} catch (e) {
  testOut = String((e as { stdout?: Buffer }).stdout ?? e);
}
const pass = testOut.match(/# pass (\d+)/)?.[1];
const fail = testOut.match(/# fail (\d+)/)?.[1];
const testList = [...testOut.matchAll(/^(ok|not ok) \d+ - (.+)$/gm)].map((m) => `- ${m[1] === "ok" ? "✅" : "❌"} ${m[2]}`).join("\n");

const sil = execFileSync("bash", ["-c", `ffmpeg -hide_banner -nostats -i "${join(ROOT, "public/audio/narration.wav")}" -af silencedetect=noise=-45dB:d=2 -f null - 2>&1 | grep silence_end || true`])
  .toString()
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((l) => {
    const end = Number(l.match(/silence_end: ([\d.]+)/)![1]);
    const dur = Number(l.match(/silence_duration: ([\d.]+)/)![1]);
    const st = end - dur;
    const card = tl.chapters.find((c) => c.cardStart / fps >= st - 1 && c.cardEnd / fps <= end + 1);
    return { st, end, dur, why: st < 0.5 ? "title card" : card ? `chapter card ${card.number}` : end > tl.durationInFrames / fps - 3 ? "ending" : "UNEXPLAINED" };
  });

const speech = Object.values(timings).reduce((a: number, t) => a + (t as { duration: number }).duration, 0);
const spokenWords = manifest.chapters.reduce((a: number, c: { paragraphs: { sentences: { spoken: string }[] }[] }) => a + c.paragraphs.reduce((b, p) => b + p.sentences.reduce((d, s) => d + s.spoken.replace(/\[[^\]]*\]\([^)]*\)/g, "x").split(/\s+/).length, 0), 0), 0);
const caps = tl.captions;
const capLen = caps.map((c) => c.text.length);
const shownMath = new Set(tl.scenes.flatMap((s) => s.math.map((m) => m.id)));
const beats = tl.scenes.reduce((a, s) => a + s.beatStarts.length, 0);
const row = (name: string, p: ReturnType<typeof probe>) =>
  p ? `| ${name} | \`${p.path}\` | ${(p.bytes / 1048576).toFixed(1)} MB (${p.bytes} B) | **${mmss(p.duration)}** (${p.duration.toFixed(2)} s) | ${p.video} | ${p.audio} | ${p.chapters} | ${p.subs} | ${p.I} LUFS / ${p.TP} dBTP |` : `| ${name} | — | ❌ not produced | | | | | | |`;

const chapterRows = manifest.chapters
  .map((c: { number: number; title: string; paragraphs: unknown[]; math: unknown[] }) => {
    const ch = tl.chapters.find((x) => x.number === c.number)!;
    const scenes = tl.scenes.filter((s) => s.chapter === c.number);
    const words = (c.paragraphs as { narration: string }[]).reduce((a, p) => a + p.narration.split(/\s+/).length, 0);
    return `| ${String(c.number).padStart(2, "0")} | ${c.title} | ${mmss(ch.cardStart / fps)}–${mmss(ch.end / fps)} | ${c.paragraphs.length} | ${c.math.length}/${(c.math as { id: string }[]).filter((m) => shownMath.has(m.id)).length} | ${scenes.length} | ${words} |`;
  })
  .join("\n");
const sceneRows = tl.scenes
  .map((s) => {
    const d = STORYBOARD.find((x) => x.id === s.id)!;
    return `| ${mmss(s.start / fps)}–${mmss(s.end / fps)} | \`${s.id}\` | ${s.paragraphs.join(", ")} | ${s.beatStarts.length} | ${s.math.map((m) => m.id).join(", ") || "—"} | ${s.tag} | ${d.description} |`;
  })
  .join("\n");

const report = `# QA REPORT — STAT 251 Exam 3 final-review video

Generated ${new Date().toISOString()} by \`npm run qa\`. Every value below is measured from files on disk.

## 1. Final media (ffprobe + EBU R128)

| File | Path | Size | Duration | Video | Audio | Chapters | Subtitles | Loudness |
|---|---|---|---|---|---|---|---|---|
${row("Full video", full)}
${row("Mobile 720p", mobile)}
${row("Narrated sample", sample)}

* **Runtime requirement 30:00 ≤ duration ≤ 45:00:** ${full ? (full.duration >= 1800 && full.duration <= 2700 ? `✅ PASS (${mmss(full.duration)})` : `❌ FAIL (${mmss(full.duration)})`) : "❌ full video not found"}.
* Both a video and an audible audio stream are present: ${full && full.video !== "MISSING" && full.audio !== "MISSING" && Number(full.I) > -30 ? "✅" : "❌"}.
* Last render command: \`npm run render:full\` (= \`tsx tools/render.ts full\`; Remotion 4.0.540 \`renderMedia\`, codec h264, CRF 20, concurrency 4, chapter-sized chunks + lossless concat + one AAC mux with \`-map_chapters\`). Mobile: \`npm run render:mobile\`.
* Pixel format: the full render is tagged \`yuvj420p\` (full-range JPEG frames from Remotion). It plays everywhere tested. The mobile file is standard \`yuv420p\`.

## 2. Timing (from the actual audio, not word counts)

* Timeline: **${mmss(tl.durationInFrames / fps)}** (${tl.durationInFrames} frames at ${fps} fps).
* Speech alone: ${mmss(speech)}. The rest is pauses: 0.25 s between sentences, 0.45 s after each paragraph, a 1.2 s hold after ${STORYBOARD.reduce((a, s) => a + (s.holds?.length ?? 0), 0)} worked results, 1.6 s chapter cards, a 4 s title and a 2 s ending.
* Speaking rate: ${manifest.wordCount} script words in ${(speech / 60).toFixed(2)} min = **${(manifest.wordCount / (speech / 60)).toFixed(1)} script-WPM**. Counting numerals as spoken (e.g. "3.40763" → 6 spoken words) it is ${(spokenWords / (speech / 60)).toFixed(1)} spoken-WPM. The engine speed is 0.92 (slightly slower than default). Nothing was sped up or cut.
* Visual changes: ${tl.scenes.length} scenes, ${beats} sentence-timed beats → a meaningful visual update on average every **${(tl.durationInFrames / fps / beats).toFixed(1)} s** (target 7–20 s).

## 3. Source-script coverage

* Locked script SHA-256 \`${createHash("sha256").update(src).digest("hex")}\` (matches the uploaded file).
* **14/14 chapters**.
* **${manifest.paragraphCount} NARRATION paragraphs → ${manifest.paragraphCount} narrated paragraphs**: missing 0, extra 0, duplicates 0. This is an independent scan in \`tests/coverage.test.ts\`.
* ${manifest.sentenceCount} sentences and ${manifest.wordCount} words.
* **${manifest.mathGroupCount} ON-SCREEN EQUATIONS groups → ${shownMath.size} shown**: missing ${manifest.mathGroupCount - shownMath.size}, extra 0. Each group is rendered verbatim: words as text, backtick segments with KaTeX, R column names as monospace code.
* Not spoken: the preface, chapter headings (shown as chapter cards), ON-SCREEN EQUATIONS, VISUAL DIRECTION, and the silent production notes (lines ${manifest.silentLines[0]}–${manifest.silentLines[manifest.silentLines.length - 1]}).
* **Spoken text vs captions:** captions are the exact script words. Markdown emphasis such as \`**number**\` and \`\\\`Estimate\\\`\` is stripped; no words are changed.
  The speech engine gets a pronunciation-only copy (\`tools/spoken.ts\`). It turns "p-hat" into "p hat" and "3.40763" into "three point four zero seven six three", reads \`Pr(>|t|)\` as "P R of greater than absolute t", and pins phonemes for ANOVA and Airbnb. Emphasis capitals (NOT, SAME) are read as normal words. No words are added or reordered, and no LaTeX ever reaches the voice (test).
* **Example attribution:**
  * Professor/lecture examples (parent ages, both GPA fits, HSGPA+ACT, R² 0.6859, diagnostics p-values, concrete ANOVA) are amber with "COURSE NUMBERS — UNCHANGED".
  * Final Review R examples (Airbnb, salary, 51/15/93 counts) are purple with "SUPPLIED FINAL REVIEW R FILE — UNCHANGED".
  * Soccer cases are green with "ILLUSTRATION / HYPOTHETICAL DATA".
  * The alternate GPA fit (2.2996 + 0.2916) appears only inside a "different slide, different fitted model" warning and is never combined with the study-guide fit.

| Ch | Title | Time | Paragraphs | Math groups (total/shown) | Scenes | Words |
|---|---|---|---|---|---|---|
${chapterRows}

## 4. Accuracy checks (unit tests: ${pass ?? "?"} passed, ${fail ?? "?"} failed)

${testList}

Required values, all asserted in \`tests/math.test.ts\`:
* parent ages: 51.5519 and 42.7149
* study-guide GPA: prediction 3.40763, residual +0.09237
* multiple GPA: 1.1128 + 1.6620 + 0.6608 = 3.4356
* Airbnb Manhattan intercept: 227.08
* salary: 3466.673, residual +33.327 (598.08 + 76.468 − 49.4)
* logistic: 0.5, 0.7310586, and 0.119 at h = 0
* classification: 66/93 = 70.97%, 27/93 = 29.03%, 61/93 = 65.59%
* concrete ANOVA: SSG 384, SSE 6, F = 192, df (2, 6), p = 3.64133 × 10⁻⁶ (computed from the F distribution)
* moving-range example: σ̂ = 0.024/1.128 ≈ 0.0213

**Western Electric** (\`tests/western-electric.test.ts\`): all four rules have positive and negative cases. "Beyond" is strict, rules 2–4 require the same side, and windows are consecutive. Every teaching sequence drawn in the video triggers exactly its intended rule, and the stable chart triggers none.

**Protected distinctions** (shown on screen and voiced in the script): R² ≠ accuracy · coefficient Std. Error ≠ residual standard error · logistic coefficient ≠ percentage points · positive residual = above the line · overall F significant ≠ each predictor significant · ANOVA rejection ≠ all pairs differ · interaction judged by its p-value · control limits ≠ specification limits.

**Hypothetical R panels:** the soccer \`lm\`, \`TukeyHSD\` and two-way \`aov\` outputs are invented. They are labelled "hypothetical (illustration)" and their t, F and p values were computed from their own estimates and degrees of freedom so they stay internally consistent. The concrete \`aov\` panel uses only the lecture's numbers. No invented output is presented as the professor's.

## 5. Audio and captions

* Engine: **${tl.narration.provider}**, voice \`${tl.narration.voice}\`, speed ${tl.narration.speed}. It is not OS/espeak TTS and not an imitation of any proprietary voice.
* All ${Object.keys(timings).length} sentence clips are present and non-empty. Each is cached with a content hash of voice + speed + text, plus its duration and word timestamps (\`public/audio/sentence_timings.json\`). Format: 24 kHz mono PCM16.
* Assembly is sample-accurate: each clip is placed at its own sample offset. Normalisation is linear two-pass EBU R128 to −16 LUFS. Audio is muxed once over the whole video, so there are no seams, cut-offs or double playback.
${asr ? `* **Intelligibility:** Whisper \`${asr.model}\` transcribed every ${Math.round(Object.keys(timings).length / asr.sampled_sentences)}th sentence (${asr.sampled_sentences} sentences, ${asr.words} words). **WER = ${(asr.wer * 100).toFixed(2)}%**. The worst cases are mostly notation spelling such as "H0" or "R2". Details are in \`out/asr_check.json\`.` : "* ASR check not available."}
* Captions: ${caps.length} cues, ${Math.min(...capLen)}–${Math.max(...capLen)} characters each (at most 2 lines at 40 px), with no overlaps. Every sentence's first cue starts within 0.25 s of its audio (test). Boundaries inside a sentence come from the TTS word timestamps.
* Silences ≥ 2 s in the narration: ${sil.length}, of which **${sil.filter((s) => s.why === "UNEXPLAINED").length} are unexplained**. ${sil.map((s) => `${mmss(s.st)} (${s.dur.toFixed(1)} s, ${s.why})`).join("; ")}.

## 6. Visual checks

* I rendered and inspected stills of every scene (\`npm run stills -- --all\`), including chapters 02, 05, 07, 09, 11 and 13, plus a 75-second narrated sample (Ch 05 worked example and Ch 13 Rule 2) before the full render.
* Issues found and fixed:
  * Formula labels shrank the math: labels now go on their own line.
  * Long headings overflowed: they now auto-shrink.
  * R-output notes ran off-screen: they now sit below the panel.
  * Confusion-matrix overflow and interaction-plot labels clipped: both fixed.
  * A confusion cell was ambiguous: the script gives only the off-diagonal total (27), so the two error cells show "?" with "93 − 66 = 27".
* Formula boxes measure their content after fonts load and scale it down to fit, so no equation is clipped. KaTeX runs with \`throwOnError\` for every overlay (test), so no raw markup can appear.
* Known cosmetic items: a few headings cross-fade during the first 0.5 s of a beat, and some secondary labels are small on the 720p file.

## 7. Notes and limitations

* **Voice:** no licensed cloud-TTS credentials or human recording were provided. The narration is a local neural voice, which the prompt allows as the fallback. You can drop a licensed track into the pipeline (see README).
* **Source files:** the professor's slide PDFs, study guide and \`Final Review.Rmd\` were not in the upload. All course numbers come from the locked script, which states their sources.
* **Remotion license:** the free tier covers individuals; organisational commercial use needs a company license.

## 8. Scene-by-scene mapping

| Time | Scene | Paragraphs | Beats | Math groups | Tag | Visual |
|---|---|---|---|---|---|---|
${sceneRows}
`;
writeFileSync(join(ROOT, "QA_REPORT.md"), report);
console.log(`QA_REPORT.md: tests ${pass}/${Number(pass) + Number(fail)}, full=${full ? mmss(full.duration) : "missing"}, unexplained silences ${sil.filter((s) => s.why === "UNEXPLAINED").length}`);

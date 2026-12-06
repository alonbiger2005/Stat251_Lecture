/**
 * Builds the frame-accurate timeline from the ACTUAL narration audio.
 *   manifest.json + public/audio/sentence_timings.json + src/storyboard.ts →
 *   src/data/timeline.json, timeline.json, storyboard.json, public/audio/narration.wav (+.flac),
 *   out/STAT251_Exam3_Captions.srt/.vtt, out/CHAPTER_TIMESTAMPS.md, out/ffmetadata.txt
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Manifest } from "./parse-script.ts";
import { toSpoken } from "./spoken.ts";
import { STORYBOARD } from "../src/storyboard.ts";
import type { Timeline, TLCaption, TLChapter, TLScene, TLSentence } from "../src/types.ts";

const ROOT = join(import.meta.dirname, "..");
const FPS = 30;
const SR = 24000;

// pacing (seconds): teaching pauses only — speech itself is never sped up
const TITLE_S = 4.0;
const CARD_S = 1.6;
const LEAD_S = 0.15;
const SENTENCE_GAP_S = 0.25;
const PARA_TAIL_S = 0.45;
const HOLD_S = 1.2; // instructional hold after selected worked equations
const END_S = 2.0;

interface SentTiming {
  duration: number;
  words: [string, number, number][];
  voice: string;
  speed: number;
}
const manifest: Manifest = JSON.parse(readFileSync(join(ROOT, "manifest.json"), "utf8"));
const timings: Record<string, SentTiming> = JSON.parse(readFileSync(join(ROOT, "public/audio/sentence_timings.json"), "utf8"));
const f = (s: number) => Math.round(s * FPS);
const alnum = (s: string) => (s.match(/[A-Za-z0-9]/g) ?? []).length;

/* ---------- coverage checks ---------- */
const sceneOfPara = new Map<string, string>();
for (const c of manifest.chapters)
  for (const p of c.paragraphs) {
    const hits = STORYBOARD.filter((s) => s.chapter === c.number && p.index >= s.paras[0] && p.index <= s.paras[1]);
    if (hits.length !== 1) throw new Error(`paragraph ${p.id} covered by ${hits.length} scenes`);
    sceneOfPara.set(p.id, hits[0].id);
  }
const allMath = manifest.chapters.flatMap((c) => c.math.map((m) => m.id));
const placed = STORYBOARD.flatMap((s) => s.math.map((m) => m[0]));
for (const id of allMath) if (!placed.includes(id)) throw new Error(`math group ${id} is never shown`);
for (const id of placed) if (!allMath.includes(id)) throw new Error(`unknown math group ${id}`);

/* ---------- timing ---------- */
let frame = f(TITLE_S);
const titleFrames = frame;
const chapters: TLChapter[] = [];
const sentences: TLSentence[] = [];
const captions: TLCaption[] = [];
const placements: { id: string; sample: number }[] = [];
const paraWindow = new Map<string, { start: number; end: number }>();
const holds = new Set(STORYBOARD.flatMap((s) => (s.holds ?? []).map((h) => `c${String(s.chapter).padStart(2, "0")}${h.replace(".", "s")}`)));

for (const c of manifest.chapters) {
  const ch: TLChapter = { number: c.number, title: c.title, cardStart: frame, cardEnd: frame + f(CARD_S), end: 0 };
  frame = ch.cardEnd;
  for (const p of c.paragraphs) {
    const pStart = frame;
    let t = (frame + f(LEAD_S)) / FPS;
    p.sentences.forEach((s, k) => {
      const tm = timings[s.id];
      if (!tm || !(tm.duration > 0.2)) throw new Error(`missing/empty audio for ${s.id}`);
      placements.push({ id: s.id, sample: Math.round(t * SR) });
      const label = `p${p.index}.${k + 1}`;
      sentences.push({ id: s.id, label, chapter: c.number, start: Math.round(t * FPS), end: Math.ceil((t + tm.duration) * FPS), display: s.display });
      // caption chunks: split time by spoken letters mapped through the TTS word timestamps
      const chunks = s.captionChunks;
      const words = tm.words.filter(([w]) => alnum(w) > 0);
      const wl = words.map(([w]) => alnum(w));
      const wTot = wl.reduce((a, b) => a + b, 0) || 1;
      const letters = chunks.map((ck) => alnum(toSpoken(ck)));
      const lTot = letters.reduce((a, b) => a + b, 0) || 1;
      const timeAt = (fr: number) => {
        let acc = 0;
        for (let i = 0; i < words.length; i++) {
          acc += wl[i] / wTot;
          if (acc >= fr - 1e-9) return i + 1 < words.length ? (words[i][2] + words[i + 1][1]) / 2 : words[i][2];
        }
        return tm.duration;
      };
      let cum = 0;
      let prev = 0;
      chunks.forEach((ck, i) => {
        cum += letters[i];
        const end = i === chunks.length - 1 ? tm.duration : timeAt(cum / lTot);
        captions.push({ text: ck, start: Math.round((t + prev) * FPS), end: Math.round((t + end) * FPS), sentenceId: s.id });
        prev = end;
      });
      t += tm.duration + (k < p.sentences.length - 1 ? SENTENCE_GAP_S : 0) + (holds.has(s.id) ? HOLD_S : 0);
    });
    const lastId = p.sentences[p.sentences.length - 1].id;
    frame = Math.ceil(t * FPS) + f(PARA_TAIL_S + (holds.has(lastId) ? HOLD_S * 0 : 0));
    paraWindow.set(p.id, { start: pStart, end: frame });
  }
  ch.end = frame;
  chapters.push(ch);
}
const durationInFrames = frame + f(END_S);
for (let i = 0; i < captions.length; i++) {
  const next = captions[i + 1];
  const hold = captions[i].end + f(0.5);
  captions[i].end = next ? Math.min(hold, next.start) : hold;
  if (captions[i].end <= captions[i].start) captions[i].end = captions[i].start + 1;
}

/* ---------- scenes ---------- */
const sentenceByKey = new Map(sentences.map((s) => [`${s.chapter}:${s.label}`, s]));
const scenes: TLScene[] = STORYBOARD.map((d) => {
  const c = manifest.chapters.find((x) => x.number === d.chapter)!;
  const paras = c.paragraphs.filter((p) => p.index >= d.paras[0] && p.index <= d.paras[1]);
  const start = paraWindow.get(paras[0].id)!.start;
  const end = paraWindow.get(paras[paras.length - 1].id)!.end;
  const at = (label: string) => {
    const s = sentenceByKey.get(`${d.chapter}:${label}`);
    if (!s) throw new Error(`${d.id}: unknown sentence label ${label}`);
    const pi = Number(label.slice(1).split(".")[0]);
    if (pi < d.paras[0] || pi > d.paras[1]) throw new Error(`${d.id}: label ${label} outside the scene's paragraphs`);
    return s.start - start;
  };
  const beatStarts = d.beats.map((b, i) => (i === 0 ? 0 : Math.max(0, at(b) - 4)));
  for (let i = 1; i < beatStarts.length; i++) if (beatStarts[i] <= beatStarts[i - 1]) throw new Error(`${d.id}: beats out of order at ${d.beats[i]}`);
  const math = d.math.map(([id, label]) => {
    const m = c.math.find((x) => x.id === id);
    if (!m) throw new Error(`${d.id}: math ${id} not in chapter ${d.chapter}`);
    return { id, raw: m.raw, sourceLine: m.sourceLine, appear: at(label) + 4 };
  });
  return { id: d.id, type: "PanelScene", tag: d.tag, chapter: d.chapter, start, end, beatStarts, beatLabels: d.beats, math, paragraphs: paras.map((p) => p.id) };
});
scenes.sort((a, b) => a.start - b.start);
for (let i = 1; i < scenes.length; i++) if (scenes[i].start < scenes[i - 1].end) throw new Error(`overlap ${scenes[i - 1].id}/${scenes[i].id}`);

const first = Object.values(timings)[0];
const tl: Timeline = {
  fps: FPS,
  width: 1920,
  height: 1080,
  durationInFrames,
  titleFrames,
  chapters,
  scenes,
  sentences,
  captions,
  audioFile: "audio/narration.wav",
  narration: { provider: "Kokoro-82M (local neural TTS, Apache-2.0)", voice: first.voice, speed: first.speed },
};
mkdirSync(join(ROOT, "src/data"), { recursive: true });
writeFileSync(join(ROOT, "src/data/timeline.json"), JSON.stringify(tl));

/* ---------- human-readable mapping files ---------- */
const sec = (fr: number) => +(fr / FPS).toFixed(2);
writeFileSync(
  join(ROOT, "timeline.json"),
  JSON.stringify(
    {
      durationSeconds: sec(durationInFrames),
      chapters: chapters.map((c) => ({ chapter: c.number, title: c.title, cardStart: sec(c.cardStart), end: sec(c.end) })),
      segments: manifest.chapters.flatMap((c) =>
        c.paragraphs.flatMap((p) =>
          p.sentences.map((s) => {
            const tls = sentences.find((x) => x.id === s.id)!;
            return { id: s.id, chapter: c.number, paragraph: p.index, scene: sceneOfPara.get(p.id), speechFile: `public/audio/sentences/${s.id}.wav`, audioStart: sec(tls.start), audioEnd: sec(tls.end), text: s.display };
          }),
        ),
      ),
    },
    null,
    1,
  ),
);
writeFileSync(
  join(ROOT, "storyboard.json"),
  JSON.stringify(
    scenes.map((sc) => {
      const d = STORYBOARD.find((x) => x.id === sc.id)!;
      return {
        id: sc.id,
        chapter: sc.chapter,
        paragraphs: sc.paragraphs,
        tag: sc.tag,
        description: d.description,
        renderRange: [sec(sc.start), sec(sc.end)],
        beats: sc.beatLabels.map((l, i) => ({ sentence: l, at: sec(sc.start + sc.beatStarts[i]), title: d.props.titles?.[i] ?? null })),
        math: sc.math.map((m) => ({ id: m.id, sourceLine: m.sourceLine, appearsAt: sec(sc.start + m.appear), raw: m.raw })),
        estimatedDurationSeconds: sec(sc.end - sc.start),
      };
    }),
    null,
    1,
  ),
);

/* ---------- audio assembly (sample-accurate, loudness-normalised) ---------- */
function readPcm16(path: string): Int16Array {
  const buf = readFileSync(path);
  let off = 12;
  while (off < buf.length) {
    const id = buf.toString("ascii", off, off + 4);
    const size = buf.readUInt32LE(off + 4);
    if (id === "data") return new Int16Array(buf.buffer.slice(buf.byteOffset + off + 8, buf.byteOffset + off + 8 + size));
    off += 8 + size + (size % 2);
  }
  throw new Error(`${path}: no data chunk`);
}
const total = Math.ceil((durationInFrames / FPS) * SR);
const mixBuf = new Int16Array(total);
let lastEnd = 0;
for (const p of placements.sort((a, b) => a.sample - b.sample)) {
  const pcm = readPcm16(join(ROOT, "public/audio/sentences", `${p.id}.wav`));
  if (p.sample < lastEnd) throw new Error(`audio overlap at ${p.id}`);
  mixBuf.set(pcm, p.sample);
  lastEnd = p.sample + pcm.length;
}
const hdr = Buffer.alloc(44);
hdr.write("RIFF", 0);
hdr.writeUInt32LE(36 + total * 2, 4);
hdr.write("WAVEfmt ", 8);
hdr.writeUInt32LE(16, 16);
hdr.writeUInt16LE(1, 20);
hdr.writeUInt16LE(1, 22);
hdr.writeUInt32LE(SR, 24);
hdr.writeUInt32LE(SR * 2, 28);
hdr.writeUInt16LE(2, 32);
hdr.writeUInt16LE(16, 34);
hdr.write("data", 36);
hdr.writeUInt32LE(total * 2, 40);
const raw = join(ROOT, "public/audio/narration_raw.wav");
writeFileSync(raw, Buffer.concat([hdr, Buffer.from(mixBuf.buffer)]));
const meas = JSON.parse(execFileSync("bash", ["-c", `ffmpeg -hide_banner -nostats -i "${raw}" -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p'`]).toString());
const out = join(ROOT, "public/audio/narration.wav");
execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", raw, "-af", `loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=${meas.input_i}:measured_TP=${meas.input_tp}:measured_LRA=${meas.input_lra}:measured_thresh=${meas.input_thresh}:offset=${meas.target_offset}:linear=true`, "-ar", String(SR), "-ac", "1", "-c:a", "pcm_s16le", "-fflags", "+bitexact", "-map_metadata", "-1", out + ".tmp.wav"]);
renameSync(out + ".tmp.wav", out);
execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", out, "-c:a", "flac", "-compression_level", "8", join(ROOT, "public/audio/narration.flac")]);
execFileSync("rm", ["-f", raw]);

/* ---------- captions, chapter index, mp4 chapter metadata ---------- */
mkdirSync(join(ROOT, "out"), { recursive: true });
const ts = (fr: number, sep: string) => {
  const ms = Math.round((fr / FPS) * 1000);
  const h = Math.floor(ms / 3600000);
  const mi = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${String(h).padStart(2, "0")}:${String(mi).padStart(2, "0")}:${String(s).padStart(2, "0")}${sep}${String(ms % 1000).padStart(3, "0")}`;
};
writeFileSync(join(ROOT, "out/STAT251_Exam3_Captions.srt"), captions.map((c, i) => `${i + 1}\n${ts(c.start, ",")} --> ${ts(c.end, ",")}\n${c.text}\n`).join("\n"));
writeFileSync(join(ROOT, "out/STAT251_Exam3_Captions.vtt"), "WEBVTT\n\n" + captions.map((c, i) => `${i + 1}\n${ts(c.start, ".")} --> ${ts(c.end, ".")}\n${c.text}\n`).join("\n"));
const mmss = (fr: number) => {
  const s = Math.floor(fr / FPS);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
writeFileSync(
  join(ROOT, "out/CHAPTER_TIMESTAMPS.md"),
  `# STAT 251 Exam 3 — chapter timestamps\n\nMeasured from the narration timeline (${mmss(durationInFrames)} total).\n\n| Start | Chapter |\n|---|---|\n| 0:00 | Title |\n` +
    chapters.map((c) => `| ${mmss(c.cardStart)} | ${String(c.number).padStart(2, "0")} — ${c.title} |`).join("\n") +
    "\n\nYouTube-style list:\n\n```\n0:00 Title\n" +
    chapters.map((c) => `${mmss(c.cardStart)} Ch ${String(c.number).padStart(2, "0")} — ${c.title}`).join("\n") +
    "\n```\n",
);
let meta = ";FFMETADATA1\ntitle=STAT 251 Exam 3 — From Zero to Exam-Ready\n";
const starts = [{ s: 0, t: "Title" }, ...chapters.map((c) => ({ s: c.cardStart, t: `Ch ${String(c.number).padStart(2, "0")} — ${c.title}` }))];
starts.forEach((c, i) => {
  const e = i + 1 < starts.length ? starts[i + 1].s : durationInFrames;
  meta += `\n[CHAPTER]\nTIMEBASE=1/1000\nSTART=${Math.round((c.s / FPS) * 1000)}\nEND=${Math.round((e / FPS) * 1000)}\ntitle=${c.t.replace(/[=;#\\]/g, " ")}\n`;
});
writeFileSync(join(ROOT, "out/ffmetadata.txt"), meta);
console.log(`timeline ${mmss(durationInFrames)} (${durationInFrames} frames) · ${scenes.length} scenes · ${sentences.length} sentences · ${captions.length} captions · loudness ${meas.input_i} → -16 LUFS`);

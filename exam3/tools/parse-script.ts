/**
 * Parses the LOCKED Exam 3 script into manifest.json.
 *  - Spoken text = ONLY the paragraphs of each **NARRATION** block (up to **ON-SCREEN EQUATIONS (not spoken)**).
 *  - Each bullet under **ON-SCREEN EQUATIONS (not spoken)** = one on-screen math-overlay group (never spoken).
 *  - **VISUAL DIRECTION (not spoken)** bullets are kept as silent production metadata.
 *  - The preface (before CHAPTER 01) and the final "Silent production and validation notes" are not narrated.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { mdToDisplay, splitCaptionChunks, splitSentences } from "./text-utils.ts";
import { toSpoken } from "./spoken.ts";

export const ROOT = join(import.meta.dirname, "..");
export const SCRIPT_PATH = join(ROOT, "script", "STAT251_Exam3_Video_Narration_Script.md");

export interface Sentence {
  id: string;
  display: string;
  spoken: string;
  captionChunks: string[];
}
export interface Paragraph {
  id: string; // c02p3
  chapter: number;
  index: number; // 1-based within chapter
  sourceLine: number;
  markdown: string; // exact source line
  narration: string; // display text (markdown emphasis removed, words unchanged)
  sentences: Sentence[];
}
export interface MathGroup {
  id: string; // c02m3
  chapter: number;
  index: number;
  sourceLine: number;
  raw: string; // exact bullet text (without "- ")
}
export interface Chapter {
  number: number;
  title: string;
  heading: string;
  sourceLine: number;
  paragraphs: Paragraph[];
  math: MathGroup[];
  visualDirection: string[];
}
export interface Manifest {
  title: string;
  sourceFile: string;
  sourceSha256: string;
  chapters: Chapter[];
  paragraphCount: number;
  sentenceCount: number;
  mathGroupCount: number;
  wordCount: number;
  silentLines: number[];
}

export function parseScript(src: string): Manifest {
  const lines = src.split(/\r?\n/);
  const chapters: Chapter[] = [];
  const silent: number[] = [];
  let cur: Chapter | null = null;
  let mode: "none" | "narration" | "math" | "visual" | "silent" = "none";
  lines.forEach((raw, i) => {
    const n = i + 1;
    const line = raw.trim();
    const ch = line.match(/^# CHAPTER (\d+) — (.+)$/);
    if (ch) {
      cur = { number: Number(ch[1]), title: ch[2].trim(), heading: line.slice(2), sourceLine: n, paragraphs: [], math: [], visualDirection: [] };
      chapters.push(cur);
      mode = "none";
      return;
    }
    if (line.startsWith("## Silent production")) {
      mode = "silent";
      cur = null;
    }
    if (!cur || mode === "silent") {
      if (line) silent.push(n);
      return;
    }
    const c: Chapter = cur;
    if (line === "**NARRATION**") return void (mode = "narration");
    if (line === "**ON-SCREEN EQUATIONS (not spoken)**") return void (mode = "math");
    if (line === "**VISUAL DIRECTION (not spoken)**") return void (mode = "visual");
    if (!line || line === "---") return;
    if (mode === "narration") {
      const idx = c.paragraphs.length + 1;
      const id = `c${String(c.number).padStart(2, "0")}p${idx}`;
      const narration = mdToDisplay(line);
      c.paragraphs.push({
        id,
        chapter: c.number,
        index: idx,
        sourceLine: n,
        markdown: line,
        narration,
        sentences: splitSentences(narration).map((s, k) => ({ id: `${id}s${k + 1}`, display: s, spoken: toSpoken(s), captionChunks: splitCaptionChunks(s) })),
      });
    } else if (mode === "math") {
      if (!line.startsWith("- ")) throw new Error(`math line ${n} is not a bullet`);
      const idx = c.math.length + 1;
      c.math.push({ id: `c${String(c.number).padStart(2, "0")}m${idx}`, chapter: c.number, index: idx, sourceLine: n, raw: line.slice(2) });
    } else if (mode === "visual") {
      c.visualDirection.push(line.replace(/^- /, ""));
    } else {
      throw new Error(`Unexpected content at line ${n}: ${line.slice(0, 60)}`);
    }
  });
  const paras = chapters.flatMap((c) => c.paragraphs);
  return {
    title: lines[0].replace(/^# /, ""),
    sourceFile: "script/STAT251_Exam3_Video_Narration_Script.md",
    sourceSha256: createHash("sha256").update(src).digest("hex"),
    chapters,
    paragraphCount: paras.length,
    sentenceCount: paras.reduce((a, p) => a + p.sentences.length, 0),
    mathGroupCount: chapters.reduce((a, c) => a + c.math.length, 0),
    wordCount: paras.reduce((a, p) => a + p.narration.split(/\s+/).length, 0),
    silentLines: silent,
  };
}

if (process.argv[1]?.endsWith("parse-script.ts")) {
  const m = parseScript(readFileSync(SCRIPT_PATH, "utf8"));
  writeFileSync(join(ROOT, "manifest.json"), JSON.stringify(m, null, 2));
  console.log(`manifest.json: ${m.chapters.length} chapters, ${m.paragraphCount} paragraphs, ${m.sentenceCount} sentences, ${m.mathGroupCount} math groups, ${m.wordCount} words`);
}

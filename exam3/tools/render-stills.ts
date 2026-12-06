/**
 * Inspection stills.  npm run stills -- --all            (one still per scene, late in the scene)
 *                     npm run stills -- c05-predict ...  (one still per beat of these scenes)
 *                     npm run stills -- --frames 120,5000
 */
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Timeline } from "../src/types.ts";
import { browserExecutable, COMPOSITION, makeBundle, ROOT } from "./remotion-common.ts";

const tl: Timeline = JSON.parse(readFileSync(join(ROOT, "src/data/timeline.json"), "utf8"));
const args = process.argv.slice(2);
const frames: { name: string; frame: number }[] = [];
if (args[0] === "--frames") args[1].split(",").forEach((x) => frames.push({ name: `frame-${x}`, frame: Number(x) }));
else if (args[0] === "--all") {
  for (const sc of tl.scenes) {
    const last = sc.beatStarts[sc.beatStarts.length - 1];
    frames.push({ name: sc.id, frame: sc.start + last + Math.round((sc.end - sc.start - last) * 0.7) });
  }
  frames.push({ name: "title", frame: 100 }, { name: "card", frame: tl.chapters[4].cardStart + 30 });
} else
  for (const id of args) {
    const sc = tl.scenes.find((s) => s.id === id)!;
    sc.beatStarts.forEach((b, k) => {
      const next = sc.beatStarts[k + 1] ?? sc.end - sc.start;
      frames.push({ name: `${id}-b${k}`, frame: sc.start + b + Math.round((next - b) * 0.75) });
    });
  }
const outDir = join(ROOT, "out/stills");
mkdirSync(outDir, { recursive: true });
const serveUrl = await makeBundle();
const composition = await selectComposition({ serveUrl, id: COMPOSITION, browserExecutable });
for (const fr of frames) {
  await renderStill({ serveUrl, composition, frame: fr.frame, output: join(outDir, `${fr.name}.png`), browserExecutable, scale: 0.5 });
}
console.log(`rendered ${frames.length} stills to ${outDir}`);

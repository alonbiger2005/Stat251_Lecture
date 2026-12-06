/** Every math overlay and every inline $…$ / tex string in the storyboard must typeset with KaTeX. */
import assert from "node:assert/strict";
import katex from "katex";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { splitMathGroup } from "../src/math/MathGroup.tsx";
import { STORYBOARD } from "../src/storyboard.ts";

const ROOT = join(import.meta.dirname, "..");
const manifest = JSON.parse(readFileSync(join(ROOT, "manifest.json"), "utf8"));
const R = (t: string) => katex.renderToString(`\\displaystyle ${t}`, { throwOnError: true, strict: "ignore" });

test("all 75 ON-SCREEN EQUATIONS groups typeset", () => {
  let n = 0;
  for (const c of manifest.chapters)
    for (const m of c.math) {
      for (const p of splitMathGroup(m.raw)) if (p.kind === "tex") assert.doesNotThrow(() => R(p.value), `${m.id}: ${p.value}`);
      n++;
    }
  assert.equal(n, 75);
});
test("storyboard math typesets", () => {
  const out: string[] = [];
  const walk = (v: unknown, key = ""): void => {
    if (typeof v === "string") {
      if (key === "tex") out.push(v);
      else for (const m of v.matchAll(/\$([^$]+)\$/g)) out.push(m[1]);
    } else if (Array.isArray(v)) v.forEach((x) => walk(x));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, k);
  };
  walk(STORYBOARD);
  assert.ok(out.length > 40);
  for (const t of out) assert.doesNotThrow(() => R(t), t);
});

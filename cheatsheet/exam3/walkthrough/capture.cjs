// Screenshots both sides of the Exam 3 cheat sheet at high resolution and records the
// on-page rectangle (CSS px, relative to that side's top-left) of every region the walkthrough
// zooms into. Run cheatsheet/exam3/build.cjs first so build.html is current.
// Usage: node cheatsheet/exam3/walkthrough/capture.cjs
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const DIR = __dirname;
const DSF = 5;
const shots = JSON.parse(fs.readFileSync(path.join(DIR, "shots.json"), "utf8"));

(async () => {
  fs.mkdirSync(path.join(DIR, "assets"), { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: DSF });
  await page.goto("file://" + path.join(DIR, "..", "build.html"));
  await page.evaluate(() => document.fonts.ready);
  const pages = await page.evaluate(() => [...document.querySelectorAll(".page")].map((p) => { const r = p.getBoundingClientRect(); return { top: r.top + scrollY, left: r.left, w: r.width, h: r.height }; }));
  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    await page.screenshot({ path: path.join(DIR, "assets", `side${i + 1}.png`), clip: { x: p.left, y: p.top, width: p.w, height: p.h }, fullPage: true });
  }
  const rects = {};
  for (const s of shots) {
    rects[s.id] = await page.evaluate(({ t, pi }) => {
      const pg = document.querySelectorAll(".page")[pi];
      const P = pg.getBoundingClientRect();
      let els = [];
      if (t.whole) return [{ x: 0, y: 0, w: P.width, h: P.height }];
      if (t.sel) els = [...pg.querySelectorAll(t.sel)];
      if (t.sec) els = [...pg.querySelectorAll("section")].filter((sec) => sec.querySelector("h2 .n")?.textContent.trim() === String(t.sec));
      if (!els.length) throw new Error("no element for " + JSON.stringify(t));
      const out = [];
      for (const el of els) for (const r of el.getClientRects()) if (r.width > 2 && r.height > 2) out.push({ x: r.left - P.left, y: r.top - P.top, w: r.width, h: r.height });
      return out;
    }, { t: s.target, pi: s.page - 1 });
  }
  fs.writeFileSync(path.join(DIR, "assets", "rects.json"), JSON.stringify({ dsf: DSF, page: { w: pages[0].w, h: pages[0].h }, rects }, null, 1));
  await browser.close();
  console.log(`captured ${pages.length} sides at ${DSF}x and ${shots.length} regions`);
})();

// Builds cheatsheet/exam3/STAT251_Exam3_Cheat_Sheet.pdf from sheet.html.
// KaTeX is pre-rendered; Playwright finds the LARGEST base font size at which both sides fit
// (no column overflow), shrinks any equation wider than its column, reports the free space left
// at the bottom of each side's last column, then prints a two-page Letter PDF.
// Usage: node cheatsheet/exam3/build.cjs   (needs exam3/node_modules installed: cd exam3 && npm install)
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const NM = path.join(ROOT, "exam3", "node_modules");
const katex = require(path.join(NM, "katex"));
const { chromium } = require("playwright");

const render = (tex, display) => katex.renderToString(tex, { displayMode: display, throwOnError: true, strict: "ignore" });
function build(fsPt) {
  let html = fs.readFileSync(path.join(__dirname, "sheet.html"), "utf8");
  html = html
    .replace("{{KATEX_CSS}}", "file://" + path.join(NM, "katex/dist/katex.min.css"))
    .replaceAll("{{INTER}}", "file://" + path.join(NM, "@fontsource/inter/files"))
    .replace("{{FS}}", String(fsPt));
  html = html.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => render(t, true));
  html = html.replace(/\$([^$]+?)\$/g, (_, t) => render(t, false));
  const out = path.join(__dirname, "build.html");
  fs.writeFileSync(out, html);
  return out;
}

async function layout(page) {
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(() => {
    for (const el of document.querySelectorAll(".eq")) {
      let size = 100;
      while (el.scrollWidth > el.clientWidth + 0.5 && size > 55) {
        size -= 3;
        el.style.fontSize = size + "%";
      }
    }
    return [...document.querySelectorAll(".cols")].map((c) => {
      const r = c.getBoundingClientRect();
      let maxRight = 0, lastBottom = 0, lastLeft = 0;
      for (const k of c.querySelectorAll("section"))
        for (const x of k.getClientRects()) {
          maxRight = Math.max(maxRight, x.right);
          if (x.left > lastLeft + 1 || (Math.abs(x.left - lastLeft) <= 1 && x.bottom > lastBottom)) { lastLeft = x.left; lastBottom = x.bottom; }
        }
      return { overflow: maxRight > r.right + 2, freeInLastColPx: Math.round(r.bottom - lastBottom) };
    });
  });
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 816, height: 1056 } });
  let chosen = null, rep = null;
  const start = Number(process.env.START_PT || 8.0);
  for (let pt = start; pt >= Number(process.env.MIN_PT || 5.8); pt = Math.round((pt - 0.1) * 10) / 10) {
    await page.goto("file://" + build(pt));
    rep = await layout(page);
    if (rep.every((r) => !r.overflow)) { chosen = pt; break; }
  }
  if (!chosen) throw new Error("content does not fit even at 5.8pt");
  const pdf = path.join(__dirname, "STAT251_Exam3_Cheat_Sheet.pdf");
  await page.pdf({ path: pdf, format: "Letter", printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 }, preferCSSPageSize: true });
  await browser.close();
  console.log(`base font ${chosen}pt → wrote ${pdf}`);
  rep.forEach((r, i) => console.log(`side ${i + 1}: free space at bottom of last column ≈ ${r.freeInLastColPx}px (${(r.freeInLastColPx / 96).toFixed(2)} in)`));
})();

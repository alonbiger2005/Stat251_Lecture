/**
 * STORYBOARD — every narrated paragraph (chapter + paragraph index) belongs to exactly one scene.
 * Visual "beats" fire at specific sentences ("p3.2" = paragraph 3, sentence 2 of that chapter),
 * so the picture changes every few seconds in step with the narration.
 * `math` places each ON-SCREEN EQUATIONS group (c02m3 = chapter 2, bullet 3) at a sentence.
 * Hypothetical/illustrative data are generated deterministically and always labeled as such.
 */
import type { Tag } from "./theme";
import { C } from "./theme";
import type { PanelProps } from "./scenes/PanelScene";
import { gaussian, regIncBeta, rng, tCdf } from "./lib/stats";

export interface SceneDef {
  id: string;
  chapter: number;
  paras: [number, number];
  tag: Tag;
  beats: string[];
  math: [string, string][];
  holds?: string[]; // add an instructional hold after these sentences
  description: string;
  props: PanelProps;
}

/* ---------- hypothetical data helpers (deterministic) ---------- */
const soccerPts = (() => {
  const r = rng(11);
  const xs = [1, 2, 2.5, 3, 4, 4.5, 6, 6.5, 7, 9, 10, 11];
  const pts: [number, number][] = xs.map((x) => [x, +(0.5 - 0.02 * x + gaussian(r) * 0.012).toFixed(3)]);
  pts.push([5, 0.42], [8, 0.32]); // the residual examples in the narration (above / below the line)
  return pts;
})();
const POS = soccerPts.length - 2;
const NEG = soccerPts.length - 1;
const ALL = soccerPts.map((_, i) => i);
const meanY = +(soccerPts.reduce((a, p) => a + p[1], 0) / soccerPts.length).toFixed(4);
const corrPts = (sign: number, seed: number): [number, number][] => {
  const r = rng(seed);
  return Array.from({ length: 16 }, (_, i) => {
    const x = 1 + i * 0.6;
    return [x, +(5 + sign * 0.8 * x + gaussian(r) * 0.9).toFixed(2)];
  });
};
const bigWeak = (() => {
  const r = rng(5);
  return Array.from({ length: 120 }, () => {
    const x = r() * 10;
    return [+x.toFixed(2), +(50 + 0.6 * x + gaussian(r) * 7).toFixed(2)] as [number, number];
  });
})();
const smallStrong = (() => {
  const r = rng(9);
  return Array.from({ length: 7 }, (_, i) => {
    const x = 1 + i * 1.4;
    return [x, +(48 + 2.2 * x + gaussian(r) * 4).toFixed(2)] as [number, number];
  });
})();
const p2 = (t: number, df: number) => 2 * (1 - tCdf(Math.abs(t), df));
const Fp = (F: number, d1: number, d2: number) => regIncBeta(d2 / (d2 + d1 * F), d2 / 2, d1 / 2);
const fmtP = (p: number) => (p < 2e-16 ? "< 2e-16" : p < 0.001 ? p.toExponential(2) : p.toFixed(4));

/* control-chart teaching sequences (center .40, sigma .02) — verified by tests */
export const SPC = {
  center: 0.4,
  sigma: 0.02,
  stable: [0.404, 0.392, 0.411, 0.398, 0.386, 0.407, 0.415, 0.401, 0.389, 0.396, 0.412, 0.403, 0.391, 0.408, 0.397, 0.385, 0.405, 0.414, 0.394, 0.402],
  rule1: [0.401, 0.393, 0.41, 0.396, 0.388, 0.405, 0.47, 0.399, 0.392, 0.407, 0.396, 0.403],
  rule2: [0.398, 0.405, 0.39, 0.401, 0.394, 0.445, 0.415, 0.451, 0.402, 0.396, 0.404, 0.393],
  rule2no: [0.398, 0.405, 0.39, 0.401, 0.394, 0.445, 0.405, 0.355, 0.402, 0.396, 0.404, 0.393],
  rule3: [0.396, 0.404, 0.389, 0.402, 0.425, 0.429, 0.416, 0.431, 0.427, 0.401, 0.392, 0.405],
  rule4: [0.392, 0.385, 0.397, 0.405, 0.41, 0.402, 0.415, 0.408, 0.403, 0.412, 0.406, 0.391],
  rule4below: [0.408, 0.415, 0.403, 0.395, 0.39, 0.398, 0.385, 0.392, 0.397, 0.388, 0.394, 0.409],
  mr: [0.41, 0.39, 0.42, 0.4, 0.43, 0.41],
};

const slopeRow = (est: number, se: number, df: number, name: string) => {
  const t = est / se;
  return `${name.padEnd(12)}${est.toFixed(5).padStart(9)}${se.toFixed(5).padStart(11)}${t.toFixed(2).padStart(8)}  ${fmtP(p2(t, df)).padStart(9)}`;
};
const R_SIMPLE = [
  { text: "lm(formula = reaction ~ hours, data = keepers)   # hypothetical" },
  { text: "Coefficients:" },
  { text: "            Estimate Std. Error t value  Pr(>|t|)", id: "head" },
  { text: slopeRow(0.5, 0.012, 28, "(Intercept)"), id: "int" },
  { text: slopeRow(-0.02, 0.0019, 28, "hours"), id: "slope" },
  { text: "" },
  { text: "Residual standard error: 0.0154 on 28 degrees of freedom", id: "rse" },
  { text: "Multiple R-squared: 0.7983,  Adjusted R-squared: 0.7911", id: "r2" },
  { text: `F-statistic: 110.8 on 1 and 28 DF,  p-value: ${fmtP(Fp(110.8, 1, 28))}`, id: "f" },
];
const R_MULTI = [
  { text: "lm(formula = sprint ~ training + sleep)   # hypothetical" },
  { text: "            Estimate Std. Error t value  Pr(>|t|)", id: "head" },
  { text: slopeRow(5.12, 0.29, 37, "(Intercept)"), id: "int" },
  { text: slopeRow(-0.082, 0.02, 37, "training"), id: "train" },
  { text: slopeRow(-0.033, 0.025, 37, "sleep"), id: "sleep" },
  { text: "" },
  { text: "Multiple R-squared: 0.3900,  Adjusted R-squared: 0.3570", id: "r2" },
  { text: `F-statistic: 11.83 on 2 and 37 DF,  p-value: ${fmtP(Fp(11.83, 2, 37))}`, id: "f" },
];
const twoWay = (name: string, df: number, ss: number, F: number | null, d2 = 54) =>
  `${name.padEnd(18)}${String(df).padStart(3)}${ss.toFixed(4).padStart(8)}${(ss / df).toFixed(5).padStart(9)}${F === null ? "" : F.toFixed(2).padStart(7) + "  " + fmtP(Fp(F, df, d2)).padStart(7)}`;

const T = (tex: string, at: number, note?: string, color?: string) => ({ tex, at, note, color });

export const STORYBOARD: SceneDef[] = [
  /* ============================ CHAPTER 01 ============================ */
  {
    id: "c01-intro", chapter: 1, paras: [1, 1], tag: "soccer", description: "Four-panel goalkeeper introduction: number, yes/no, group means, time series.",
    beats: ["p1.1", "p1.4", "p1.5", "p1.6", "p1.7"], math: [],
    props: { titles: ["A goalkeeper's training data", "Predict a number: reaction time", "Predict yes / no: save the penalty?", "Compare methods · monitor over time", "Four situations = the whole exam"], blocks: [{ kind: "illustration", cfg: [{ name: "fourPanel", hi: -1 }, { hi: 0 }, { hi: 1 }, { hi: 23 }, { hi: 9 }] }] },
  },
  {
    id: "c01-map", chapter: 1, paras: [2, 2], tag: "concept", description: "Decision map: numerical → linear; binary → logistic; groups → ANOVA; time → control chart.",
    beats: ["p2.1", "p2.2", "p2.3", "p2.4", "p2.5"], math: [["c01m1", "p2.1"], ["c01m2", "p2.2"], ["c01m3", "p2.3"], ["c01m4", "p2.4"]],
    props: { titles: ["The map for the whole video"], blocks: [{ kind: "illustration", cfg: [{ name: "decisionMap", shown: 1, hi: 0 }, { shown: 2, hi: 1 }, { shown: 3, hi: 2 }, { shown: 4, hi: 3 }, { hi: 9 }] }] },
  },
  {
    id: "c01-priorities", chapter: 1, paras: [3, 3], tag: "exam", description: "Study-guide priorities, including: no one-way ANOVA calculations on the final.",
    beats: ["p3.1", "p3.2", "p3.3", "p3.4"], math: [],
    props: {
      titles: ["What the professor's study guide emphasizes"],
      blocks: [{ kind: "cards", cfg: [{ cols: 2, minH: 96, items: [
        { title: "Explain & interpret — not just arithmetic", at: 0, hi: [0], color: C.accent },
        { title: "Read R output", at: 1, hi: [1] },
        { title: "Build an equation from fitted coefficients", at: 1, hi: [1] },
        { title: "Interpret slopes and p-values", at: 1, hi: [1] },
        { title: "Interactions · four Western Electric rules", at: 1, hi: [1] },
        { title: "NO one-way ANOVA calculations on the final", body: "the worked example is for understanding only", at: 2, hi: [2, 3], color: C.danger },
        { title: "Exam priority: interpret the supplied R output", at: 3, hi: [3], color: C.exam },
      ] }] }],
    },
  },
  {
    id: "c01-labels", chapter: 1, paras: [4, 4], tag: "concept", description: "Labeling convention: soccer analogies vs professor / course-material examples.",
    beats: ["p4.1", "p4.2", "p4.3"], math: [],
    props: {
      titles: ["How examples are labeled in this video"],
      blocks: [{ kind: "cards", cfg: [{ cols: 1, minH: 110, items: [
        { title: "ILLUSTRATION / HYPOTHETICAL DATA — soccer analogies", body: "made up to build intuition; never real measurements", at: 0, hi: [0], color: C.soccer },
        { title: "PROFESSOR / LECTURE EXAMPLES", body: "mother & father ages · GPA · concrete strength", at: 1, hi: [1], color: C.professor },
        { title: "COURSE R REVIEW EXAMPLES (Final Review.Rmd)", body: "Airbnb prices · salary · logistic classification counts", at: 1, hi: [1], color: C.review },
        { title: "First question: what exactly are we trying to predict?", at: 2, hi: [2], color: C.accent },
      ] }] }],
    },
  },

  /* ============================ CHAPTER 02 ============================ */
  {
    id: "c02-roles", chapter: 2, paras: [1, 2], tag: "soccer", description: "Response vs predictor; simple vs multiple regression.",
    beats: ["p1.1", "p1.2", "p1.3", "p2.1", "p2.2", "p2.4"], math: [],
    props: {
      titles: ["Response and predictor", undefined, undefined, "Simple vs multiple: count the predictors"],
      blocks: [
        { kind: "cards", flex: 1.6, cfg: [{ cols: 1, minH: 86, items: [
          { title: "Coach: predict reaction time from reflex-training hours", at: 0, hi: [0], color: C.soccer },
          { title: "Response $y$ = reaction time", body: "the outcome we want to understand", at: 1, hi: [1], color: C.accent },
          { title: "Predictor $x$ = training hours", body: "explanatory variable that carries information", at: 2, hi: [2], color: C.professor },
          { title: "Simple regression: 1 predictor", at: 3, hi: [3] },
          { title: "Multiple regression: 2 or more predictors", at: 4, hi: [4] },
          { title: "Numerical vs categorical = what kind of $y$", at: 5, hi: [5], color: C.exam },
        ] }] },
        { kind: "illustration", flex: 1, cfg: [{ name: "keeper" }] },
      ],
    },
  },
  {
    id: "c02-line", chapter: 2, paras: [3, 4], tag: "soccer", description: "Hypothetical scatter of training hours vs reaction time; fitted line, intercept, slope.",
    beats: ["p3.1", "p3.3", "p3.4", "p3.5", "p3.7", "p3.8", "p4.2", "p4.3", "p4.5", "p4.7"], math: [["c02m1", "p3.5"], ["c02m2", "p4.2"]],
    props: {
      titles: ["Each dot = one goalkeeper (hypothetical)", "Dots tend downward", "Summarize with a straight line", "$\\hat y = b_0 + b_1x$ — the hat means predicted", "$b_0$: intercept (crosses the vertical axis)", "$b_1$: slope", "Made-up model: $\\hat y = 0.50 - 0.02x$", "+1 hour → 0.02 s faster", "Intercept 0.50 s = prediction at 0 hours", "Interpret with context and units"],
      blocks: [{ kind: "linear", cfg: [
        { points: soccerPts.slice(0, POS), xd: [0, 12], yd: [0.2, 0.55], xt: [0, 2, 4, 6, 8, 10, 12], yt: [0.25, 0.3, 0.35, 0.4, 0.45, 0.5], xl: "weekly training hours (x)", yl: "reaction time, s (y)", fmtY: undefined, color: C.soccer, caption: "Illustration / hypothetical data" },
        undefined,
        { b0: 0.5, b1: -0.02, lineT: 0 },
        { lineT: 1 },
        { interceptMark: true },
        { interceptMark: false, slopeMark: { x: 6, label: "b₁ = −0.02 per +1 h" } },
        undefined,
        undefined,
        { interceptMark: true },
        undefined,
      ] }],
    },
  },
  {
    id: "c02-parents", chapter: 2, paras: [5, 6], tag: "professor", description: "Professor's fitted line father age = 7.3669 + 0.8837 mother age; predictions at 50 and 40; individual vs mean prediction.",
    beats: ["p5.1", "p5.2", "p5.3", "p5.4", "p5.5", "p5.6", "p6.1", "p6.2", "p6.3"], math: [["c02m3", "p5.2"], ["c02m4", "p5.3"], ["c02m5", "p5.4"]], holds: ["p5.3", "p5.4"],
    props: {
      titles: ["Professor's lecture example", "$\\widehat{\\text{father}} = 7.3669 + 0.8837\\,(\\text{mother})$", "Mother 50 → predicted father ≈ 51.55", "Mother 40 → fitted mean ≈ 42.71", "+1 year (mother) ↔ +0.884 years (predicted father)", "Association — not causation", "One father vs the mean of all such fathers", "Same fitted value, different uncertainty", "Prediction interval vs confidence interval"],
      blocks: [{ kind: "linear", cfg: [
        { points: [], xd: [30, 60], yd: [30, 62], xt: [30, 35, 40, 45, 50, 55, 60], yt: [30, 40, 50, 60], xl: "mother's age", yl: "father's age", b0: 7.3669, b1: 0.8837, lineT: 0, color: C.professor, caption: "Fitted line from the lecture (data points not reproduced)", captionColor: C.professor },
        { lineT: 1 },
        { pred: { x: 50, label: "51.5519" } },
        { pred: { x: 40, label: "42.7149" } },
        { slopeMark: { x: 44, label: "+0.8837 per +1 yr" } },
        { slopeMark: undefined },
        { band: { x: 40, mean: 1.3, indiv: 5, t: 1 }, caption: "Interval widths here are illustrative only (no interval arithmetic required)" },
      ] }],
    },
  },

  /* ============================ CHAPTER 03 ============================ */
  {
    id: "c03-residual", chapter: 3, paras: [1, 1], tag: "soccer", description: "Residual = actual − predicted; positive above the line, negative below.",
    beats: ["p1.1", "p1.2", "p1.4", "p1.5", "p1.6", "p1.7"], math: [["c03m1", "p1.3"]],
    props: {
      titles: ["Predictions are almost never perfect", "Residual = actual − predicted", "0.42 − 0.40 = +0.02 s", "Positive → point ABOVE the line", "Negative → point BELOW the line", "Never reverse the subtraction"],
      blocks: [{ kind: "linear", cfg: [
        { points: soccerPts, xd: [0, 12], yd: [0.2, 0.55], xt: [0, 2, 4, 6, 8, 10, 12], yt: [0.25, 0.3, 0.35, 0.4, 0.45, 0.5], xl: "weekly training hours", yl: "reaction time, s", b0: 0.5, b1: -0.02, color: C.soccer, caption: "Illustration / hypothetical data" },
        { residuals: [POS] },
        undefined,
        undefined,
        { residuals: [POS, NEG] },
      ] }],
    },
  },
  {
    id: "c03-sse", chapter: 3, paras: [2, 2], tag: "soccer", description: "Residuals cancel when added; squaring gives SSE; least squares minimizes SSE.",
    beats: ["p2.1", "p2.4", "p2.5", "p2.6", "p2.7", "p2.8"], math: [["c03m2", "p2.6"]],
    props: {
      titles: ["Why this particular line?", "Adding residuals: + and − cancel", "Square each residual (always positive)", "Add the squares: SSE", "Least squares: the line with the smallest SSE", "Big misses count heavily"],
      blocks: [{ kind: "linear", cfg: [
        { points: soccerPts, xd: [0, 12], yd: [0.2, 0.55], xt: [0, 2, 4, 6, 8, 10, 12], yt: [0.25, 0.3, 0.35, 0.4, 0.45, 0.5], xl: "weekly training hours", yl: "reaction time, s", b0: 0.5, b1: -0.02, color: C.soccer, caption: "Illustration / hypothetical data" },
        { residuals: ALL },
        { squares: true },
      ] }],
    },
  },
  {
    id: "c03-naive", chapter: 3, paras: [3, 4], tag: "soccer", description: "Naïve mean-only model morphs into the fitted line; R² = 1 − SSE/SST as an explained-share bar.",
    beats: ["p3.1", "p3.2", "p3.5", "p4.1", "p4.2", "p4.3", "p4.5"], math: [["c03m3", "p3.5"], ["c03m4", "p4.2"]],
    props: {
      titles: ["Ignore training hours entirely?", "Naïve model: predict the mean for everyone", "Variation left by the line vs around the mean", "R-squared", "$R^2 = 1 - \\mathrm{SSE}/\\mathrm{SST}$", "$R^2 = 0.68$ (example): 68% of variation accounted for", "Not “68% of predictions correct” · not causation"],
      blocks: [
        { kind: "linear", flex: 1.5, cfg: [
          { points: soccerPts, xd: [0, 12], yd: [0.2, 0.55], xt: [0, 4, 8, 12], yt: [0.3, 0.4, 0.5], xl: "hours", yl: "reaction, s", meanY, b0: 0.5, b1: -0.02, morph: 0, residuals: ALL, squares: true, color: C.soccer, caption: "Illustration / hypothetical data" },
          undefined,
          { morph: 1 },
        ] },
        { kind: "share", flex: 1, at: 5, cfg: [{ bars: [{ title: "Example: $R^2 = 0.68$", share: 0.68, left: "accounted for 68%", right: "32% not", color: C.accent }] }] },
      ],
    },
  },
  {
    id: "c03-r", chapter: 3, paras: [5, 5], tag: "concept", description: "R² = r² in simple regression; r has a sign, R² does not.",
    beats: ["p5.1", "p5.2", "p5.3", "p5.4"], math: [["c03m5", "p5.1"]],
    props: {
      titles: ["Simple regression with intercept: $R^2 = r^2$", "$r$: direction and strength", "Squaring removes the sign", "Direction: read the slope or $r$"],
      blocks: [
        { kind: "linear", cfg: [{ points: corrPts(1, 3), xd: [0, 11], yd: [0, 16], xt: [0, 5, 10], yt: [0, 8, 16], b0: 5, b1: 0.8, color: C.accent, caption: "positive slope: $r > 0$" }] },
        { kind: "linear", at: 1, cfg: [{ points: corrPts(-1, 4), xd: [0, 11], yd: [-6, 10], xt: [0, 5, 10], yt: [-5, 0, 5, 10], b0: 5, b1: -0.8, color: C.professor, caption: "negative slope: $r < 0$" }] },
      ],
    },
  },
  {
    id: "c03-prof", chapter: 3, paras: [6, 6], tag: "professor", description: "Professor's parent-age model: R² ≈ 0.6859, r ≈ +0.828.",
    beats: ["p6.1", "p6.2", "p6.3"], math: [["c03m6", "p6.1"]],
    props: {
      titles: ["Professor's parent-age model", "68.59% of the variation in fathers' ages accounted for", "31.41% not accounted for by this predictor — not “all random chance”"],
      blocks: [
        { kind: "share", flex: 0.35, cfg: [{ bars: [{ title: "$R^2 \\approx 0.6859$ · $r \\approx +0.828$", share: 0.6859, left: "68.59% accounted for", right: "31.41% not", color: C.professor, grow: 0 }] }, { bars: [{ title: "$R^2 \\approx 0.6859$ · $r \\approx +0.828$", share: 0.6859, left: "68.59% accounted for", right: "31.41% not", color: C.professor, grow: 1 }] }] },
        { kind: "linear", flex: 1, cfg: [{ points: [], xd: [30, 60], yd: [30, 62], xt: [30, 40, 50, 60], yt: [30, 40, 50, 60], xl: "mother's age", yl: "father's age", b0: 7.3669, b1: 0.8837, color: C.professor, caption: "positive slope ↔ positive r (same fitted line as Ch 02)", captionColor: C.professor }] },
      ],
      layout: "col",
    },
  },

  /* ============================ CHAPTER 04 ============================ */
  {
    id: "c04-coef", chapter: 4, paras: [1, 2], tag: "concept", description: "Original R-summary-style panel (hypothetical soccer model): Estimate, Std. Error, t value, Pr(>|t|), slope test.",
    beats: ["p1.2", "p1.3", "p1.4", "p1.5", "p1.6", "p2.1", "p2.2", "p2.4"], math: [["c04m2", "p1.5"], ["c04m1", "p2.1"]],
    props: {
      titles: ["Find the Coefficients section", "Estimate = fitted intercept and slope", "Std. Error = uncertainty of that estimate", "t value = estimate ÷ its standard error", "Pr(>|t|): two-sided p-value for “coefficient = 0”", "Slope test: $H_0: \\beta_1 = 0$ vs $H_a: \\beta_1 \\ne 0$", "Small p (vs α) → reject a zero slope", "Significant ≠ strong prediction ≠ causation"],
      layout: "col",
      blocks: [
        { kind: "r", flex: 1.3, cfg: [{ lines: R_SIMPLE, title: "R summary(lm) — hypothetical soccer model (illustration)", highlight: ["head"] }, { highlight: ["int", "slope"], notes: { slope: "Estimate" } }, { highlight: ["slope"], notes: { slope: "Std. Error 0.0019" } }, { notes: { slope: "t = −0.02 / 0.0019 ≈ −10.53" } }, { notes: { slope: "p = 3.04e-11" } }, { notes: { slope: "test of the slope" } }, { notes: { slope: "p ≪ 0.05 → reject β₁ = 0" } }, undefined] },
        { kind: "text", flex: 0.5, at: 7, cfg: [{ lines: ["✗ not “strong prediction”  ✗ not “big practical impact”  ✗ not causation"], color: C.danger, size: 28, bold: true }] },
      ],
    },
  },
  {
    id: "c04-model", chapter: 4, paras: [3, 4], tag: "concept", description: "Overall F-test, Multiple R-squared, Residual standard error vs coefficient Std. Error.",
    beats: ["p3.1", "p3.2", "p3.4", "p4.1", "p4.2", "p4.3", "p4.4", "p4.5", "p4.6"], math: [["c04m4", "p4.1"], ["c04m3", "p4.3"]],
    props: {
      titles: ["F-statistic: the whole model", "Overall p: better than the mean-only model?", "Several predictors: model can be significant while some predictors are not", "Multiple R-squared", "share of observed variation accounted for", "Residual standard error", "typical prediction miss, in y's units", "RSE ≠ a coefficient's Std. Error", "residual size vs coefficient uncertainty"],
      layout: "col",
      blocks: [
        { kind: "r", flex: 1.3, cfg: [{ lines: R_SIMPLE, title: "R summary(lm) — hypothetical soccer model (illustration)", highlight: ["f"], notes: { f: "overall test" } }, undefined, undefined, { highlight: ["r2"], notes: { r2: "R² = 0.7983" } }, undefined, { highlight: ["rse"], notes: { rse: "≈ 0.015 s typical miss" } }, undefined, { highlight: ["rse", "slope"], notes: { rse: "prediction residuals", slope: "uncertainty of b₁" } }] },
        { kind: "cards", flex: 0.6, at: 7, cfg: [{ cols: 2, minH: 80, items: [{ title: "Residual standard error", body: "size of prediction misses (units of y)", color: C.accent }, { title: "Std. Error (coefficient row)", body: "uncertainty about an estimated slope / intercept", color: C.professor }] }] },
      ],
    },
  },
  {
    id: "c04-pvsr2", chapter: 4, paras: [5, 5], tag: "soccer", description: "Huge-n weak relation (tiny p, low R²) vs small-n informative model with uncertain coefficients.",
    beats: ["p5.1", "p5.2", "p5.3", "p5.4"], math: [],
    props: {
      titles: ["Save % vs drills completed (hypothetical)", "Huge sample: tiny p-value, low R²", "Small sample: informative, but uncertain coefficients", "Read p-value AND R² together"],
      blocks: [
        { kind: "linear", at: 0, cfg: [{ points: bigWeak, xd: [0, 10], yd: [30, 80], xt: [0, 5, 10], yt: [30, 55, 80], xl: "drills", yl: "save %", b0: 50, b1: 0.6, color: C.soccer, caption: "n = 120: p tiny, R² low" }] },
        { kind: "linear", at: 2, cfg: [{ points: smallStrong, xd: [0, 10], yd: [30, 80], xt: [0, 5, 10], yt: [30, 55, 80], xl: "drills", yl: "save %", b0: 48, b1: 2.2, color: C.professor, caption: "n = 7: wide standard errors" }] },
      ],
    },
  },
  {
    id: "c04-diag", chapter: 4, paras: [6, 6], tag: "professor", description: "Diagnostics: random band, curve, funnel, Normal Q-Q; lecture check_regression p-values 0.475 / 0.0676 / 0.0181.",
    beats: ["p6.1", "p6.2", "p6.3", "p6.4", "p6.5", "p6.6", "p6.7"], math: [],
    props: {
      titles: ["Residual diagnostics (lecture)", "Linear · similar spread · Normal residuals", "Similar vertical spread = homoscedasticity", "Funnel = changing spread · curve = missing curvature", "Normal Q-Q plot", "Lecture check_regression() p-values", "A small diagnostic p is a warning — look, don't auto-discard"],
      layout: "col",
      blocks: [
        { kind: "illustration", flex: 1, cfg: [{ name: "diagnostics", hi: -1 }, { hi: 0 }, { hi: 0 }, { hi: 2 }, { hi: 3 }, { hi: -1 }] },
        { kind: "cards", flex: 0.8, at: 5, cfg: [{ cols: 3, minH: 90, items: [{ title: "linearity p ≈ 0.475", body: "no flag", color: C.ok }, { title: "equal spread p ≈ 0.0676", body: "borderline", color: C.professor }, { title: "Normality p ≈ 0.0181", body: "possible issue → inspect the Q-Q plot", color: C.danger }] }] },
      ],
    },
  },

  /* ============================ CHAPTER 05 ============================ */
  {
    id: "c05-machine", chapter: 5, paras: [1, 2], tag: "professor", description: "Study-guide GPA model as an equation machine; intercept and slope meaning.",
    beats: ["p1.1", "p1.2", "p1.3", "p2.1", "p2.2", "p2.4", "p2.5"], math: [["c05m1", "p1.2"]],
    props: {
      titles: ["High-priority: the study-guide GPA example", "Predicted college GPA from high-school GPA", "The formula is a machine: HSGPA in → prediction out", "What does the intercept mean?", "HSGPA = 0 → 1.53399 (math only)", "What does the slope mean?", "+1 HSGPA point → +0.46841 predicted CGPA"],
      blocks: [
        { kind: "equation", flex: 1, cfg: [{ size: 40, lines: [T("\\widehat{\\mathrm{CGPA}}=1.53399+0.46841(\\mathrm{HSGPA})", 1, undefined, C.professor), T("\\mathrm{HSGPA}=0\\Rightarrow\\hat y=1.53399", 4, "intercept"), T("+1\\;\\mathrm{HSGPA}\\Rightarrow+0.46841", 6, "slope")] }] },
        { kind: "linear", flex: 1, cfg: [{ points: [], xd: [0, 4.5], yd: [1, 4], xt: [0, 1, 2, 3, 4], yt: [1, 2, 3, 4], xl: "HSGPA", yl: "predicted CGPA", b0: 1.53399, b1: 0.46841, lineT: 0, color: C.professor }, { lineT: 1 }, undefined, undefined, { interceptMark: true }, undefined, { interceptMark: false, slopeMark: { x: 2, label: "+0.46841" } }] },
      ],
    },
  },
  {
    id: "c05-predict", chapter: 5, paras: [3, 3], tag: "professor", description: "HSGPA 4.0 → 3.40763; actual 3.50 → residual +0.09237 (above the line).",
    beats: ["p3.1", "p3.2", "p3.3", "p3.4", "p3.5", "p3.6", "p3.7", "p3.8", "p3.9"], math: [["c05m2", "p3.5"], ["c05m3", "p3.7"]], holds: ["p3.5", "p3.7"],
    props: {
      titles: ["Student with HSGPA 4.0", "Multiply the slope by 4", "0.46841 × 4 = 1.87364", "Add the intercept", "Prediction: 3.40763", "Actual college GPA: 3.50", "Residual = actual − predicted = +0.09237", "≈ 0.092 points ABOVE the prediction", "Asked: prediction, residual, or its sign"],
      blocks: [
        { kind: "equation", flex: 1.05, cfg: [{ size: 38, lines: [T("\\mathrm{HSGPA}=4.0", 0), T("0.46841\\times4=1.87364", 2), T("1.87364+1.53399=3.40763", 3), T("\\hat y=3.40763", 4, undefined, C.yellow), T("y=3.50\\;(\\text{actual})", 5), T("e=3.50-3.40763=+0.09237", 6, undefined, C.soccer)] }] },
        { kind: "linear", flex: 1, cfg: [{ points: [], xd: [2, 4.5], yd: [2.4, 3.8], xt: [2, 3, 4], yt: [2.5, 3, 3.5], xl: "HSGPA", yl: "CGPA", b0: 1.53399, b1: 0.46841, color: C.professor, fmtY: undefined }, undefined, undefined, undefined, { pred: { x: 4, label: "ŷ = 3.40763" } }, { pred: { x: 4, label: "ŷ = 3.40763", actual: 3.5, actualLabel: "y = 3.50" } }] },
      ],
    },
  },
  {
    id: "c05-r2", chapter: 5, paras: [4, 4], tag: "professor", description: "R² 0.1414; naïve mean 3.271 with SD 0.4476 vs fitted RMSE 0.4151.",
    beats: ["p4.1", "p4.2", "p4.3", "p4.4", "p4.5", "p4.6"], math: [["c05m4", "p4.1"], ["c05m5", "p4.4"]],
    props: {
      titles: ["Study guide: $R^2 = 0.1414$", "HSGPA explains about 14.14% of the variation", "Naïve model: always guess 3.271", "Naïve typical error ≈ 0.4476", "Fitted RMSE ≈ 0.4151", "Helps — but only a little (low R²)"],
      layout: "col",
      blocks: [
        { kind: "share", flex: 0.6, cfg: [{ bars: [{ title: "$R^2 = 0.1414$", share: 0.1414, left: "14.14%", right: "85.86% not accounted for", color: C.professor }] }] },
        { kind: "bars", flex: 1, at: 3, cfg: [{ max: 0.5, rows: [{ label: "Naïve (mean 3.271) — SD", value: 0.4476, color: C.muted, text: "0.4476" }], grow: 1 }, { rows: [{ label: "Naïve (mean 3.271) — SD", value: 0.4476, color: C.muted, text: "0.4476" }, { label: "Fitted regression — RMSE", value: 0.4151, color: C.professor, text: "0.4151" }] }] },
      ],
    },
  },
  {
    id: "c05-warning", chapter: 5, paras: [5, 5], tag: "professor", description: "Warning: a different lecture GPA fit (2.2996 + 0.2916 HSGPA) — do not mix.",
    beats: ["p5.1", "p5.2", "p5.3", "p5.4"], math: [["c05m6", "p5.1"]],
    props: {
      titles: ["Different slide, different fitted model", "Do not mix intercepts and slopes", "Fitted equations change with the data", "Use the output given in THAT question"],
      blocks: [{ kind: "cards", cfg: [{ cols: 2, minH: 170, items: [
        { title: "Exam 3 study guide", body: "$\\widehat{\\mathrm{CGPA}}=1.53399+0.46841\\,\\mathrm{HSGPA}$", hi: [0, 1, 2, 3], color: C.professor },
        { title: "Another lecture slide", body: "$\\widehat{\\mathrm{GPA}}=2.2996+0.2916\\,\\mathrm{HSGPA}$", hi: [0], color: C.danger },
        { title: "⚠ Different slide, different fitted model — never combine their coefficients", at: 1, hi: [1], color: C.danger },
      ] }] }],
    },
  },

  /* ============================ CHAPTER 06 ============================ */
  {
    id: "c06-sliders", chapter: 6, paras: [1, 2], tag: "soccer", description: "Multiple predictors; freezing two sliders while one changes illustrates 'holding constant'.",
    beats: ["p1.1", "p1.2", "p1.4", "p2.1", "p2.2", "p2.3", "p2.4"], math: [["c06m1", "p1.4"]],
    props: {
      titles: ["More than one predictor", "Reaction time ← training, sleep, age", "Still a sum: intercept + coefficient × predictor + …", "Interpret each coefficient HOLDING the others constant", "Sprint time ← training hours + sleep hours", "+1 training hour, SAME sleep", "Forget the comparison → incomplete interpretation"],
      blocks: [{ kind: "illustration", cfg: [{ name: "sliders", active: -1 }, undefined, undefined, { active: 0 }, undefined, { active: 0 }] }],
    },
  },
  {
    id: "c06-gpa", chapter: 6, paras: [3, 4], tag: "professor", description: "Lecture multiple GPA model; holding-constant interpretations; HSGPA 4 / ACT 28 → 3.4356.",
    beats: ["p3.1", "p3.2", "p3.3", "p3.4", "p4.1", "p4.2", "p4.3", "p4.4"], math: [["c06m2", "p3.2"], ["c06m3", "p4.3"]], holds: ["p4.3"],
    props: {
      titles: ["Professor's lecture: HSGPA and ACT", "Fitted multiple regression", "Holding ACT fixed: +1 HSGPA → +0.4155", "Holding HSGPA fixed: +1 ACT → +0.0236", "Predict one student", "HSGPA 4, ACT 28: plug in both", "= 3.4356", "Both predictors enter the prediction"],
      blocks: [{ kind: "equation", cfg: [{ size: 42, lines: [
        T("\\widehat{\\mathrm{GPA}}=1.1128+0.4155(\\mathrm{HSGPA})+0.0236(\\mathrm{ACT})", 0, undefined, C.professor),
        T("\\text{ACT fixed: }+1\\;\\mathrm{HSGPA}\\to+0.4155", 2),
        T("\\text{HSGPA fixed: }+1\\;\\mathrm{ACT}\\to+0.0236", 3),
        T("1.1128+0.4155(4)+0.0236(28)", 5),
        T("=1.1128+1.6620+0.6608", 5),
        T("=3.4356", 6, undefined, C.yellow),
      ] }] }],
    },
  },
  {
    id: "c06-ftest", chapter: 6, paras: [5, 5], tag: "soccer", description: "Overall F p-value small while one predictor's individual p is large (hypothetical R output).",
    beats: ["p5.1", "p5.2", "p5.3"], math: [],
    props: {
      titles: ["Whole model significant, one predictor not", "Individual test: adds info ON TOP of the others?", "Correlated predictors overlap → significance depends on what else is in the model"],
      layout: "col",
      blocks: [{ kind: "r", cfg: [{ lines: R_MULTI, title: "R summary(lm) — hypothetical soccer model (illustration)", highlight: ["f", "sleep"], notes: { f: "overall p small", sleep: "individual p = 0.195" } }, { highlight: ["sleep", "train"], notes: { sleep: "given training already in", train: "p small" } }] }],
    },
  },
  {
    id: "c06-adjr2", chapter: 6, paras: [6, 6], tag: "professor", description: "R² never drops when adding predictors; adjusted R² penalizes; lecture 24.38% vs 21.67%.",
    beats: ["p6.1", "p6.2", "p6.3", "p6.4", "p6.5"], math: [["c06m4", "p6.3"]],
    props: {
      titles: ["Raw R² never drops when you add a predictor", "Adjusted R² penalizes extra predictors", "Lecture: $R^2 \\approx 24.38\\%$ vs adjusted $\\approx 21.67\\%$", "Don't cheer every tiny R² increase", "Also check adjusted R², clarity, assumptions, the question"],
      blocks: [{ kind: "share", cfg: [
        { bars: [{ title: "raw $R^2$", share: 0.2438, left: "24.38%", right: "", color: C.accent, grow: 0 }] },
        undefined,
        { bars: [{ title: "raw $R^2$ (lecture)", share: 0.2438, left: "24.38%", right: "", color: C.accent, grow: 1 }, { title: "adjusted $R^2$ (lecture)", share: 0.2167, left: "21.67%", right: "", color: C.professor, grow: 1 }] },
      ] }],
    },
  },

  /* ============================ CHAPTER 07 ============================ */
  {
    id: "c07-dummy", chapter: 7, paras: [1, 2], tag: "concept", description: "Indicator (dummy) variables; k levels → k−1 indicators; reference category.",
    beats: ["p1.2", "p1.3", "p1.4", "p2.1", "p2.2", "p2.4"], math: [["c07m1", "p1.4"], ["c07m2", "p2.1"]],
    props: {
      titles: ["A categorical predictor: turf or grass", "Categories → indicator (dummy) variables", "0 = reference · 1 = category compared", "k levels → k − 1 indicators", "The missing level = reference category", "All indicators 0 → the reference"],
      layout: "col",
      blocks: [
        { kind: "dummy", flex: 1, cfg: [{ items: [{ name: "artificial turf", coef: 0, on: false, ref: true }, { name: "natural grass", coef: 0, on: false }] }, undefined, { items: [{ name: "artificial turf", coef: 0, on: false, ref: true }, { name: "natural grass", coef: 0, on: true }] }] },
        { kind: "text", flex: 0.8, at: 3, cfg: [{ lines: ["3 surfaces (turf, grass, hybrid) → 2 indicators", "default reference = alphabetically first level (unless re-leveled)"], size: 30, color: C.accent }] },
      ],
    },
  },
  {
    id: "c07-airbnb", chapter: 7, paras: [3, 4], tag: "review", description: "Course R-review Airbnb price model: Bronx entire home reference; toggle Manhattan +87.45.",
    beats: ["p3.1", "p3.2", "p3.3", "p3.4", "p3.5", "p4.1", "p4.2", "p4.3", "p4.4", "p4.5", "p4.6", "p4.7"], math: [["c07m3", "p3.2"], ["c07m6", "p3.5"], ["c07m4", "p4.3"], ["c07m5", "p4.6"]], holds: ["p4.6"],
    props: {
      titles: ["Course R review (historical fitted model — not live prices)", "Intercept 139.63", "Neighborhoods vs Bronx (reference)", "Room types vs entire home (reference)", "Reviews −0.3057 · availability +0.18 (others held)", "Bronx, entire home?", "All indicators = 0", "$\\widehat{\\text{price}} = 139.63 - 0.3057R + 0.18A$", "Same listing in Manhattan?", "Manhattan indicator → 1", "139.63 + 87.45 = 227.08", "From R output to an equation"],
      layout: "row",
      blocks: [
        { kind: "dummy", cfg: [
          { base: 139.63, baseLabel: "intercept", items: [{ name: "Bronx", coef: 0, on: false, ref: true }, { name: "Brooklyn", coef: 32.84, on: false }, { name: "Manhattan", coef: 87.45, on: false }, { name: "Queens", coef: 13.23, on: false }, { name: "Staten Island", coef: 7.88, on: false }] },
          undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined,
          { items: [{ name: "Bronx", coef: 0, on: false, ref: true }, { name: "Brooklyn", coef: 32.84, on: false }, { name: "Manhattan", coef: 87.45, on: true }, { name: "Queens", coef: 13.23, on: false }, { name: "Staten Island", coef: 7.88, on: false }] },
        ] },
        { kind: "dummy", at: 3, cfg: [{ items: [{ name: "entire home", coef: 0, on: false, ref: true }, { name: "private room", coef: -110.8, on: false }, { name: "shared room", coef: -143.89, on: false }] }] },
      ],
    },
  },
  {
    id: "c07-routine", chapter: 7, paras: [5, 6], tag: "exam", description: "Soccer turf coefficient interpretation; exam routine for categorical equations.",
    beats: ["p5.1", "p5.2", "p5.3", "p6.1", "p6.2"], math: [],
    props: {
      titles: ["Turf indicator (invented model)", "Coefficient = grass vs turf difference, others fixed", "Not “the average shot speed on grass”", "Exam routine", "Never add two mutually exclusive indicators for one observation"],
      blocks: [{ kind: "list", cfg: [{ size: 30, items: [
        { text: "Coefficient on grass = predicted difference vs the turf reference, other predictors fixed", at: 1, color: C.soccer },
        { text: "Not the average on grass (unless intercept included and no other terms)", at: 2, color: C.danger },
        { text: "Read the reference level", at: 3 },
        { text: "Write the full equation · plug 0/1 for each category", at: 3 },
        { text: "Multiply, add, interpret in units of $y$", at: 3 },
        { text: "One category per variable per observation", at: 4, color: C.danger },
      ] }] }],
    },
  },

  /* ============================ CHAPTER 08 ============================ */
  {
    id: "c08-concept", chapter: 8, paras: [1, 2], tag: "soccer", description: "Interaction concept; x + group (parallel) vs x * group (different slopes); D = 0/1 cases.",
    beats: ["p1.1", "p1.3", "p1.5", "p2.1", "p2.2", "p2.4", "p2.5", "p2.6"], math: [["c08m1", "p2.4"], ["c08m2", "p2.5"]],
    props: {
      titles: ["Interaction: one effect depends on another predictor", "Beginners improve a lot, experienced players a little", "Separate slopes by experience", "x + group → additive: parallel lines", "x * group → main effects + interaction", "Intercept + slope·x + group + interaction·x·group", "Beginners (D = 0): group terms vanish", "Experienced (D = 1): intercept AND slope change"],
      blocks: [{ kind: "interaction", cfg: [
        { lines: [{ label: "one universal slope", b0: 0.52, b1: -0.012, color: C.muted }], xd: [0, 10], yd: [0.25, 0.6], xt: [0, 2, 4, 6, 8, 10], yt: [0.3, 0.4, 0.5, 0.6], xl: "training hours", yl: "reaction time, s", t: 1 },
        { lines: [{ label: "beginner", b0: 0.5, b1: -0.02, color: C.accent }, { label: "experienced", b0: 0.54, b1: -0.005, color: C.professor }] },
        undefined,
        { lines: [{ label: "beginner", b0: 0.5, b1: -0.012, color: C.accent }, { label: "experienced", b0: 0.46, b1: -0.012, color: C.professor }] },
        { lines: [{ label: "beginner", b0: 0.5, b1: -0.02, color: C.accent }, { label: "experienced", b0: 0.54, b1: -0.005, color: C.professor }] },
        undefined,
        { lines: [{ label: "beginner (D = 0)", b0: 0.5, b1: -0.02, color: C.accent }, { label: "experienced", b0: 0.54, b1: -0.005, color: C.dim }] },
        { lines: [{ label: "beginner", b0: 0.5, b1: -0.02, color: C.dim }, { label: "experienced (D = 1)", b0: 0.54, b1: -0.005, color: C.professor }] },
      ] }],
    },
  },
  {
    id: "c08-soccer", chapter: 8, paras: [3, 3], tag: "soccer", description: "Made-up interaction model: beginner slope −0.02, experienced slope −0.005.",
    beats: ["p3.1", "p3.2", "p3.3", "p3.4"], math: [["c08m3", "p3.1"], ["c08m4", "p3.3"]],
    props: {
      titles: ["Made-up model with an interaction", "Beginners: slope −0.02 s per hour", "Experienced: −0.02 + 0.015 = −0.005 s per hour", "Both improve — at different rates"],
      layout: "col",
      blocks: [
        { kind: "interaction", flex: 1.4, cfg: [{ lines: [{ label: "beginner: −0.02/h", b0: 0.5, b1: -0.02, color: C.accent }, { label: "experienced: −0.005/h", b0: 0.54, b1: -0.005, color: C.professor }], xd: [0, 10], yd: [0.25, 0.6], xt: [0, 2, 4, 6, 8, 10], yt: [0.3, 0.4, 0.5, 0.6], xl: "training hours h", yl: "reaction time, s", t: 1 }] },
        { kind: "text", flex: 0.4, cfg: [{ lines: ["Illustration / hypothetical model"], size: 24, color: C.soccer }] },
      ],
    },
  },
  {
    id: "c08-salary", chapter: 8, paras: [4, 5], tag: "review", description: "Course R-review salary interaction model: E=4, X=2 → 3466.673; residual +33.327; marginal slope 149.52 − 6.175X.",
    beats: ["p4.1", "p4.2", "p4.3", "p5.1", "p5.2", "p5.4", "p5.5"], math: [["c08m5", "p4.1"], ["c08m6", "p4.3"]], holds: ["p4.2", "p4.3"],
    props: {
      titles: ["Course R review: salary with an interaction", "E = 4, X = 2 → 3466.673", "Actual 3500 → residual +33.327", "No single “education effect”", "Education slope = 149.52 − 6.175 × experience", "Nonparallel lines = slopes differ", "Judge the population interaction by its p-value"],
      layout: "col",
      gap: 10,
      blocks: [
        { kind: "equation", flex: 1.3, cfg: [{ size: 34, lines: [
          T("\\widehat{\\mathrm{Salary}}=2841.525+149.52E+38.234X-6.175EX", 0, undefined, C.review),
          T("2841.525+149.52(4)+38.234(2)-6.175(4)(2)", 1),
          T("=2841.525+598.08+76.468-49.4=3466.673", 1, undefined, C.yellow),
          T("e=3500-3466.673=+33.327", 2, undefined, C.soccer),
          T("\\text{slope in }E=149.52-6.175X", 4, undefined, C.exam),
        ] }] },
        { kind: "interaction", flex: 1, at: 3, cfg: [{ lines: [{ label: "X = 0", b0: 2841.525, b1: 149.52, color: C.accent }, { label: "X = 10", b0: 3223.865, b1: 87.77, color: C.review }], xd: [0, 8], yd: [2800, 4300], xt: [0, 2, 4, 6, 8], yt: [3000, 3500, 4000], xl: "education E", yl: "predicted salary", t: 1 }] },
      ],
    },
  },

  /* ============================ CHAPTER 09 ============================ */
  {
    id: "c09-why", chapter: 9, paras: [1, 2], tag: "concept", description: "Straight line escapes 0–1; logistic transform of eta gives a bounded S-curve.",
    beats: ["p1.2", "p1.4", "p1.5", "p2.1", "p2.3", "p2.4", "p2.5", "p2.6"], math: [["c09m1", "p2.1"], ["c09m2", "p2.4"]],
    props: {
      titles: ["Save or no save: a category", "A straight line can give −20% or 130%", "Logistic regression fixes that", "Start with a linear expression: eta (η)", "η is on the log-odds scale", "Transform: $p = e^{\\eta}/(1+e^{\\eta})$", "The S-shaped curve stays between 0 and 1", "Positive coefficient → probability rises with x (others fixed)"],
      blocks: [{ kind: "logistic", cfg: [{ b0: -2, b1: 0.5, xd: [0, 12], showLine: true, t: 0, xl: "x (predictor)", target: "save" }, undefined, { t: 1 }, undefined, undefined, undefined, { showLine: false }] }],
    },
  },
  {
    id: "c09-soccer", chapter: 9, paras: [3, 3], tag: "soccer", description: "Invented eta = −2 + 0.5h: h=4 → 0.5; h=6 → 0.731.",
    beats: ["p3.1", "p3.2", "p3.4", "p3.5", "p3.6"], math: [["c09m4", "p3.2"]], holds: ["p3.4", "p3.5"],
    props: {
      titles: ["Invented: $\\eta = -2 + 0.5h$", "h = 4: η = 0 → p = 0.5", "50% modeled save probability", "h = 6: η = 1 → p ≈ 0.731", "Illustration only — not real goalkeepers"],
      blocks: [
        { kind: "logistic", flex: 1.2, cfg: [{ b0: -2, b1: 0.5, xd: [0, 12], marker: 0, xl: "training sessions h", target: "save" }, { marker: 4 }, undefined, { marker: 6 }] },
        { kind: "equation", flex: 0.9, cfg: [{ size: 34, lines: [T("\\eta=-2+0.5(4)=0", 1), T("p=\\frac{e^0}{1+e^0}=\\frac12=0.5", 2, undefined, C.yellow), T("\\eta=-2+0.5(6)=1", 3), T("p=\\frac{1}{1+e^{-1}}\\approx0.731", 3, undefined, C.yellow)] }] },
      ],
    },
  },
  {
    id: "c09-glm", chapter: 9, paras: [4, 5], tag: "soccer", description: "glm(..., family = binomial); which level is modeled; 1 − p; log-odds, not percentage points; odds ratio.",
    beats: ["p4.1", "p4.2", "p4.4", "p4.5", "p5.1", "p5.2", "p5.3", "p5.5"], math: [["c09m6", "p4.1"], ["c09m3", "p4.5"], ["c09m5", "p5.5"]],
    props: {
      titles: ["Fitting it in R", "R models the LAST factor level", "Check which outcome is the “success”", "P(no save) = 1 − 0.73 = 0.27", "Coefficients are log-odds", "+0.5 ≠ +50 percentage points", "Sign gives direction; plug in for exact probabilities", "$e^{b_1}$ = odds multiplier (ratio of odds)"],
      layout: "col",
      blocks: [
        { kind: "r", flex: 1, cfg: [{ title: "R (hypothetical goalkeeper data)", lines: [{ text: "fit <- glm(save ~ sessions, data = keepers, family = binomial)", id: "glm" }, { text: "levels(keepers$save)" }, { text: '[1] "no save" "save"', id: "lev" }], highlight: ["glm"] }, { highlight: ["lev"], notes: { lev: "models P(\"save\")" } }] },
        { kind: "prob", flex: 0.6, at: 3, cfg: [{ p: 0.73, target: "save", other: "no save", title: "complement = the other category" }] },
        { kind: "text", flex: 0.7, at: 5, cfg: [{ lines: ["✗ “+0.5 → probability +50 points”", "✓ probability moves up as the predictor rises", "✓ $e^{0.5}\\approx1.65$: odds × 1.65 per +1 session"], size: 27, color: C.text }] },
      ],
    },
  },
  {
    id: "c09-history", chapter: 9, paras: [6, 6], tag: "professor", description: "Salary-and-gender lecture logistic example: historical dataset, not causal.",
    beats: ["p6.1", "p6.2", "p6.3", "p6.4"], math: [],
    props: {
      titles: ["Lecture: logistic regression on a salary dataset", "Historical data — not proof of causal effects", "What we practice", "Same idea in the Final Review R code"],
      blocks: [{ kind: "list", cfg: [{ size: 30, items: [{ text: "Historical salary dataset — interpret, don't infer causation", at: 0, color: C.professor }, { text: "Identify the target factor level", at: 2 }, { text: "Write η from the coefficients", at: 2 }, { text: "Convert: $p = 1/(1+e^{-\\eta})$", at: 2 }, { text: "Other category: $1 - p$", at: 2 }, { text: "Course R review uses the same steps", at: 3, color: C.review }] }] }],
    },
  },

  /* ============================ CHAPTER 10 ============================ */
  {
    id: "c10-matrix", chapter: 10, paras: [1, 2], tag: "concept", description: "0.5 cutoff; confusion matrix; diagonal = correct; accuracy and misclassification.",
    beats: ["p1.1", "p1.2", "p2.1", "p2.2", "p2.3", "p2.4", "p2.5", "p2.7"], math: [["c10m5", "p1.2"], ["c10m1", "p2.5"], ["c10m2", "p2.7"]],
    props: {
      titles: ["Probability → predicted category", "Cutoff 0.5: p ≥ 0.5 → predict the target", "Confusion matrix", "Rows: actual · columns: predicted", "Diagonal = correct", "Off-diagonal = mistakes", "Accuracy = diagonal ÷ total", "Misclassification = 1 − accuracy"],
      layout: "col",
      blocks: [
        { kind: "prob", flex: 0.45, until: 2, cfg: [{ p: 0.62, target: "save", other: "miss", title: "example: p = 0.62 ≥ 0.5 → predict “save”" }] },
        { kind: "confusion", flex: 1, at: 2, cfg: [{ labels: ["save", "miss"], highlight: "none" }, undefined, undefined, { highlight: "diag" }, { highlight: "off" }, { highlight: "diag" }, { highlight: "off" }] },
      ],
    },
  },
  {
    id: "c10-course", chapter: 10, paras: [3, 3], tag: "review", description: "Course R review counts: (51+15)/93 = 70.97% accuracy; 27/93 = 29.03%; naïve 61/93 = 65.59%.",
    beats: ["p3.1", "p3.2", "p3.3", "p3.4", "p3.5", "p3.6"], math: [["c10m3", "p3.3"], ["c10m4", "p3.4"]], holds: ["p3.3"],
    props: {
      titles: ["Course R review: logistic classification", "51 + 15 = 66 correct of 93", "Accuracy 66/93 ≈ 70.97%", "Misclassification 27/93 ≈ 29.03%", "Naïve: always the majority class → 61/93 ≈ 65.59%", "Model beats the majority-class guess here"],
      layout: "col",
      blocks: [
        { kind: "confusion", flex: 1, cfg: [{ labels: ["level 1", "level 2"], counts: [[51, "?"], ["?", 15]], highlight: "none" }, { highlight: "diag" }, undefined, { highlight: "off" }] },
        { kind: "text", flex: 0.25, at: 3, until: 4, cfg: [{ lines: ["off-diagonal cells together: 93 − 66 = 27 errors (split not shown in the script)"], size: 26, color: C.danger }] },
        { kind: "bars", flex: 0.8, at: 4, cfg: [{ max: 1, rows: [{ label: "naïve majority-class guess", value: 0.6559, color: C.muted, text: "65.59%" }, { label: "fitted logistic model", value: 0.7097, color: C.review, text: "70.97%" }] }] },
      ],
    },
  },
  {
    id: "c10-traps", chapter: 10, paras: [4, 5], tag: "exam", description: "Accuracy ≠ R²; rare-class warning (95 misses / 5 saves).",
    beats: ["p4.1", "p4.2", "p4.3", "p5.1", "p5.2", "p5.3", "p5.4"], math: [],
    props: {
      titles: ["Accuracy is not R-squared", "Accuracy: how often was the category right?", "R²: how much numerical variation is accounted for?", "Accuracy misleads when a class is rare", "95 misses, 5 saves: “always miss” = 95% accurate", "Look at which group is being missed", "Know: accuracy · misclassification · other-category probability"],
      layout: "col",
      blocks: [
        { kind: "cards", flex: 0.7, until: 3, cfg: [{ cols: 2, minH: 130, items: [{ title: "Logistic accuracy", body: "classification question", at: 1, hi: [1], color: C.review }, { title: "Linear-regression R²", body: "explained-variation question", at: 2, hi: [2], color: C.accent }] }] },
        { kind: "illustration", flex: 1, at: 3, cfg: [{ name: "rareClass" }] },
      ],
    },
  },

  /* ============================ CHAPTER 11 ============================ */
  {
    id: "c11-design", chapter: 11, paras: [1, 2], tag: "soccer", description: "Three-method soccer experiment: factor, levels, response; one-way ANOVA hypotheses.",
    beats: ["p1.2", "p1.4", "p1.5", "p1.6", "p2.2", "p2.3", "p2.4", "p2.6"], math: [["c11m1", "p2.4"]],
    props: {
      titles: ["Random assignment to three training methods", "Factor = training method", "Levels = the three methods", "Response = reaction time", "Many separate tests get messy", "One-way ANOVA: are all means equal?", "$H_0$: all equal · $H_a$: at least one differs", "It does NOT claim every pair differs"],
      blocks: [{ kind: "anova", cfg: [{ groups: [{ name: "rebound", values: [0.42, 0.41, 0.43, 0.4, 0.42], color: C.accent }, { name: "close-range", values: [0.39, 0.38, 0.4, 0.39, 0.37], color: C.professor }, { name: "light", values: [0.36, 0.37, 0.35, 0.38, 0.36], color: C.soccer }], yd: [0.32, 0.46], yt: [0.34, 0.38, 0.42, 0.46], yl: "reaction time, s (hypothetical)" }] }],
    },
  },
  {
    id: "c11-variation", chapter: 11, paras: [3, 3], tag: "soccer", description: "Between-group vs within-group variation; F = MSG/MSE.",
    beats: ["p3.1", "p3.2", "p3.4", "p3.5", "p3.6", "p3.7"], math: [["c11m2", "p3.6"]],
    props: {
      titles: ["Two kinds of variation", "Between groups: how far apart are the means?", "Within groups: spread inside each group", "Means far apart + tight groups → the factor matters", "F = MSG ÷ MSE", "Big F → small p → evidence against equal means"],
      blocks: [{ kind: "anova", cfg: [{ groups: [{ name: "rebound", values: [0.42, 0.41, 0.43, 0.4, 0.42], color: C.accent }, { name: "close-range", values: [0.39, 0.38, 0.4, 0.39, 0.37], color: C.professor }, { name: "light", values: [0.36, 0.37, 0.35, 0.38, 0.36], color: C.soccer }], yd: [0.32, 0.46], yt: [0.34, 0.38, 0.42, 0.46], yl: "reaction time, s (hypothetical)", showMeans: false }, { showMeans: true, showGrand: 0.388, between: true }, { between: false, within: true }, { between: true, within: true }] }],
    },
  },
  {
    id: "c11-concrete", chapter: 11, paras: [4, 5], tag: "professor", description: "Professor's concrete-strength example: means 49/41/33; SSG 384, MSG 192, SSE 6, MSE 1, F 192, df (2,6), p ≈ 3.64e-6.",
    beats: ["p4.1", "p4.3", "p4.4", "p4.5", "p4.6", "p4.7", "p5.1", "p5.2", "p5.3", "p5.4", "p5.5", "p5.6", "p5.8"], math: [["c11m3", "p4.6"], ["c11m4", "p5.2"], ["c11m5", "p5.5"]], holds: ["p5.3"],
    props: {
      titles: ["Professor's concrete-strength example (for understanding)", "Ratio A: 48, 50, 49 → mean 49", "Ratio B: 41, 40, 42 → mean 41", "Ratio C: 32, 34, 33 → mean 33", "Tight groups, far-apart means", "Grand mean 41", "SSG = 384, MSG = 192", "SSE = 6, MSE = 1", "F = 192 / 1 = 192", "df = (2, 6)", "p ≈ 0.00000364", "Reject equal means at α = 0.05", "ANOVA alone does not say which pair differs"],
      blocks: [
        { kind: "anova", flex: 1, cfg: [{ groups: [{ name: "A", values: [48, 50, 49], color: C.accent }], yd: [28, 54], yt: [30, 35, 40, 45, 50], yl: "strength" }, undefined, { groups: [{ name: "A", values: [48, 50, 49], color: C.accent }, { name: "B", values: [41, 40, 42], color: C.professor }] }, { groups: [{ name: "A", values: [48, 50, 49], color: C.accent }, { name: "B", values: [41, 40, 42], color: C.professor }, { name: "C", values: [32, 34, 33], color: C.soccer }] }, { showMeans: true, within: true }, { showGrand: 41, between: true }] },
        { kind: "equation", flex: 1, at: 6, cfg: [{ size: 34, lines: [T("\\mathrm{SSG}=3[(49-41)^2+0^2+(33-41)^2]=384", 6), T("\\mathrm{MSG}=384/2=192", 6), T("\\mathrm{SSE}=6,\\;\\mathrm{MSE}=6/6=1", 7), T("F=192/1=192", 8, undefined, C.yellow), T("df=(2,6),\\;p\\approx3.64\\times10^{-6}", 10, undefined, C.yellow)] }] },
      ],
    },
  },
  {
    id: "c11-output", chapter: 11, paras: [6, 6], tag: "exam", description: "Exam emphasis: read the ANOVA factor row, F and Pr(>F); no hand arithmetic on the final.",
    beats: ["p6.1", "p6.2", "p6.3"], math: [["c11m6", "p6.1"]],
    props: {
      titles: ["Professor: ANOVA calculations are NOT required on the final", "Read the factor row: F and Pr(>F) → compare with α → conclude in context", "The arithmetic was only to understand the logic"],
      layout: "col",
      blocks: [
        { kind: "r", flex: 1, cfg: [{ title: "R aov() summary built from the lecture's numbers", lines: [{ text: "            Df Sum Sq Mean Sq F value   Pr(>F)" }, { text: "ratio        2    384     192     192 3.64e-06 ***", id: "row" }, { text: "Residuals    6      6       1" }], highlight: [] }, { highlight: ["row"], notes: { row: "factor row" } }] },
        { kind: "text", flex: 0.5, cfg: [{ lines: ["EXAM: interpret R output — no hand arithmetic for one-way ANOVA"], size: 30, bold: true, color: C.exam, box: true }] },
      ],
    },
  },

  /* ============================ CHAPTER 12 ============================ */
  {
    id: "c12-tukey", chapter: 12, paras: [1, 2], tag: "soccer", description: "Tukey HSD intervals (hypothetical): diff, lwr, upr, p adj; interval excluding 0 → pair differs; sign follows order.",
    beats: ["p1.2", "p1.4", "p2.1", "p2.2", "p2.3", "p2.5", "p2.6", "p2.7"], math: [["c12m1", "p2.2"]],
    props: {
      titles: ["Which methods differ?", "Tukey HSD: pairwise comparisons, adjusted", "Columns: diff · lwr · upr · p adj", "diff = signed difference, in the order shown", "lwr / upr = interval for that difference", "p adj < α → that pair differs", "Interval excludes 0 → pair differs", "Sign tells which mean is higher"],
      layout: "col",
      blocks: [
        { kind: "cards", flex: 0.6, until: 2, cfg: [{ cols: 2, minH: 150, items: [{ title: "ANOVA: “at least one mean differs”", body: "…but not which pairs", at: 0, hi: [0], color: C.accent }, { title: "Tukey HSD", body: "every pair, adjusted for many comparisons", at: 1, hi: [1], color: C.soccer }] }] },
        { kind: "r", flex: 0.75, at: 2, cfg: [{ title: "TukeyHSD() — hypothetical goalkeeper data (illustration)", lines: [{ text: "                 diff     lwr     upr  p adj", id: "head" }, { text: "close-rebound  -0.028  -0.041  -0.015 0.0001", id: "r1" }, { text: "light-rebound  -0.012  -0.025   0.001 0.0720", id: "r2" }, { text: "light-close     0.016   0.003   0.029 0.0130", id: "r3" }], highlight: ["head"] }, { highlight: ["r1"], notes: { r1: "close − rebound" } }, { highlight: ["r1", "r2", "r3"] }, { highlight: ["r1", "r3"], notes: { r1: "p < .05", r3: "p < .05" } }, { highlight: ["r2"], notes: { r2: "contains 0" } }, { highlight: ["r1"], notes: { r1: "negative: close-range faster" } }] },
        { kind: "tukey", flex: 1, at: 4, cfg: [{ rows: [{ pair: "close-rebound", diff: -0.028, lwr: -0.041, upr: -0.015, padj: "0.0001" }, { pair: "light-rebound", diff: -0.012, lwr: -0.025, upr: 0.001, padj: "0.0720" }, { pair: "light-close", diff: 0.016, lwr: 0.003, upr: 0.029, padj: "0.0130" }], xd: [-0.05, 0.04] }] },
      ],
    },
  },
  {
    id: "c12-twoway", chapter: 12, paras: [3, 4], tag: "soccer", description: "Two-way factorial design: three questions; interaction plot parallel then nonparallel.",
    beats: ["p3.2", "p3.3", "p3.5", "p3.6", "p3.7", "p4.1", "p4.4", "p4.5"], math: [["c12m3", "p3.4"], ["c12m4", "p4.5"]],
    props: {
      titles: ["Method AND experience", "Two categorical factors: two-way ANOVA", "Q1: does method matter?", "Q2: does experience matter?", "Q3: does the method effect DEPEND on experience?", "Q3 is the interaction", "Interaction → lines not parallel", "Parallel ≈ stable difference · crossing / diverging → possible interaction"],
      layout: "col",
      blocks: [
        { kind: "illustration", flex: 0.8, until: 5, cfg: [{ name: "factorial", hi: -1 }, undefined, { hi: 0 }, { hi: 1 }, { hi: 2 }] },
        { kind: "interaction", flex: 1, at: 5, cfg: [{ categorical: ["rebound", "close-range", "light"], lines: [{ label: "beginner", b0: 0.43, b1: -0.03, color: C.accent }, { label: "experienced", b0: 0.4, b1: -0.03, color: C.professor }], xd: [0, 2], yd: [0.3, 0.46], xt: [], yt: [0.32, 0.36, 0.4, 0.44], yl: "mean reaction time (hypothetical)", t: 1 }, { lines: [{ label: "beginner", b0: 0.43, b1: -0.03, color: C.accent }, { label: "experienced", b0: 0.4, b1: -0.006, color: C.professor }] }] },
      ],
    },
  },
  {
    id: "c12-output", chapter: 12, paras: [5, 6], tag: "exam", description: "Two-way ANOVA output (hypothetical): read factor A, factor B and the A:B interaction rows separately.",
    beats: ["p5.1", "p5.2", "p5.3", "p5.4", "p6.1", "p6.3", "p6.4", "p6.5"], math: [["c12m2", "p6.3"]],
    props: {
      titles: ["Lecture factors: gender, year in school · review: GPA, birth order, loans", "Read each row separately", "One significant p doesn't make the others significant", "Significant interaction → effect of one factor varies", "Two-way calculations: outside the scope", "Colon “:” = interaction term", "A term can be insignificant while others are significant", "Work one row at a time"],
      layout: "col",
      blocks: [{ kind: "r", cfg: [{ title: "aov(reaction ~ method * experience) — hypothetical (illustration)", lines: [{ text: "                   Df  Sum Sq  Mean Sq F value  Pr(>F)" }, { text: twoWay("method", 2, 0.0091, 8.19), id: "a" }, { text: twoWay("experience", 1, 0.0064, 11.52), id: "b" }, { text: twoWay("method:experience", 2, 0.0035, 3.15), id: "ab" }, { text: twoWay("Residuals", 54, 0.03, null) }], highlight: [] }, { highlight: ["a", "b", "ab"] }, { highlight: ["a", "ab"], notes: { a: "significant", ab: "not significant at .05" } }, { highlight: ["ab"], notes: { ab: "check before generalizing" } }, { highlight: [] }, { highlight: ["ab"], notes: { ab: "A:B = interaction" } }, { highlight: ["ab"], notes: { ab: "p ≈ 0.05: not significant at α = .05" } }, { highlight: ["a", "b", "ab"], notes: {} }] }],
    },
  },

  /* ============================ CHAPTER 13 ============================ */
  {
    id: "c13-intro", chapter: 13, paras: [1, 2], tag: "soccer", description: "Process monitored over time; control chart with center line and ±1/2/3σ zones; control vs spec limits.",
    beats: ["p1.3", "p1.4", "p1.7", "p2.1", "p2.2", "p2.3", "p2.4", "p2.5", "p2.6"], math: [],
    props: {
      titles: ["Daily average reaction time (hypothetical)", "Small fluctuations are normal", "Statistical process control", "Control chart: results in time order", "Center line = expected process mean", "Bands at 1, 2, 3 standard deviations", "±3σ = upper / lower control limits", "Control limits ≠ specification limits", "Inside 3σ is not automatically “in control”"],
      blocks: [{ kind: "control", cfg: [{ center: SPC.center, sigma: SPC.sigma, values: SPC.stable, shown: 4, zoneT: 0, labelZones: false }, { shown: 20 }, undefined, undefined, { labelZones: true }, { zoneT: 1 }] }],
    },
  },
  {
    id: "c13-setup", chapter: 13, paras: [3, 3], tag: "soccer", description: "Teaching chart: CL 0.40, σ 0.02; zone boundaries; apply rules in time order.",
    beats: ["p3.1", "p3.2", "p3.3", "p3.4", "p3.5", "p3.6"], math: [["c13m3", "p3.2"]],
    props: {
      titles: ["The four Western Electric rules", "CL 0.40 s · σ 0.02 s (teaching analogy)", "±1σ: 0.38 and 0.42", "±2σ: 0.36 and 0.44", "±3σ: 0.34 and 0.46", "Apply the rules IN TIME ORDER"],
      blocks: [{ kind: "control", cfg: [{ center: SPC.center, sigma: SPC.sigma, values: SPC.stable }] }],
    },
  },
  {
    id: "c13-rule1", chapter: 13, paras: [4, 4], tag: "soccer", description: "Rule 1: one point (0.47) beyond 3σ (0.46).",
    beats: ["p4.1", "p4.2", "p4.3"], math: [["c13m4", "p4.1"]],
    props: {
      titles: ["Rule 1: any single point beyond 3σ", "0.47 > 0.46 (upper limit)", "One point is enough"],
      blocks: [{ kind: "control", cfg: [{ center: SPC.center, sigma: SPC.sigma, values: SPC.rule1 }, { window: { start: 6, end: 6, points: [6], label: "Rule 1", color: C.danger } }] }],
    },
  },
  {
    id: "c13-rule2", chapter: 13, paras: [5, 5], tag: "soccer", description: "Rule 2: 2 of 3 consecutive beyond 2σ on the same side (0.445, 0.415, 0.451); opposite sides do not count.",
    beats: ["p5.1", "p5.2", "p5.3", "p5.4", "p5.5"], math: [["c13m5", "p5.1"]],
    props: {
      titles: ["Rule 2: 2 of any 3 consecutive beyond 2σ, SAME side", "0.445, 0.415, 0.451", "1st and 3rd beyond 0.44 · middle isn't", "→ Rule 2", "Opposite sides do NOT count"],
      blocks: [{ kind: "control", cfg: [{ center: SPC.center, sigma: SPC.sigma, values: SPC.rule2 }, { window: { start: 5, end: 7, points: [], label: "3 consecutive", color: C.yellow } }, { window: { start: 5, end: 7, points: [5, 7], label: "2 of 3 beyond +2σ", color: C.yellow } }, { window: { start: 5, end: 7, points: [5, 7], label: "Rule 2 ✓", color: C.danger } }, { values: SPC.rule2no, window: { start: 5, end: 7, points: [5, 7], label: "opposite sides: not Rule 2", color: C.muted } }] }],
    },
  },
  {
    id: "c13-rule3", chapter: 13, paras: [6, 6], tag: "soccer", description: "Rule 3: 4 of 5 consecutive beyond 1σ on the same side (0.425, 0.429, 0.416, 0.431, 0.427).",
    beats: ["p6.1", "p6.2", "p6.3", "p6.4"], math: [["c13m6", "p6.1"]],
    props: {
      titles: ["Rule 3: 4 of any 5 consecutive beyond 1σ, SAME side", "0.425, 0.429, 0.416, 0.431, 0.427", "Four exceed 0.42", "→ Rule 3"],
      blocks: [{ kind: "control", cfg: [{ center: SPC.center, sigma: SPC.sigma, values: SPC.rule3 }, { window: { start: 4, end: 8, points: [], label: "5 consecutive", color: C.yellow } }, { window: { start: 4, end: 8, points: [4, 5, 7, 8], label: "4 of 5 beyond +1σ", color: C.yellow } }, { window: { start: 4, end: 8, points: [4, 5, 7, 8], label: "Rule 3 ✓", color: C.danger } }] }],
    },
  },
  {
    id: "c13-rule4", chapter: 13, paras: [7, 7], tag: "soccer", description: "Rule 4: eight consecutive on the same side of the center, all within limits; mirror below.",
    beats: ["p7.1", "p7.2", "p7.3", "p7.4"], math: [["c13m7", "p7.1"]],
    props: {
      titles: ["Rule 4: 8 consecutive on the SAME side of CL", "Just above 0.40 — none outside 3σ", "A long one-sided run is unusual for a stable process", "Same idea below the center line"],
      blocks: [{ kind: "control", cfg: [{ center: SPC.center, sigma: SPC.sigma, values: SPC.rule4, window: { start: 3, end: 10, points: [3, 4, 5, 6, 7, 8, 9, 10], label: "8 in a row above CL", color: C.yellow } }, undefined, { window: { start: 3, end: 10, points: [3, 4, 5, 6, 7, 8, 9, 10], label: "Rule 4 ✓", color: C.danger } }, { values: SPC.rule4below, window: { start: 3, end: 10, points: [3, 4, 5, 6, 7, 8, 9, 10], label: "8 in a row below CL → Rule 4", color: C.danger } }] }],
    },
  },
  {
    id: "c13-order", chapter: 13, paras: [8, 8], tag: "concept", description: "Consecutive windows; strictly beyond; a signal means investigate.",
    beats: ["p8.1", "p8.2", "p8.3", "p8.4"], math: [],
    props: {
      titles: ["Order matters", "Consecutive windows in time — not any points you pick", "Strictly beyond: exactly on a boundary doesn't count", "Signal = investigate a nonrandom change, not proof of defects"],
      blocks: [{ kind: "cards", cfg: [{ cols: 1, minH: 100, items: [{ title: "Windows are CONSECUTIVE (3, 5, 8 in a row)", at: 1, hi: [1] }, { title: "“Beyond” is STRICT: 0.44 exactly is not beyond +2σ", at: 2, hi: [2], color: C.professor }, { title: "Out-of-control signal → investigate the process", body: "it does not prove every product is defective", at: 3, hi: [3], color: C.exam }] }] }],
    },
  },
  {
    id: "c13-mr", chapter: 13, paras: [9, 9], tag: "soccer", description: "Moving ranges; σ̂ = MR̄/1.128; CL = mean; limits = mean ± 3σ̂ (small hypothetical example).",
    beats: ["p9.1", "p9.2", "p9.3", "p9.4", "p9.5"], math: [["c13m2", "p9.3"], ["c13m1", "p9.5"]], holds: ["p9.4"],
    props: {
      titles: ["Where do the limits come from?", "Mean of all observations · sigma from moving ranges", "Moving range = |this − previous|", "σ̂ = average moving range ÷ 1.128", "Limits = mean ± 3σ̂ (plus 1σ, 2σ zones)"],
      blocks: [{ kind: "equation", cfg: [{ size: 36, lines: [
        T("x:\\;0.41,\\;0.39,\\;0.42,\\;0.40,\\;0.43,\\;0.41\\;(\\text{hypothetical})", 0),
        T("\\bar x=2.46/6=0.41", 1),
        T("\\mathrm{MR}:\\;0.02,\\;0.03,\\;0.02,\\;0.03,\\;0.02", 2),
        T("\\overline{\\mathrm{MR}}=0.12/5=0.024", 3),
        T("\\hat\\sigma=0.024/1.128\\approx0.0213", 3, undefined, C.yellow),
        T("\\mathrm{UCL},\\mathrm{LCL}=0.41\\pm3(0.0213)\\approx0.474,\\;0.346", 4, undefined, C.yellow),
      ] }] }],
    },
  },
  {
    id: "c13-checklist", chapter: 13, paras: [10, 10], tag: "exam", description: "Ordered four-question checklist for naming the violated rule.",
    beats: ["p10.1", "p10.2", "p10.3", "p10.4", "p10.5", "p10.6"], math: [],
    props: {
      titles: ["Exam: inspect a chart, name the rule", undefined, undefined, undefined, undefined, "Make the sequence automatic"],
      blocks: [{ kind: "list", cfg: [{ size: 32, items: [{ text: "Any single point beyond 3σ? → Rule 1", at: 1, color: C.danger }, { text: "2 of any 3 beyond 2σ, same side? → Rule 2", at: 2, color: C.professor }, { text: "4 of any 5 beyond 1σ, same side? → Rule 3", at: 3, color: C.yellow }, { text: "8 in a row on one side of CL? → Rule 4", at: 4, color: C.accent }] }, undefined, undefined, undefined, undefined, { allHi: true }] }],
    },
  },

  /* ============================ CHAPTER 14 ============================ */
  {
    id: "c14-slr", chapter: 14, paras: [1, 2], tag: "exam", description: "Name the method first; simple linear regression cues.",
    beats: ["p1.2", "p2.1", "p2.2", "p2.3", "p2.4", "p2.5"], math: [["c14m1", "p2.3"], ["c14m2", "p2.4"]],
    props: {
      titles: ["Name the method before calculating", "“Predict numerical college GPA from HSGPA”", "→ simple linear regression", "intercept & slope → ŷ → residual", "“% of variation accounted for?” → R²", "“Slope differs from zero?” → coefficient p-value"],
      layout: "col",
      blocks: [
        { kind: "illustration", flex: 0.35, cfg: [{ name: "pipeline", hi: 0 }, { hi: 0 }, { hi: 1 }, { hi: 2 }, { hi: 3 }] },
        { kind: "list", flex: 1, at: 2, cfg: [{ size: 30, items: [{ text: "Read $b_0$, $b_1$ · compute $\\hat y$", at: 3 }, { text: "Residual $e = y - \\hat y$", at: 3 }, { text: "Variation accounted for → $R^2$", at: 4 }, { text: "Slope ≠ 0? → its t-test p-value", at: 5 }] }] },
      ],
    },
  },
  {
    id: "c14-mlr", chapter: 14, paras: [3, 3], tag: "exam", description: "Multiple regression with categories and interactions: exam steps.",
    beats: ["p3.1", "p3.2", "p3.3", "p3.4", "p3.5", "p3.6"], math: [],
    props: {
      titles: ["“Price from reviews, location, room type”", "→ multiple linear regression", "Translate R coefficients into an equation", "Categories: reference level, 0/1 indicators", "“Holding the other predictors fixed”", "Interaction: slope for the specified group"],
      blocks: [{ kind: "list", cfg: [{ size: 31, items: [{ text: "Multiple linear regression", at: 1, color: C.review }, { text: "Coefficients → equation", at: 2 }, { text: "Reference level · indicators 0 / 1", at: 3 }, { text: "Slopes: others held fixed", at: 4 }, { text: "Interaction → group-specific slope", at: 5, color: C.exam }] }] }],
    },
  },
  {
    id: "c14-logistic", chapter: 14, paras: [4, 4], tag: "exam", description: "Binary response: logistic steps, 1 − p, accuracy from the diagonal.",
    beats: ["p4.1", "p4.2", "p4.3", "p4.4", "p4.5"], math: [["c14m3", "p4.3"], ["c14m4", "p4.5"]],
    props: {
      titles: ["“Was the penalty saved: yes or no?”", "→ binary logistic regression", "Target level → η → logistic → compare with 0.5", "Opposite category: 1 − p", "Accuracy: diagonal ÷ total"],
      blocks: [{ kind: "list", cfg: [{ size: 31, items: [{ text: "Find the level R predicts", at: 2 }, { text: "Write η, convert to p", at: 2 }, { text: "Classify: p ≥ 0.5?", at: 2 }, { text: "Other category = 1 − p", at: 3 }, { text: "Accuracy = correct diagonal ÷ N", at: 4, color: C.review }] }] }],
    },
  },
  {
    id: "c14-anova", chapter: 14, paras: [5, 5], tag: "exam", description: "Group means: one-way ANOVA output, Tukey for pairs, two-way interaction row.",
    beats: ["p5.1", "p5.2", "p5.3", "p5.4", "p5.5"], math: [["c14m5", "p5.3"]],
    props: {
      titles: ["“Average reaction time across three groups?”", "→ one-way ANOVA", "Interpret F and its p-value (no hand sums of squares)", "Which pairs differ? → Tukey", "Second factor? → interaction row + plot"],
      blocks: [{ kind: "list", cfg: [{ size: 31, items: [{ text: "One-way ANOVA: F, Pr(>F)", at: 1 }, { text: "No hand arithmetic on the final", at: 2, color: C.danger }, { text: "Tukey: p adj, interval vs 0", at: 3 }, { text: "Two-way: A, B, A:B rows · interaction plot", at: 4, color: C.review }] }] }],
    },
  },
  {
    id: "c14-control", chapter: 14, paras: [6, 6], tag: "exam", description: "Process control recognition and the four rules.",
    beats: ["p6.1", "p6.2", "p6.3"], math: [["c14m6", "p6.2"]],
    props: {
      titles: ["Timeline + center line + σ zones → process control", "Go through the four rules", "1 extreme · 2 of 3 · 4 of 5 · 8 same side"],
      layout: "col",
      blocks: [{ kind: "control", flex: 1.3, cfg: [{ center: SPC.center, sigma: SPC.sigma, values: SPC.rule2, labelZones: true }] }, { kind: "list", flex: 0.6, at: 2, cfg: [{ size: 28, numbered: false, items: [{ text: "Rule 1 · Rule 2 · Rule 3 · Rule 4", at: 2, color: C.danger }] }] }],
    },
  },
  {
    id: "c14-questions", chapter: 14, paras: [7, 7], tag: "exam", description: "Match the measurement to the question asked.",
    beats: ["p7.1", "p7.2"], math: [],
    props: {
      titles: ["Answer the question that was asked", "Don't answer one question with another's measure"],
      blocks: [{ kind: "cards", cfg: [{ cols: 2, minH: 140, items: [{ title: "small p-value", body: "→ significance question", color: C.accent }, { title: "R²", body: "→ explained-variation question", color: C.professor }, { title: "residual", body: "→ one observation's prediction error", color: C.soccer }, { title: "logistic accuracy", body: "→ classification question", color: C.review }] }] }],
    },
  },
  {
    id: "c14-close", chapter: 14, paras: [8, 9], tag: "concept", description: "Revision habit and the final pipeline: question wording → model → equation/output → interpretation.",
    beats: ["p8.1", "p8.3", "p9.1", "p9.2"], math: [],
    props: {
      titles: ["Revise: hide the explanation, talk through the output", "Response · predictors · interpretation · conclusion", "STAT 251 Exam 3 review", "A mental map for Modules 7 and 8"],
      layout: "col",
      blocks: [
        { kind: "illustration", flex: 0.4, cfg: [{ name: "pipeline", hi: -1 }, { hi: 3 }] },
        { kind: "illustration", flex: 1, at: 2, cfg: [{ name: "decisionMap", shown: 4, hi: 9 }] },
      ],
    },
  },
];

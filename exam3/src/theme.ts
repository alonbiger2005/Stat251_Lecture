export const W = 1920;
export const H = 1080;
export const FPS = 30;

/** Dark navy broadcast look with one bright accent (cyan). */
export const C = {
  bg: "#0A1020",
  bg2: "#101A30",
  panel: "#141F38",
  panel2: "#1B2947",
  line: "#2E3F66",
  text: "#F2F5FB",
  muted: "#A9B6D3",
  dim: "#6E7DA0",
  accent: "#38BDF8", // core idea / highlight
  concept: "#38BDF8",
  professor: "#FFB547", // professor lecture / study-guide examples
  review: "#C59BFF", // supplied Final Review R (course R review) examples
  soccer: "#4ADE80", // invented soccer illustrations
  exam: "#F472B6", // exam strategy
  danger: "#FF6B6B",
  ok: "#4ADE80",
  yellow: "#FFE066",
  white: "#FFFFFF",
  pitch: "#14532D",
  pitchStripe: "#166534",
  pitchLine: "rgba(236,248,240,0.85)",
  shade: "rgba(56,189,248,0.40)",
  shadeAlt: "rgba(255,181,71,0.5)",
  shadeRed: "rgba(255,107,107,0.5)",
  shadeGreen: "rgba(74,222,128,0.42)",
};

export type Tag = "professor" | "review" | "soccer" | "concept" | "exam";
export const TAGS: Record<Tag, { label: string; color: string }> = {
  professor: { label: "PROFESSOR / LECTURE EXAMPLE", color: C.professor },
  review: { label: "COURSE R REVIEW EXAMPLE (Final Review.Rmd)", color: C.review },
  soccer: { label: "ILLUSTRATION / HYPOTHETICAL DATA", color: C.soccer },
  concept: { label: "CORE IDEA", color: C.accent },
  exam: { label: "EXAM STRATEGY", color: C.exam },
};

export const FONT = "'Inter', 'Helvetica Neue', Arial, sans-serif";
export const MONO = "'JetBrains Mono', 'DejaVu Sans Mono', monospace";

export const L = {
  headerH: 96,
  stageTop: 116,
  stageBottom: 862,
  visualX: 56,
  visualWSplit: 1040,
  visualWFull: 1808,
  mathX: 1124,
  mathW: 740,
  captionTop: 884,
  captionH: 150,
};

export const MODULE: Record<number, string> = {
  1: "OVERVIEW",
  2: "MODULE 7 · LINEAR REGRESSION",
  3: "MODULE 7 · LINEAR REGRESSION",
  4: "MODULE 7 · R OUTPUT",
  5: "MODULE 7 · STUDY-GUIDE EXAMPLE",
  6: "MODULE 7 · MULTIPLE REGRESSION",
  7: "MODULE 7 · CATEGORICAL PREDICTORS",
  8: "MODULE 7 · INTERACTIONS",
  9: "MODULE 7 · LOGISTIC REGRESSION",
  10: "MODULE 7 · CLASSIFICATION",
  11: "MODULE 8 · ONE-WAY ANOVA",
  12: "MODULE 8 · TUKEY & TWO-WAY ANOVA",
  13: "MODULE 8 · PROCESS CONTROL",
  14: "FINAL-EXAM SYSTEM",
};

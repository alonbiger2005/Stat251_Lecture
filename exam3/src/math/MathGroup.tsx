/**
 * Renders one ON-SCREEN EQUATIONS bullet exactly as written in the locked script:
 * plain words stay words, `backtick` segments are typeset with KaTeX — except R code/column
 * names, which are shown in a monospace "R" style. Raw LaTeX is never displayed.
 */
import React from "react";
import { C, FONT, MONO } from "../theme";
import { renderTex } from "../components/Tex";

export const R_CODE = new Set(["Estimate", "Std. Error", "Pr(>|t|)", "Multiple R-squared", "Residual standard error", "F-statistic", "A*B"]);
export const isRCode = (seg: string) => R_CODE.has(seg) || seg.startsWith("glm(");

export type Piece = { kind: "text" | "tex" | "code"; value: string };

export function splitMathGroup(raw: string): Piece[] {
  const out: Piece[] = [];
  raw.split(/(`[^`]+`)/g).forEach((p) => {
    if (!p) return;
    if (p.startsWith("`") && p.endsWith("`")) {
      const v = p.slice(1, -1);
      out.push({ kind: isRCode(v) ? "code" : "tex", value: v });
    } else out.push({ kind: "text", value: p });
  });
  return out;
}

export const MathGroup: React.FC<{ raw: string; size?: number; color?: string }> = ({ raw, size = 38, color = C.text }) => {
  let pieces = splitMathGroup(raw);
  // "Label: `math` …" → put the label on its own line so the math gets the full width
  let label: string | null = null;
  if (pieces.length > 1 && pieces[0].kind === "text" && /:\s*$/.test(pieces[0].value) && pieces[1].kind !== "text") {
    label = pieces[0].value.trim();
    pieces = pieces.slice(1);
  }
  return (
    <span style={{ fontFamily: FONT, fontSize: size * 0.72, color, lineHeight: 1.35 }}>
      {label && <span style={{ display: "block", fontSize: size * 0.56, color: C.muted, fontWeight: 700, letterSpacing: 0.5, marginBottom: 4 }}>{label}</span>}
      {pieces.map((p, i) => {
        if (p.kind === "text") return <span key={i}>{p.value}</span>;
        if (p.kind === "code")
          return (
            <span key={i} style={{ fontFamily: MONO, background: "rgba(56,189,248,0.14)", border: `1px solid ${C.line}`, borderRadius: 6, padding: "0 6px", color: C.accent, fontSize: size * 0.62 }}>
              {p.value}
            </span>
          );
        return <span key={i} className="tex" style={{ fontSize: size, display: "inline-block" }} dangerouslySetInnerHTML={{ __html: renderTex(`\\displaystyle ${p.value}`, false) }} />;
      })}
    </span>
  );
};

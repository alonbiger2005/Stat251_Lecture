/** Reusable statistics visuals for the Exam 3 review (all original SVG; numbers come from props). */
import React from "react";
import { ease, mix } from "../lib/anim";
import { C, FONT, MONO } from "../theme";
import { RichText } from "./RichText";
import { Tex } from "./Tex";
import { FitBox } from "./FitBox";

/* ------------------------------------------------------------------ */
/* axes helper                                                        */
/* ------------------------------------------------------------------ */
export interface Frame2D {
  x: (v: number) => number;
  y: (v: number) => number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}
export function frame2d(w: number, h: number, xd: [number, number], yd: [number, number], pad = { l: 80, r: 30, t: 20, b: 70 }): Frame2D {
  const x0 = pad.l;
  const x1 = w - pad.r;
  const y0 = h - pad.b;
  const y1 = pad.t;
  return { x: (v) => x0 + ((v - xd[0]) / (xd[1] - xd[0])) * (x1 - x0), y: (v) => y0 - ((v - yd[0]) / (yd[1] - yd[0])) * (y0 - y1), x0, x1, y0, y1 };
}
export const Axes: React.FC<{ f: Frame2D; xt: number[]; yt: number[]; xl?: string; yl?: string; fmtX?: (v: number) => string; fmtY?: (v: number) => string }> = ({ f, xt, yt, xl, yl, fmtX = String, fmtY = String }) => (
  <g fontFamily={FONT}>
    <line x1={f.x0} x2={f.x1} y1={f.y0} y2={f.y0} stroke={C.muted} strokeWidth={3} />
    <line x1={f.x0} x2={f.x0} y1={f.y0} y2={f.y1} stroke={C.muted} strokeWidth={3} />
    {xt.map((v) => (
      <g key={`x${v}`}>
        <line x1={f.x(v)} x2={f.x(v)} y1={f.y0} y2={f.y0 + 8} stroke={C.muted} strokeWidth={2} />
        <text x={f.x(v)} y={f.y0 + 32} fill={C.text} fontSize={22} textAnchor="middle">
          {fmtX(v)}
        </text>
      </g>
    ))}
    {yt.map((v) => (
      <g key={`y${v}`}>
        <line x1={f.x0 - 8} x2={f.x0} y1={f.y(v)} y2={f.y(v)} stroke={C.muted} strokeWidth={2} />
        <text x={f.x0 - 14} y={f.y(v) + 7} fill={C.text} fontSize={21} textAnchor="end">
          {fmtY(v)}
        </text>
      </g>
    ))}
    {xl && (
      <text x={(f.x0 + f.x1) / 2} y={f.y0 + 62} fill={C.muted} fontSize={22} textAnchor="middle">
        {xl}
      </text>
    )}
    {yl && (
      <text x={f.x0 + 10} y={f.y1 + 4} fill={C.muted} fontSize={22}>
        {yl}
      </text>
    )}
  </g>
);

/* ------------------------------------------------------------------ */
/* LinearPlot — scatter, fitted line, residuals, squares, naive mean   */
/* ------------------------------------------------------------------ */
export interface LinearPlotCfg {
  points: [number, number][];
  xd: [number, number];
  yd: [number, number];
  xt: number[];
  yt: number[];
  xl?: string;
  yl?: string;
  b0?: number;
  b1?: number;
  lineT?: number; // 0..1 draw-in of fitted line
  meanY?: number; // naive mean line
  morph?: number; // 0 = naive mean line, 1 = fitted line (when both given)
  residuals?: number[]; // indices of points to draw residual arrows for
  squares?: boolean; // draw squared-residual boxes for those residuals
  pred?: { x: number; label?: string; actual?: number; actualLabel?: string };
  band?: { x: number; mean: number; indiv: number; t?: number }; // confidence vs prediction half-widths
  interceptMark?: boolean;
  slopeMark?: { x: number; label: string };
  color?: string;
  fmtX?: (v: number) => string;
  fmtY?: (v: number) => string;
}
export const LinearPlot: React.FC<{ cfg: LinearPlotCfg; width: number; height: number; appear?: number }> = ({ cfg, width, height, appear = 1 }) => {
  const f = frame2d(width, height, cfg.xd, cfg.yd);
  const col = cfg.color ?? C.accent;
  const hasLine = cfg.b0 !== undefined && cfg.b1 !== undefined;
  const fitY = (x: number) => (hasLine ? cfg.b0! + cfg.b1! * x : cfg.meanY ?? 0);
  const m = cfg.meanY !== undefined && hasLine ? cfg.morph ?? 1 : 1;
  const lineY = (x: number) => (cfg.meanY !== undefined ? mix(cfg.meanY, fitY(x), m) : fitY(x));
  const lt = cfg.lineT ?? 1;
  const xa = cfg.xd[0];
  const xb = mix(cfg.xd[0], cfg.xd[1], lt);
  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      <Axes f={f} xt={cfg.xt} yt={cfg.yt} xl={cfg.xl} yl={cfg.yl} fmtX={cfg.fmtX} fmtY={cfg.fmtY} />
      {cfg.band && (
        <g opacity={cfg.band.t ?? 1}>
          <line x1={f.x(cfg.band.x)} x2={f.x(cfg.band.x)} y1={f.y(fitY(cfg.band.x) - cfg.band.indiv)} y2={f.y(fitY(cfg.band.x) + cfg.band.indiv)} stroke={C.professor} strokeWidth={26} strokeLinecap="round" opacity={0.35} />
          <line x1={f.x(cfg.band.x)} x2={f.x(cfg.band.x)} y1={f.y(fitY(cfg.band.x) - cfg.band.mean)} y2={f.y(fitY(cfg.band.x) + cfg.band.mean)} stroke={C.accent} strokeWidth={14} strokeLinecap="round" />
          <text x={f.x(cfg.band.x) + 26} y={f.y(fitY(cfg.band.x) + cfg.band.indiv) + 8} fill={C.professor} fontSize={22} fontFamily={FONT} fontWeight={700}>
            one father: wider (prediction interval)
          </text>
          <text x={f.x(cfg.band.x) + 26} y={f.y(fitY(cfg.band.x) + cfg.band.mean) + 30} fill={C.accent} fontSize={22} fontFamily={FONT} fontWeight={700}>
            mean of all such fathers: narrower (CI)
          </text>
        </g>
      )}
      {(cfg.residuals ?? []).map((i) => {
        const [x, y] = cfg.points[i];
        const yh = lineY(x);
        const pos = y - yh >= 0;
        const c = pos ? C.soccer : C.danger;
        const side = Math.abs(f.y(y) - f.y(yh));
        return (
          <g key={`r${i}`}>
            {cfg.squares && <rect x={f.x(x)} y={Math.min(f.y(y), f.y(yh))} width={side} height={side} fill={c} opacity={0.22} stroke={c} />}
            <line x1={f.x(x)} x2={f.x(x)} y1={f.y(yh)} y2={f.y(y)} stroke={c} strokeWidth={4} strokeDasharray="6 4" />
          </g>
        );
      })}
      {cfg.points.map(([x, y], i) => (
        <circle key={i} cx={f.x(x)} cy={f.y(y)} r={8} fill={col} opacity={0.85 * appear} stroke={C.bg} strokeWidth={1.5} />
      ))}
      {(hasLine || cfg.meanY !== undefined) && <line x1={f.x(xa)} x2={f.x(xb)} y1={f.y(lineY(xa))} y2={f.y(lineY(xb))} stroke={C.yellow} strokeWidth={5} />}
      {cfg.interceptMark && hasLine && (
        <g>
          <circle cx={f.x(cfg.xd[0])} cy={f.y(lineY(cfg.xd[0]))} r={11} fill="none" stroke={C.yellow} strokeWidth={4} />
          <text x={f.x(cfg.xd[0]) + 18} y={f.y(lineY(cfg.xd[0])) - 14} fill={C.yellow} fontSize={24} fontFamily={FONT} fontWeight={700}>
            intercept b₀
          </text>
        </g>
      )}
      {cfg.slopeMark && hasLine && (
        <g stroke={C.exam} strokeWidth={4} fill="none">
          <line x1={f.x(cfg.slopeMark.x)} x2={f.x(cfg.slopeMark.x + 1)} y1={f.y(lineY(cfg.slopeMark.x))} y2={f.y(lineY(cfg.slopeMark.x))} />
          <line x1={f.x(cfg.slopeMark.x + 1)} x2={f.x(cfg.slopeMark.x + 1)} y1={f.y(lineY(cfg.slopeMark.x))} y2={f.y(lineY(cfg.slopeMark.x + 1))} />
          <text x={f.x(cfg.slopeMark.x + 1) + 12} y={(f.y(lineY(cfg.slopeMark.x)) + f.y(lineY(cfg.slopeMark.x + 1))) / 2 + 8} fill={C.exam} stroke="none" fontSize={24} fontFamily={FONT} fontWeight={700}>
            {cfg.slopeMark.label}
          </text>
        </g>
      )}
      {cfg.pred && hasLine && (
        <g>
          <line x1={f.x(cfg.pred.x)} x2={f.x(cfg.pred.x)} y1={f.y0} y2={f.y(fitY(cfg.pred.x))} stroke={C.muted} strokeDasharray="6 6" strokeWidth={2} />
          <circle cx={f.x(cfg.pred.x)} cy={f.y(fitY(cfg.pred.x))} r={12} fill={C.yellow} />
          {cfg.pred.label && (
            <text x={f.x(cfg.pred.x) - 16} y={f.y(fitY(cfg.pred.x)) + 40} fill={C.yellow} fontSize={26} fontFamily={MONO} fontWeight={700} textAnchor="end">
              {cfg.pred.label}
            </text>
          )}
          {cfg.pred.actual !== undefined && (
            <g>
              <line x1={f.x(cfg.pred.x)} x2={f.x(cfg.pred.x)} y1={f.y(fitY(cfg.pred.x))} y2={f.y(cfg.pred.actual)} stroke={cfg.pred.actual >= fitY(cfg.pred.x) ? C.soccer : C.danger} strokeWidth={5} />
              <circle cx={f.x(cfg.pred.x)} cy={f.y(cfg.pred.actual)} r={12} fill={C.white} stroke={C.soccer} strokeWidth={4} />
              {cfg.pred.actualLabel && (
                <text x={f.x(cfg.pred.x) + 20} y={f.y(cfg.pred.actual) - 10} fill={C.soccer} fontSize={26} fontFamily={MONO} fontWeight={700}>
                  {cfg.pred.actualLabel}
                </text>
              )}
            </g>
          )}
        </g>
      )}
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* ModelErrorComparison — horizontal bars (e.g. naive SD vs RMSE)      */
/* ------------------------------------------------------------------ */
export const ModelErrorComparison: React.FC<{ rows: { label: string; value: number; color: string; text: string }[]; max: number; width: number; t?: number; title?: string }> = ({ rows, max, width, t = 1, title }) => (
  <div style={{ width, fontFamily: FONT }}>
    {title && <div style={{ fontSize: 26, fontWeight: 800, color: C.muted, marginBottom: 10 }}>{title}</div>}
    {rows.map((r) => (
      <div key={r.label} style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 26, color: C.text, fontWeight: 700, marginBottom: 4 }}>{r.label}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: (width - 200) * (r.value / max) * t, height: 38, background: r.color, borderRadius: 8 }} />
          <div style={{ fontFamily: MONO, fontSize: 28, color: r.color, fontWeight: 700 }}>{r.text}</div>
        </div>
      </div>
    ))}
  </div>
);

/* ------------------------------------------------------------------ */
/* ShareBar — explained vs remaining share (R², accuracy, probability) */
/* ------------------------------------------------------------------ */
export const ShareBar: React.FC<{ share: number; width: number; leftLabel: string; rightLabel: string; color?: string; t?: number; height?: number }> = ({ share, width, leftLabel, rightLabel, color = C.accent, t = 1, height = 56 }) => (
  <div style={{ width, fontFamily: FONT }}>
    <div style={{ display: "flex", height, borderRadius: 12, overflow: "hidden", border: `2px solid ${C.line}` }}>
      <div style={{ width: `${share * 100 * t}%`, background: color, display: "flex", alignItems: "center", paddingLeft: 12, color: C.bg, fontWeight: 800, fontSize: 24, whiteSpace: "nowrap", overflow: "hidden" }}>{leftLabel}</div>
      <div style={{ flex: 1, background: C.panel2, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 12, color: C.muted, fontWeight: 700, fontSize: 24, whiteSpace: "nowrap", overflow: "hidden" }}>{rightLabel}</div>
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* EquationStep — progressive substitution, one line per beat          */
/* ------------------------------------------------------------------ */
export const EquationStep: React.FC<{ lines: { tex: string; note?: string; color?: string; at: number }[]; step: number; stepFrame: number; size?: number; width: number }> = ({ lines, step, stepFrame, size = 48, width }) => (
  <div style={{ width, display: "flex", flexDirection: "column", gap: 18, fontFamily: FONT }}>
    {lines
      .filter((l) => step >= l.at)
      .map((l, i, arr) => {
        const cur = i === arr.length - 1;
        const t = l.at === step ? ease(stepFrame, 4, 18) : 1;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, opacity: t * (cur ? 1 : 0.6), transform: `translateX(${(1 - t) * 30}px)`, background: cur ? "rgba(56,189,248,0.10)" : undefined, border: `2px solid ${cur ? l.color ?? C.accent : "transparent"}`, borderRadius: 14, padding: "8px 14px" }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <FitBox maxWidth={width - 40 - (l.note ? 130 : 0)} maxHeight={size * 2.4} align="left">
                <Tex tex={`\\displaystyle ${l.tex}`} size={size} color={l.color ?? C.text} />
              </FitBox>
            </div>
            {l.note && <span style={{ fontSize: 24, color: C.muted, width: 120 }}>{l.note}</span>}
          </div>
        );
      })}
  </div>
);

/* ------------------------------------------------------------------ */
/* RConsoleHighlight — an original R-output-style panel                */
/* ------------------------------------------------------------------ */
export interface RLine {
  text: string;
  id?: string;
}
export const RConsoleHighlight: React.FC<{ lines: RLine[]; highlight: string[]; notes?: Record<string, string>; width: number; fontSize?: number; title?: string; t?: number }> = ({ lines, highlight, notes = {}, width, fontSize = 23, title, t = 1 }) => (
  <div style={{ width, fontFamily: MONO, background: "#0B0F1A", border: `2px solid ${C.line}`, borderRadius: 14, padding: "14px 18px", boxSizing: "border-box" }}>
    {title && <div style={{ fontFamily: FONT, fontSize: 20, color: C.dim, marginBottom: 8, letterSpacing: 1 }}>{title}</div>}
    {lines.map((l, i) => {
      const on = l.id !== undefined && highlight.includes(l.id);
      return (
        <div key={i} style={{ position: "relative", whiteSpace: "pre", fontSize, lineHeight: 1.45, color: on ? C.bg : C.text, background: on ? `rgba(255,224,102,${0.92 * t})` : undefined, borderRadius: 4, padding: "0 6px" }}>
          {l.text || " "}
        </div>
      );
    })}
    {highlight.some((h) => notes[h]) && (
      <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 4 }}>
        {highlight
          .filter((h) => notes[h])
          .map((h) => (
            <div key={h} style={{ fontFamily: FONT, fontSize: 24, color: C.yellow, fontWeight: 700 }}>
              ▸ {lines.find((l) => l.id === h)?.text.trim().split(/\s+/)[0] ?? h}: {notes[h]}
            </div>
          ))}
      </div>
    )}
  </div>
);

/* ------------------------------------------------------------------ */
/* DummyVariableSwitch — category indicators toggling 0/1             */
/* ------------------------------------------------------------------ */
export const DummyVariableSwitch: React.FC<{ items: { name: string; coef: number; on: boolean; ref?: boolean }[]; width: number; unit?: string; base?: number; baseLabel?: string; t?: number }> = ({ items, width, unit = "", base, baseLabel, t = 1 }) => (
  <div style={{ width, fontFamily: FONT, display: "flex", flexDirection: "column", gap: 8 }}>
    {base !== undefined && (
      <div style={{ fontSize: 26, color: C.muted, marginBottom: 4 }}>
        {baseLabel ?? "intercept"} <b style={{ color: C.text, fontFamily: MONO }}>{base.toFixed(2)}</b>
      </div>
    )}
    {items.map((it) => (
      <div key={it.name} style={{ display: "flex", alignItems: "center", gap: 14, padding: "8px 14px", borderRadius: 12, background: it.on ? "rgba(197,155,255,0.18)" : C.panel, border: `2px solid ${it.on ? C.review : C.line}`, opacity: it.ref ? 0.75 : 1 }}>
        <div style={{ width: 54, height: 30, borderRadius: 15, background: it.on ? C.review : C.panel2, position: "relative" }}>
          <div style={{ position: "absolute", top: 3, left: it.on ? 27 * t + 3 : 3, width: 24, height: 24, borderRadius: 12, background: "#fff" }} />
        </div>
        <div style={{ fontFamily: MONO, fontSize: 26, color: it.on ? C.review : C.dim, width: 30 }}>{it.ref ? "–" : it.on ? 1 : 0}</div>
        <div style={{ flex: 1, fontSize: 26, color: C.text, fontWeight: 700 }}>
          {it.name} {it.ref && <span style={{ color: C.muted, fontWeight: 600 }}>(reference: all indicators 0)</span>}
        </div>
        {!it.ref && it.coef !== 0 && (
          <div style={{ fontFamily: MONO, fontSize: 26, color: it.coef >= 0 ? C.soccer : C.danger }}>
            {it.coef >= 0 ? "+" : "−"}
            {Math.abs(it.coef).toFixed(2)}
            {unit}
          </div>
        )}
      </div>
    ))}
  </div>
);

/* ------------------------------------------------------------------ */
/* InteractionPlot — group lines that can be parallel or not          */
/* ------------------------------------------------------------------ */
export interface LineSpec {
  label: string;
  b0: number;
  b1: number;
  color: string;
}
export const InteractionPlot: React.FC<{ lines: LineSpec[]; xd: [number, number]; yd: [number, number]; xt: number[]; yt: number[]; xl?: string; yl?: string; width: number; height: number; t?: number; fmtY?: (v: number) => string; categorical?: string[] }> = ({ lines, xd, yd, xt, yt, xl, yl, width, height, t = 1, fmtY, categorical }) => {
  const f = frame2d(width, height, xd, yd, { l: 90, r: 210, t: 20, b: 70 });
  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      <Axes f={f} xt={categorical ? [] : xt} yt={yt} xl={xl} yl={yl} fmtY={fmtY} />
      {categorical &&
        categorical.map((c, i) => (
          <text key={c} x={f.x(xd[0] + ((xd[1] - xd[0]) * i) / (categorical.length - 1))} y={f.y0 + 34} fill={C.text} fontSize={22} textAnchor="middle" fontFamily={FONT}>
            {c}
          </text>
        ))}
      {lines.map((l, i) => {
        const xb = mix(xd[0], xd[1], t);
        return (
          <g key={l.label}>
            <line x1={f.x(xd[0])} x2={f.x(xb)} y1={f.y(l.b0 + l.b1 * xd[0])} y2={f.y(l.b0 + l.b1 * xb)} stroke={l.color} strokeWidth={6} />
            {categorical && categorical.map((_, k) => {
              const x = xd[0] + ((xd[1] - xd[0]) * k) / (categorical.length - 1);
              return x <= xb + 1e-9 ? <circle key={k} cx={f.x(x)} cy={f.y(l.b0 + l.b1 * x)} r={10} fill={l.color} /> : null;
            })}
            <text x={f.x(xd[1]) + 10} y={f.y(l.b0 + l.b1 * xd[1]) + (i ? 26 : -10)} fill={l.color} fontSize={24} fontWeight={800} fontFamily={FONT} opacity={t}>
              {l.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* LogisticCurve — bounded S-curve vs unbounded line                   */
/* ------------------------------------------------------------------ */
export const LogisticCurve: React.FC<{ b0: number; b1: number; xd: [number, number]; marker?: number; showLine?: boolean; width: number; height: number; xl?: string; target?: string; t?: number }> = ({ b0, b1, xd, marker, showLine, width, height, xl, target = "save", t = 1 }) => {
  const f = frame2d(width, height, xd, [-0.25, 1.25]);
  const p = (x: number) => 1 / (1 + Math.exp(-(b0 + b1 * x)));
  const pts = Array.from({ length: 160 }, (_, i) => xd[0] + ((xd[1] - xd[0]) * i) / 159);
  const sPath = pts.filter((x) => x <= mix(xd[0], xd[1], t)).map((x, i) => `${i ? "L" : "M"}${f.x(x)},${f.y(p(x))}`).join(" ");
  const lin = (x: number) => 0.5 + 0.125 * (b1 / 0.5) * (x - (-b0 / b1));
  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      <rect x={f.x0} y={f.y(1)} width={f.x1 - f.x0} height={f.y(0) - f.y(1)} fill="rgba(56,189,248,0.06)" />
      <Axes f={f} xt={Array.from({ length: Math.floor(xd[1] - xd[0]) / 2 + 1 }, (_, i) => xd[0] + 2 * i)} yt={[0, 0.5, 1]} xl={xl} fmtY={(v) => v.toFixed(1)} />
      <line x1={f.x0} x2={f.x1} y1={f.y(1)} y2={f.y(1)} stroke={C.dim} strokeDasharray="8 6" />
      {showLine && (
        <g>
          <line x1={f.x(xd[0])} x2={f.x(xd[1])} y1={f.y(lin(xd[0]))} y2={f.y(lin(xd[1]))} stroke={C.danger} strokeWidth={4} strokeDasharray="12 8" />
          <text x={f.x(xd[1]) - 10} y={f.y(Math.min(1.22, lin(xd[1]))) + 30} fill={C.danger} fontSize={22} textAnchor="end" fontFamily={FONT} fontWeight={700}>
            straight line escapes 0–1
          </text>
        </g>
      )}
      <path d={sPath} fill="none" stroke={C.accent} strokeWidth={6} />
      {marker !== undefined && (
        <g>
          <line x1={f.x(marker)} x2={f.x(marker)} y1={f.y0} y2={f.y(p(marker))} stroke={C.yellow} strokeDasharray="6 6" strokeWidth={3} />
          <line x1={f.x0} x2={f.x(marker)} y1={f.y(p(marker))} y2={f.y(p(marker))} stroke={C.yellow} strokeDasharray="6 6" strokeWidth={3} />
          <circle cx={f.x(marker)} cy={f.y(p(marker))} r={13} fill={C.yellow} />
          <text x={f.x(marker) + 20} y={f.y(p(marker)) + 36} fill={C.yellow} fontSize={28} fontFamily={MONO} fontWeight={700}>
            P({target}) = {p(marker).toFixed(3)}
          </text>
        </g>
      )}
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* ProbabilityBar — p and its complement 1 − p                         */
/* ------------------------------------------------------------------ */
export const ProbabilityBar: React.FC<{ p: number; target: string; other: string; width: number; t?: number }> = ({ p, target, other, width, t = 1 }) => (
  <div style={{ width, fontFamily: FONT }}>
    <div style={{ display: "flex", height: 70, borderRadius: 14, overflow: "hidden", border: `2px solid ${C.line}` }}>
      <div style={{ width: `${p * 100 * t}%`, background: C.accent, color: C.bg, fontWeight: 800, fontSize: 26, display: "flex", alignItems: "center", paddingLeft: 14, whiteSpace: "nowrap" }}>
        P({target}) = {p.toFixed(2)}
      </div>
      <div style={{ flex: 1, background: C.panel2, color: C.text, fontWeight: 800, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 14, whiteSpace: "nowrap" }}>
        P({other}) = 1 − {p.toFixed(2)} = {(1 - p).toFixed(2)}
      </div>
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* ConfusionMatrix                                                    */
/* ------------------------------------------------------------------ */
export const ConfusionMatrix: React.FC<{ labels: [string, string]; counts?: [[number | string, number | string], [number | string, number | string]]; width: number; height?: number; highlight?: "diag" | "off" | "none"; t?: number; rowTitle?: string; colTitle?: string }> = ({ labels, counts, width, height = 600, highlight = "none", t = 1, rowTitle = "ACTUAL", colTitle = "PREDICTED" }) => {
  const cell = Math.min((width - 200) / 2, 420);
  const cellH = Math.min(cell * 0.62, (height - 90) / 2 - 8);
  return (
    <div style={{ width, fontFamily: FONT, color: C.text }}>
      <div style={{ marginLeft: 200, display: "flex", textAlign: "center", fontSize: 22, color: C.muted, fontWeight: 800, letterSpacing: 1 }}>
        <div style={{ width: cell * 2 }}>{colTitle}</div>
      </div>
      <div style={{ marginLeft: 200, display: "flex", textAlign: "center", fontSize: 26, fontWeight: 800 }}>
        {labels.map((l) => (
          <div key={l} style={{ width: cell, padding: 8 }}>
            {l}
          </div>
        ))}
      </div>
      {labels.map((rl, r) => (
        <div key={rl} style={{ display: "flex", alignItems: "center" }}>
          <div style={{ width: 200, fontSize: 26, fontWeight: 800, textAlign: "right", paddingRight: 16 }}>
            <div style={{ fontSize: 18, color: C.muted, letterSpacing: 1 }}>{r === 0 ? rowTitle : ""}</div>
            {rl}
          </div>
          {labels.map((cl, c) => {
            const diag = r === c;
            const on = (highlight === "diag" && diag) || (highlight === "off" && !diag);
            return (
              <div key={cl} style={{ width: cell, height: cellH, margin: 3, borderRadius: 14, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: diag ? `rgba(74,222,128,${on ? 0.35 : 0.14})` : `rgba(255,107,107,${on ? 0.35 : 0.12})`, border: `3px solid ${on ? (diag ? C.ok : C.danger) : C.line}` }}>
                <div style={{ fontFamily: MONO, fontSize: counts && typeof counts[r][c] === "string" ? 30 : 54, fontWeight: 800, opacity: t }}>{counts ? counts[r][c] : ""}</div>
                <div style={{ fontSize: 20, color: C.muted }}>{diag ? "correct" : "error"}</div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* ANOVAGroupDots — group clusters, group means, grand mean           */
/* ------------------------------------------------------------------ */
export const ANOVAGroupDots: React.FC<{ groups: { name: string; values: number[]; color: string }[]; yd: [number, number]; yt: number[]; width: number; height: number; showMeans?: boolean; showGrand?: number; between?: boolean; within?: boolean; yl?: string; t?: number }> = ({ groups, yd, yt, width, height, showMeans, showGrand, between, within, yl, t = 1 }) => {
  const f = frame2d(width, height, [0, groups.length + 1], yd);
  const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      <Axes f={f} xt={[]} yt={yt} yl={yl} />
      {showGrand !== undefined && (
        <g>
          <line x1={f.x0} x2={f.x1} y1={f.y(showGrand)} y2={f.y(showGrand)} stroke={C.yellow} strokeWidth={3} strokeDasharray="10 8" />
          <text x={f.x1 - 6} y={f.y(showGrand) - 10} fill={C.yellow} fontSize={22} textAnchor="end" fontFamily={FONT} fontWeight={700}>
            grand mean {showGrand}
          </text>
        </g>
      )}
      {groups.map((g, gi) => {
        const cx = f.x(gi + 1);
        const m = mean(g.values);
        return (
          <g key={g.name}>
            <text x={cx} y={f.y0 + 36} fill={C.text} fontSize={24} textAnchor="middle" fontFamily={FONT} fontWeight={800}>
              {g.name}
            </text>
            {g.values.map((v, i) => (
              <circle key={i} cx={cx + (i - (g.values.length - 1) / 2) * 26} cy={f.y(v)} r={11} fill={g.color} opacity={t} />
            ))}
            {showMeans && (
              <g>
                <line x1={cx - 70} x2={cx + 70} y1={f.y(m)} y2={f.y(m)} stroke={g.color} strokeWidth={5} />
                <text x={cx + 80} y={f.y(m) + 8} fill={g.color} fontSize={24} fontFamily={MONO} fontWeight={700}>
                  {Number.isInteger(m) ? m : Math.abs(m) < 10 ? m.toFixed(3) : m.toFixed(1)}
                </text>
              </g>
            )}
            {between && showGrand !== undefined && <line x1={cx - 92} x2={cx - 92} y1={f.y(showGrand)} y2={f.y(m)} stroke={C.accent} strokeWidth={5} markerEnd="" />}
            {within && (
              <rect x={cx - 60} y={f.y(Math.max(...g.values)) - 6} width={120} height={f.y(Math.min(...g.values)) - f.y(Math.max(...g.values)) + 12} fill="none" stroke={C.exam} strokeWidth={3} rx={8} />
            )}
          </g>
        );
      })}
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* TukeyIntervalPlot                                                  */
/* ------------------------------------------------------------------ */
export const TukeyIntervalPlot: React.FC<{ rows: { pair: string; diff: number; lwr: number; upr: number; padj: string }[]; xd: [number, number]; width: number; shown?: number; t?: number }> = ({ rows, xd, width, shown = rows.length, t = 1 }) => {
  const h = 110 * rows.length + 90;
  const f = frame2d(width, h, xd, [0, rows.length + 0.5], { l: 220, r: 220, t: 20, b: 60 });
  return (
    <svg width={width} height={h} style={{ overflow: "visible" }}>
      <line x1={f.x(0)} x2={f.x(0)} y1={f.y1} y2={f.y0} stroke={C.yellow} strokeWidth={3} strokeDasharray="8 6" />
      <text x={f.x(0)} y={f.y0 + 34} fill={C.yellow} fontSize={24} textAnchor="middle" fontFamily={FONT} fontWeight={700}>
        0 (no difference)
      </text>
      {rows.slice(0, shown).map((r, i) => {
        const y = f.y(rows.length - i);
        const excl = r.lwr > 0 || r.upr < 0;
        const col = excl ? C.soccer : C.danger;
        return (
          <g key={r.pair} opacity={i === shown - 1 ? t : 1}>
            <text x={f.x0 - 20} y={y + 8} fill={C.text} fontSize={24} textAnchor="end" fontFamily={MONO} fontWeight={700}>
              {r.pair}
            </text>
            <line x1={f.x(r.lwr)} x2={f.x(r.upr)} y1={y} y2={y} stroke={col} strokeWidth={8} strokeLinecap="round" />
            <circle cx={f.x(r.diff)} cy={y} r={11} fill={C.white} />
            <text x={f.x1 + 16} y={y + 8} fill={col} fontSize={22} fontFamily={FONT} fontWeight={800}>
              {excl ? "excludes 0 → differ" : "contains 0 → not sig."}
            </text>
            <text x={f.x1 + 16} y={y + 36} fill={C.muted} fontSize={20} fontFamily={MONO}>
              p adj {r.padj}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* ControlChartZones + WesternElectricWindow                         */
/* ------------------------------------------------------------------ */
export const ControlChartZones: React.FC<{
  center: number;
  sigma: number;
  values: number[];
  shown?: number;
  width: number;
  height: number;
  window?: { start: number; end: number; color?: string; label?: string; points?: number[] };
  zoneT?: number;
  labelZones?: boolean;
  fmt?: (v: number) => string;
}> = ({ center, sigma, values, shown = values.length, width, height, window, zoneT = 1, labelZones = true, fmt = (v) => v.toFixed(2) }) => {
  const n = Math.max(values.length, 8);
  const f = frame2d(width, height, [0.5, n + 0.5], [center - 3.6 * sigma, center + 3.6 * sigma], { l: 120, r: 30, t: 20, b: 60 });
  const band = (a: number, b: number, col: string) => <rect x={f.x0} width={f.x1 - f.x0} y={f.y(center + b * sigma)} height={f.y(center + a * sigma) - f.y(center + b * sigma)} fill={col} opacity={zoneT} />;
  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      {band(2, 3, "rgba(255,107,107,0.16)")}
      {band(-3, -2, "rgba(255,107,107,0.16)")}
      {band(1, 2, "rgba(255,181,71,0.12)")}
      {band(-2, -1, "rgba(255,181,71,0.12)")}
      {band(-1, 1, "rgba(74,222,128,0.10)")}
      {[-3, -2, -1, 0, 1, 2, 3].map((k) => (
        <g key={k}>
          <line x1={f.x0} x2={f.x1} y1={f.y(center + k * sigma)} y2={f.y(center + k * sigma)} stroke={k === 0 ? C.text : Math.abs(k) === 3 ? C.danger : C.muted} strokeWidth={k === 0 ? 3 : Math.abs(k) === 3 ? 3 : 1.5} strokeDasharray={k === 0 || Math.abs(k) === 3 ? undefined : "8 8"} />
          {labelZones && (
            <text x={f.x0 - 12} y={f.y(center + k * sigma) + 7} fill={k === 0 ? C.text : Math.abs(k) === 3 ? C.danger : C.muted} fontSize={21} textAnchor="end" fontFamily={MONO}>
              {k === 0 ? `CL ${fmt(center)}` : `${k > 0 ? "+" : "−"}${Math.abs(k)}σ ${fmt(center + k * sigma)}`}
            </text>
          )}
        </g>
      ))}
      {window && (
        <rect x={f.x(window.start + 1) - 22} width={f.x(window.end + 1) - f.x(window.start + 1) + 44} y={f.y1} height={f.y0 - f.y1} fill="none" stroke={window.color ?? C.yellow} strokeWidth={4} rx={12} />
      )}
      {window?.label && (
        <text x={(f.x(window.start + 1) + f.x(window.end + 1)) / 2} y={f.y0 + 40} fill={window.color ?? C.yellow} fontSize={24} textAnchor="middle" fontFamily={FONT} fontWeight={800}>
          {window.label}
        </text>
      )}
      <path d={values.slice(0, shown).map((v, i) => `${i ? "L" : "M"}${f.x(i + 1)},${f.y(v)}`).join(" ")} fill="none" stroke={C.accent} strokeWidth={3} opacity={0.8} />
      {values.slice(0, shown).map((v, i) => {
        const hit = window?.points?.includes(i);
        return <circle key={i} cx={f.x(i + 1)} cy={f.y(v)} r={hit ? 13 : 9} fill={hit ? C.yellow : C.accent} stroke={C.bg} strokeWidth={2} />;
      })}
    </svg>
  );
};

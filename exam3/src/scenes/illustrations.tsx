/** Original soccer/teaching illustrations used inside PanelScene blocks. Hypothetical data only. */
import React from "react";
import { ease, mix } from "../lib/anim";
import { gaussian, rng } from "../lib/stats";
import { C, FONT, MONO } from "../theme";
import type { SceneCtx } from "../types";
import { Ball, Cone, Player, Stopwatch } from "../components/soccer";
import { RichText } from "../components/RichText";

/* eslint-disable @typescript-eslint/no-explicit-any */
export const Illustration: React.FC<{ name: string; cfg: Record<string, any>; width: number; height: number; ctx: SceneCtx }> = ({ name, cfg, width, height, ctx }) => {
  switch (name) {
    case "fourPanel":
      return <FourPanel width={width} height={height} hi={cfg.hi ?? -1} frame={ctx.frame} />;
    case "decisionMap":
      return <DecisionMap width={width} height={height} hi={cfg.hi ?? -1} shown={cfg.shown ?? 4} />;
    case "sliders":
      return <Sliders width={width} active={cfg.active ?? -1} frame={ctx.frame} />;
    case "diagnostics":
      return <Diagnostics width={width} height={height} hi={cfg.hi ?? -1} />;
    case "rareClass":
      return <RareClass width={width} t={ease(ctx.stepFrame, 0, 40)} />;
    case "factorial":
      return <Factorial width={width} hi={cfg.hi ?? -1} />;
    case "pipeline":
      return <Pipeline width={width} hi={cfg.hi ?? -1} labels={cfg.labels} />;
    case "keeper":
      return (
        <svg width={width} height={height}>
          <Player x={width / 2} y={height - 30} scale={Math.min(2.2, height / 200)} keeper jersey="#FF8A3D" number={1} pose={cfg.dive ? "dive" : "stand"} />
          <Ball x={width / 2 + 160} y={height / 3} r={28} rot={ctx.frame * 5} />
        </svg>
      );
    default:
      return <div style={{ color: C.danger }}>unknown illustration {name}</div>;
  }
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; on: boolean; title: string; color: string; children: React.ReactNode }> = ({ x, y, w, h, on, title, color, children }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={18} fill={on ? "rgba(27,41,71,1)" : C.panel} stroke={on ? color : C.line} strokeWidth={on ? 4 : 2} />
    <text x={x + 18} y={y + 36} fill={color} fontSize={26} fontWeight={800} fontFamily={FONT}>
      {title}
    </text>
    <g transform={`translate(${x},${y})`}>{children}</g>
  </g>
);

const FourPanel: React.FC<{ width: number; height: number; hi: number; frame: number }> = ({ width, height, hi, frame }) => {
  const w = (width - 20) / 2;
  const h = (height - 20) / 2;
  const ts = [0.41, 0.4, 0.42, 0.39, 0.4, 0.41, 0.43, 0.4, 0.42, 0.41];
  return (
    <svg width={width} height={height}>
      <Panel x={0} y={0} w={w} h={h} on={hi === 0 || hi === 9} title="Predict a NUMBER" color={C.accent}>
        <Stopwatch x={w / 2} y={h / 2 + 10} value="0.42 s" size={0.62} color={C.accent} />
      </Panel>
      <Panel x={w + 20} y={0} w={w} h={h} on={hi === 1 || hi === 9} title="Predict YES / NO" color={C.professor}>
        <g transform={`translate(${w / 2 - 110}, ${h / 2 - 20})`}>
          <rect x={0} y={0} width={100} height={70} rx={14} fill={C.ok} />
          <text x={50} y={46} fontSize={28} fontWeight={800} textAnchor="middle" fill={C.bg} fontFamily={FONT}>SAVE</text>
          <rect x={120} y={0} width={100} height={70} rx={14} fill={C.danger} />
          <text x={170} y={46} fontSize={28} fontWeight={800} textAnchor="middle" fill={C.bg} fontFamily={FONT}>MISS</text>
        </g>
      </Panel>
      <Panel x={0} y={h + 20} w={w} h={h} on={hi === 2 || hi === 9 || hi === 23} title="Compare GROUP MEANS" color={C.review}>
        {["A", "B", "C"].map((l, i) => (
          <g key={l}>
            <Cone x={w * (0.25 + 0.25 * i)} y={h * 0.72} s={1.3} />
            <text x={w * (0.25 + 0.25 * i)} y={h * 0.9} fontSize={28} fontWeight={800} textAnchor="middle" fill={C.text} fontFamily={FONT}>{l}</text>
          </g>
        ))}
      </Panel>
      <Panel x={w + 20} y={h + 20} w={w} h={h} on={hi === 3 || hi === 9 || hi === 23} title="Monitor OVER TIME" color={C.soccer}>
        <line x1={30} x2={w - 30} y1={h * 0.6} y2={h * 0.6} stroke={C.text} strokeWidth={2} />
        <path d={ts.map((v, i) => `${i ? "L" : "M"}${40 + i * ((w - 80) / 9)},${h * 0.6 - (v - 0.41) * 1800}`).join(" ")} fill="none" stroke={C.soccer} strokeWidth={4} />
        {ts.map((v, i) => (
          <circle key={i} cx={40 + i * ((w - 80) / 9)} cy={h * 0.6 - (v - 0.41) * 1800} r={6} fill={C.soccer} opacity={(frame / 8) % 10 >= i ? 1 : 0.3} />
        ))}
      </Panel>
    </svg>
  );
};

const DecisionMap: React.FC<{ width: number; height: number; hi: number; shown: number }> = ({ width, height, hi, shown }) => {
  const rows = [
    { q: "Response is a NUMBER", m: "Linear regression", c: C.accent },
    { q: "Response is YES / NO", m: "Logistic regression → probability", c: C.professor },
    { q: "Number across treatment GROUPS", m: "ANOVA (+ Tukey, two-way)", c: C.review },
    { q: "Process ordered in TIME", m: "Control chart + Western Electric", c: C.soccer },
  ];
  const rh = Math.min(130, (height - 40) / 4 - 20);
  return (
    <svg width={width} height={height}>
      <rect x={0} y={height / 2 - 60} width={260} height={120} rx={18} fill={C.panel2} stroke={C.text} strokeWidth={2} />
      <text x={130} y={height / 2 - 8} fill={C.text} fontSize={28} fontWeight={800} textAnchor="middle" fontFamily={FONT}>What are we</text>
      <text x={130} y={height / 2 + 28} fill={C.text} fontSize={28} fontWeight={800} textAnchor="middle" fontFamily={FONT}>predicting?</text>
      {rows.slice(0, shown).map((r, i) => {
        const y = 40 + i * (rh + 20);
        const on = hi === i || hi === 9;
        return (
          <g key={i}>
            <path d={`M260,${height / 2} C330,${height / 2} 330,${y + rh / 2} 400,${y + rh / 2}`} fill="none" stroke={r.c} strokeWidth={on ? 5 : 2.5} />
            <rect x={400} y={y} width={width - 400} height={rh} rx={16} fill={on ? "rgba(27,41,71,1)" : C.panel} stroke={on ? r.c : C.line} strokeWidth={on ? 4 : 2} />
            <text x={424} y={y + rh / 2 - 8} fill={C.muted} fontSize={24} fontFamily={FONT} fontWeight={700}>{r.q}</text>
            <text x={424} y={y + rh / 2 + 28} fill={r.c} fontSize={32} fontFamily={FONT} fontWeight={800}>{r.m}</text>
          </g>
        );
      })}
    </svg>
  );
};

const Sliders: React.FC<{ width: number; active: number; frame: number }> = ({ width, active, frame }) => {
  const names = ["training hours", "sleep hours", "age"];
  const base = [0.4, 0.6, 0.5];
  return (
    <div style={{ width, display: "flex", flexDirection: "column", gap: 22, fontFamily: FONT }}>
      {names.map((n, i) => {
        const moving = i === active;
        const v = moving ? 0.5 + 0.35 * Math.sin(frame / 22) : base[i];
        return (
          <div key={n}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, fontWeight: 800, color: moving ? C.accent : C.muted }}>
              <span>{n}</span>
              <span>{moving ? "changing ±1" : active >= 0 ? "held constant" : ""}</span>
            </div>
            <div style={{ height: 14, background: C.panel2, borderRadius: 7, position: "relative", marginTop: 10 }}>
              <div style={{ position: "absolute", left: `${v * 100}%`, top: -11, width: 36, height: 36, borderRadius: 18, background: moving ? C.accent : C.dim, transform: "translateX(-50%)", border: `3px solid ${C.bg}` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Diagnostics: React.FC<{ width: number; height: number; hi: number }> = ({ width, height, hi }) => {
  const w = (width - 3 * 16) / 4;
  const h = Math.min(height - 60, 300);
  const r = rng(7);
  const n = 46;
  const xs = Array.from({ length: n }, (_, i) => i / (n - 1));
  const sets = [
    { name: "random band ✓", ys: xs.map(() => gaussian(r) * 0.25), col: C.ok },
    { name: "curve ✗ (missing curvature)", ys: xs.map((x) => 1.6 * (x - 0.5) ** 2 * 4 - 0.6 + gaussian(r) * 0.12), col: C.danger },
    { name: "funnel ✗ (unequal spread)", ys: xs.map((x) => gaussian(r) * (0.05 + 0.55 * x)), col: C.danger },
  ];
  const qq = Array.from({ length: 30 }, (_, i) => {
    const q = -2 + (4 * i) / 29;
    return [q, q + (i > 25 ? (i - 25) * 0.35 : 0) + gaussian(r) * 0.05];
  });
  const box = (k: number, title: string, children: React.ReactNode) => (
    <svg key={k} width={w} height={h + 50}>
      <rect x={1} y={1} width={w - 2} height={h} rx={12} fill={hi === k ? "rgba(27,41,71,1)" : C.panel} stroke={hi === k ? C.yellow : C.line} strokeWidth={hi === k ? 4 : 2} />
      {children}
      <text x={w / 2} y={h + 34} fill={C.text} fontSize={20} textAnchor="middle" fontFamily={FONT} fontWeight={700}>
        {title}
      </text>
    </svg>
  );
  return (
    <div style={{ display: "flex", gap: 16 }}>
      {sets.map((s, k) =>
        box(
          k,
          s.name,
          <g>
            <line x1={10} x2={w - 10} y1={h / 2} y2={h / 2} stroke={C.muted} strokeDasharray="6 6" />
            {s.ys.map((y, i) => (
              <circle key={i} cx={14 + xs[i] * (w - 28)} cy={h / 2 - y * (h / 2.6)} r={4.5} fill={s.col} />
            ))}
          </g>,
        ),
      )}
      {box(
        3,
        "Normal Q-Q: tail drifts ✗",
        <g>
          <line x1={14} x2={w - 14} y1={h - 14} y2={14} stroke={C.muted} strokeDasharray="6 6" />
          {qq.map(([q, y], i) => (
            <circle key={i} cx={14 + ((q + 2) / 4) * (w - 28)} cy={h - 14 - ((y + 2) / 4) * (h - 28)} r={4.5} fill={i > 25 ? C.danger : C.accent} />
          ))}
        </g>,
      )}
    </div>
  );
};

const RareClass: React.FC<{ width: number; t: number }> = ({ width, t }) => {
  const cell = Math.min(38, width / 21);
  return (
    <div style={{ fontFamily: FONT }}>
      <svg width={cell * 20} height={cell * 5 + 10}>
        {Array.from({ length: 100 }, (_, i) => {
          const save = i % 20 === 7;
          const shown = i / 100 <= t;
          return <circle key={i} cx={cell / 2 + (i % 20) * cell} cy={cell / 2 + Math.floor(i / 20) * cell} r={cell * 0.38} fill={save ? C.ok : C.danger} opacity={shown ? (save ? 1 : 0.55) : 0.08} />;
        })}
      </svg>
      <div style={{ marginTop: 8, fontSize: 26, color: C.muted }}>
        <span style={{ color: C.danger, fontWeight: 800 }}>95 misses</span> · <span style={{ color: C.ok, fontWeight: 800 }}>5 saves</span> — “always predict miss” = 95% accuracy, 0 saves found
      </div>
    </div>
  );
};

const Factorial: React.FC<{ width: number; hi: number }> = ({ width, hi }) => {
  const methods = ["rebound", "close-range", "light"];
  const groups = ["beginner", "experienced"];
  const q = ["Factor A: method", "Factor B: experience", "A × B interaction"];
  const cw = (width - 200) / 3;
  return (
    <div style={{ fontFamily: FONT, width }}>
      <div style={{ display: "flex", marginLeft: 200 }}>
        {methods.map((m) => (
          <div key={m} style={{ width: cw, textAlign: "center", fontSize: 24, fontWeight: 800, color: hi === 0 ? C.accent : C.text }}>
            {m}
          </div>
        ))}
      </div>
      {groups.map((g) => (
        <div key={g} style={{ display: "flex", alignItems: "center", marginTop: 8 }}>
          <div style={{ width: 200, fontSize: 24, fontWeight: 800, color: hi === 1 ? C.professor : C.text }}>{g}</div>
          {methods.map((m) => (
            <div key={m} style={{ width: cw - 10, margin: 5, height: 70, borderRadius: 12, background: hi === 2 ? "rgba(197,155,255,0.25)" : C.panel, border: `2px solid ${hi === 2 ? C.review : C.line}` }} />
          ))}
        </div>
      ))}
      <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
        {q.map((s, i) => (
          <div key={s} style={{ flex: 1, padding: "10px 14px", borderRadius: 12, fontSize: 24, fontWeight: 800, background: hi === i ? "rgba(27,41,71,1)" : C.panel, border: `3px solid ${hi === i ? [C.accent, C.professor, C.review][i] : C.line}`, color: C.text }}>
            Q{i + 1} · {s}
          </div>
        ))}
      </div>
    </div>
  );
};

const Pipeline: React.FC<{ width: number; hi: number; labels?: string[] }> = ({ width, hi, labels = ["Question wording", "Model", "Equation / output", "Interpretation"] }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, width, fontFamily: FONT }}>
    {labels.map((l, i) => (
      <React.Fragment key={l}>
        <div style={{ flex: 1, padding: "18px 14px", borderRadius: 14, textAlign: "center", fontSize: 26, fontWeight: 800, color: C.text, background: hi >= i ? "rgba(27,41,71,1)" : C.panel, border: `3px solid ${hi >= i ? C.accent : C.line}` }}>{l}</div>
        {i < labels.length - 1 && <div style={{ fontSize: 34, color: C.accent }}>→</div>}
      </React.Fragment>
    ))}
  </div>
);

export { mix, MONO, RichText };

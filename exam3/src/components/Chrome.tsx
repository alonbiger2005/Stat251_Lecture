import React from "react";
import { AbsoluteFill } from "remotion";
import { ease } from "../lib/anim";
import { C, FONT, L, MODULE, Tag, TAGS, W } from "../theme";
import type { TLCaption, TLMath, Timeline } from "../types";
import { FitBox } from "./FitBox";
import { MathGroup } from "../math/MathGroup";

export const Background: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(1500px 900px at 25% 15%, ${C.bg2}, ${C.bg})` }}>
    <svg width={1920} height={1080} style={{ position: "absolute", opacity: 0.05 }}>
      {Array.from({ length: 24 }, (_, i) => (
        <line key={i} x1={i * 84} x2={i * 84} y1={0} y2={1080} stroke="#fff" strokeWidth={1} />
      ))}
    </svg>
  </AbsoluteFill>
);

export const Header: React.FC<{ chapter: number; title: string; tag: Tag }> = ({ chapter, title, tag }) => {
  const t = TAGS[tag];
  const label = `CH ${String(chapter).padStart(2, "0")} · ${title}`;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: L.headerH, display: "flex", alignItems: "center", padding: "0 56px", boxSizing: "border-box", borderBottom: `2px solid ${C.line}`, background: "rgba(10,16,32,0.8)", fontFamily: FONT, gap: 22 }}>
      <div style={{ fontSize: 21, fontWeight: 800, color: C.bg, background: C.accent, borderRadius: 8, padding: "6px 12px", letterSpacing: 1, whiteSpace: "nowrap" }}>STAT 251 · EXAM 3</div>
      <div style={{ flex: 1, minWidth: 0, color: C.text, fontSize: label.length > 56 ? 23 : 28, lineHeight: 1.12, fontWeight: 700 }}>{label}</div>
      <div style={{ fontSize: 19, color: C.muted, fontWeight: 700, letterSpacing: 1, whiteSpace: "nowrap" }}>{MODULE[chapter]}</div>
      <div style={{ fontSize: 19, fontWeight: 800, color: t.color, border: `2px solid ${t.color}`, borderRadius: 999, padding: "6px 14px", whiteSpace: "nowrap" }}>{t.label}</div>
    </div>
  );
};

/** NarrationCaption: exact script words, timed from the real narration audio. */
export const Captions: React.FC<{ captions: TLCaption[]; frame: number }> = ({ captions, frame }) => {
  let lo = 0;
  let hi = captions.length - 1;
  let found: TLCaption | null = null;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const c = captions[mid];
    if (frame < c.start) hi = mid - 1;
    else if (frame >= c.end) lo = mid + 1;
    else {
      found = c;
      break;
    }
  }
  if (!found) return null;
  const op = Math.min(ease(frame, found.start, 4), 1 - ease(frame, found.end - 4, 4));
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: L.captionTop, height: L.captionH, display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div style={{ maxWidth: 1660, background: "rgba(0,0,0,0.78)", borderRadius: 14, padding: "12px 28px", color: "#fff", fontFamily: FONT, fontSize: 40, lineHeight: 1.3, fontWeight: 600, textAlign: "center", opacity: Math.max(0.0001, op) }}>
        {found.text}
      </div>
    </div>
  );
};

export const Progress: React.FC<{ tl: Timeline; frame: number }> = ({ tl, frame }) => (
  <div style={{ position: "absolute", left: 0, bottom: 0, width: W, height: 10, background: "rgba(255,255,255,0.06)" }}>
    <div style={{ width: `${(frame / tl.durationInFrames) * 100}%`, height: 10, background: C.accent, opacity: 0.85 }} />
    {tl.chapters.map((c) => (
      <div key={c.number} style={{ position: "absolute", left: `${(c.cardStart / tl.durationInFrames) * 100}%`, top: 0, width: 3, height: 10, background: C.bg }} />
    ))}
  </div>
);

/** Right-hand panel: the script's ON-SCREEN EQUATIONS groups, newest highlighted (max 3 visible). */
export const FormulaPanel: React.FC<{ math: TLMath[]; frame: number; tag: Tag }> = ({ math, frame, tag }) => {
  const visible = math.filter((m) => frame >= m.appear);
  if (!visible.length) return null;
  const shown = visible.slice(-3);
  const accent = TAGS[tag].color;
  const per = Math.floor((L.stageBottom - L.stageTop - 20) / shown.length) - 36;
  return (
    <div style={{ position: "absolute", left: L.mathX, top: L.stageTop, width: L.mathW, height: L.stageBottom - L.stageTop, display: "flex", flexDirection: "column", justifyContent: "center", gap: 20 }}>
      {shown.map((m, i) => {
        const newest = i === shown.length - 1;
        const t = ease(frame, m.appear, 18);
        return (
          <div
            key={m.id}
            style={{
              background: newest ? "rgba(20,31,56,0.97)" : "rgba(20,31,56,0.6)",
              border: `3px solid ${newest ? accent : C.line}`,
              borderRadius: 18,
              padding: "16px 18px",
              opacity: (newest ? 1 : 0.6) * t,
              transform: `translateX(${(1 - t) * 40}px)`,
              boxShadow: newest ? `0 0 30px ${accent}33` : undefined,
            }}
          >
            <FitBox maxWidth={L.mathW - 40} maxHeight={Math.min(per, 250)} wrap={m.raw.replace(/`[^`]*`/g, "").replace(/^[^`]*:\s*`/, "`").length > 46 || m.raw.length > 110}>
              <MathGroup raw={m.raw} size={44} />
            </FitBox>
          </div>
        );
      })}
    </div>
  );
};

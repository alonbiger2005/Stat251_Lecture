import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease, rise } from "../lib/anim";
import { C, FONT, MODULE } from "../theme";
import type { TLChapter, Timeline } from "../types";
import { Ball, Player } from "./soccer";

export const fmtTime = (frames: number, fps: number) => {
  const s = Math.round(frames / fps);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export const TitleCard: React.FC<{ tl: Timeline }> = ({ tl }) => {
  const frame = useCurrentFrame();
  const half = Math.ceil(tl.chapters.length / 2);
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: C.text }}>
      <div style={{ position: "absolute", left: 90, top: 70, ...rise(frame, 0, 16) }}>
        <div style={{ fontSize: 30, fontWeight: 800, color: C.accent, letterSpacing: 3 }}>STAT 251 · EXAM 3 (FINAL) REVIEW</div>
        <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.05, marginTop: 10 }}>From Zero to Exam-Ready</div>
        <div style={{ fontSize: 32, color: C.muted, marginTop: 12 }}>Linear & logistic regression · ANOVA · process control</div>
      </div>
      <svg width={520} height={380} style={{ position: "absolute", right: 80, top: 40 }}>
        <Player x={260} y={340} scale={1.8} keeper jersey="#FF8A3D" number={1} />
        <Ball x={430 - ease(frame, 10, 60) * 40} y={130 + ease(frame, 10, 60) * 50} r={30} rot={frame * 4} />
      </svg>
      <div style={{ position: "absolute", left: 90, top: 400, display: "flex", gap: 40 }}>
        {[tl.chapters.slice(0, half), tl.chapters.slice(half)].map((col, ci) => (
          <div key={ci} style={{ width: 820, display: "flex", flexDirection: "column", gap: 8 }}>
            {col.map((c, i) => (
              <div key={c.number} style={{ display: "flex", gap: 16, fontSize: 22, background: C.panel, borderRadius: 8, padding: "6px 12px", ...rise(frame, 8 + (ci * half + i) * 2, 12, 10) }}>
                <span style={{ width: 66, fontFamily: "'JetBrains Mono', monospace", color: C.accent, fontWeight: 700 }}>{fmtTime(c.cardStart, tl.fps)}</span>
                <span style={{ width: 80, fontWeight: 800, color: C.muted, whiteSpace: "nowrap" }}>CH {String(c.number).padStart(2, "0")}</span>
                <span style={{ flex: 1, fontWeight: 600 }}>{c.title}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** ChapterCard — short (≈1.6 s) title card between chapters. */
export const ChapterCard: React.FC<{ ch: TLChapter; tl: Timeline }> = ({ ch, tl }) => {
  const frame = useCurrentFrame();
  const dur = ch.cardEnd - ch.cardStart;
  const out = 1 - ease(frame, dur - 6, 6);
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: C.text, opacity: out, background: `linear-gradient(90deg, ${C.bg} 30%, ${C.bg2})` }}>
      <div style={{ position: "absolute", left: 130, top: 360, width: 1600 }}>
        <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: 4, color: C.accent, ...rise(frame, 0, 10) }}>
          CHAPTER {String(ch.number).padStart(2, "0")} <span style={{ color: C.muted, fontSize: 24, marginLeft: 18 }}>{MODULE[ch.number]}</span>
        </div>
        <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.08, marginTop: 16, ...rise(frame, 3, 12) }}>{ch.title}</div>
        <div style={{ width: 240 * ease(frame, 4, 16), height: 8, background: C.accent, borderRadius: 4, marginTop: 28 }} />
        <div style={{ fontSize: 24, color: C.muted, marginTop: 20, fontFamily: "'JetBrains Mono', monospace" }}>{fmtTime(ch.cardStart, tl.fps)}</div>
      </div>
    </AbsoluteFill>
  );
};

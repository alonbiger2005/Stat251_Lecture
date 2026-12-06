import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Background, Captions, FormulaPanel, Header, Progress } from "./components/Chrome";
import { ChapterCard, TitleCard } from "./components/Cards";
import { ease } from "./lib/anim";
import { PanelScene } from "./scenes/PanelScene";
import { STORYBOARD } from "./storyboard";
import { C, FONT, L } from "./theme";
import type { SceneCtx, Timeline, TLScene } from "./types";
import timelineJson from "./data/timeline.json";

export const timeline = timelineJson as unknown as Timeline;
const defs = new Map(STORYBOARD.map((d) => [d.id, d]));
const chapterTitle = new Map(timeline.chapters.map((c) => [c.number, c.title]));

const SceneHost: React.FC<{ scene: TLScene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const def = defs.get(scene.id)!;
  let step = 0;
  for (let k = 0; k < scene.beatStarts.length; k++) if (frame >= scene.beatStarts[k]) step = k;
  const split = scene.math.length > 0;
  const width = split ? L.visualWSplit : L.visualWFull;
  const height = L.stageBottom - L.stageTop;
  const stepStart = (k: number) => scene.beatStarts[Math.min(k, scene.beatStarts.length - 1)] ?? 0;
  const ctx: SceneCtx = { frame, step, stepFrame: frame - stepStart(step), stepStart, width, height, scene, at: (k, dur = 18, delay = 0) => ease(frame, stepStart(k) + delay, dur) };
  const fade = Math.min(ease(frame, 0, 8), 1 - ease(frame, scene.end - scene.start - 6, 6));
  return (
    <AbsoluteFill style={{ opacity: fade, fontFamily: FONT }}>
      <Header chapter={scene.chapter} title={chapterTitle.get(scene.chapter) ?? ""} tag={scene.tag} />
      {(scene.tag === "professor" || scene.tag === "review") && (
        <div style={{ position: "absolute", left: L.visualX - 18, top: L.stageTop - 14, width: width + 36, height: height + 28, border: `4px solid ${scene.tag === "professor" ? C.professor : C.review}`, borderRadius: 22 }}>
          <div style={{ position: "absolute", right: 16, bottom: -2, transform: "translateY(50%)", background: C.bg, color: scene.tag === "professor" ? C.professor : C.review, fontSize: 18, fontWeight: 800, padding: "2px 10px", letterSpacing: 1 }}>
            {scene.tag === "professor" ? "COURSE NUMBERS — UNCHANGED" : "SUPPLIED FINAL REVIEW R FILE — UNCHANGED"}
          </div>
        </div>
      )}
      <div style={{ position: "absolute", left: L.visualX, top: L.stageTop, width, height }}>
        <PanelScene ctx={ctx} props={def.props} />
      </div>
      {split && <FormulaPanel math={scene.math} frame={frame} tag={scene.tag} />}
    </AbsoluteFill>
  );
};

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    const faces = ["KaTeX_Main", "KaTeX_Math", "KaTeX_AMS", "KaTeX_Size1", "KaTeX_Size2", "KaTeX_Size3", "KaTeX_Size4", "Inter", "JetBrains Mono"];
    Promise.all(faces.flatMap((f) => [`40px ${f}`, `italic 40px ${f}`, `bold 40px ${f}`].map((s) => document.fonts.load(s).catch(() => []))))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);
  const tl = timeline;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Background />
      <Audio src={staticFile(tl.audioFile)} />
      <Sequence from={0} durationInFrames={tl.titleFrames} name="Title">
        <TitleCard tl={tl} />
      </Sequence>
      {tl.chapters.map((c) => (
        <Sequence key={c.number} from={c.cardStart} durationInFrames={c.cardEnd - c.cardStart} name={`Card ${c.number}`}>
          <ChapterCard ch={c} tl={tl} />
        </Sequence>
      ))}
      {tl.scenes.map((sc) => (
        <Sequence key={sc.id} from={sc.start} durationInFrames={sc.end - sc.start} name={sc.id}>
          <SceneHost scene={sc} />
        </Sequence>
      ))}
      <Captions captions={tl.captions} frame={frame} />
      <Progress tl={tl} frame={frame} />
    </AbsoluteFill>
  );
};

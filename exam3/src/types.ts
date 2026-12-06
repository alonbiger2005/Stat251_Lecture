import type { Tag } from "./theme";

export interface TLCaption {
  text: string;
  start: number;
  end: number;
  sentenceId: string;
}
export interface TLSentence {
  id: string; // c02p3s1
  label: string; // p3.1 (within chapter)
  chapter: number;
  start: number; // audio start frame
  end: number; // audio end frame
  display: string;
}
export interface TLMath {
  id: string; // c02m3
  raw: string;
  appear: number; // frame relative to scene start
  sourceLine: number;
}
export interface TLScene {
  id: string;
  type: string;
  tag: Tag;
  chapter: number;
  start: number;
  end: number;
  beatStarts: number[]; // relative frames, one per beat
  beatLabels: string[];
  math: TLMath[];
  paragraphs: string[];
}
export interface TLChapter {
  number: number;
  title: string;
  cardStart: number;
  cardEnd: number;
  end: number;
}
export interface Timeline {
  fps: number;
  width: number;
  height: number;
  durationInFrames: number;
  titleFrames: number;
  chapters: TLChapter[];
  scenes: TLScene[];
  sentences: TLSentence[];
  captions: TLCaption[];
  audioFile: string;
  narration: { provider: string; voice: string; speed: number };
}

export interface SceneCtx {
  frame: number;
  step: number; // current beat index
  stepFrame: number;
  stepStart: (k: number) => number;
  width: number;
  height: number;
  scene: TLScene;
  at: (k: number, dur?: number, delay?: number) => number;
}

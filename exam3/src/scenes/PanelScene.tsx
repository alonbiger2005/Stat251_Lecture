/**
 * PanelScene — a data-driven scene. A scene is a heading plus a row/column of blocks.
 * Every block has per-beat configs (sparse array, each beat inherits the previous one);
 * numeric fields tween automatically from one beat to the next, so a sentence boundary
 * becomes a visible change (line draws in, residual appears, indicator flips, …).
 */
import React from "react";
import { ease, rise } from "../lib/anim";
import { C, FONT, MONO } from "../theme";
import type { SceneCtx } from "../types";
import { ANOVAGroupDots, ConfusionMatrix, ControlChartZones, DummyVariableSwitch, EquationStep, InteractionPlot, LinearPlot, LogisticCurve, ModelErrorComparison, ProbabilityBar, RConsoleHighlight, ShareBar, TukeyIntervalPlot } from "../components/stat";
import { RichText } from "../components/RichText";
import { FitBox } from "../components/FitBox";
import { Heading } from "./generic";
import { Illustration } from "./illustrations";

export type BlockKind =
  | "linear"
  | "equation"
  | "r"
  | "bars"
  | "share"
  | "dummy"
  | "interaction"
  | "logistic"
  | "prob"
  | "confusion"
  | "anova"
  | "tukey"
  | "control"
  | "cards"
  | "list"
  | "text"
  | "illustration";

export interface Block {
  kind: BlockKind;
  at?: number; // first beat it is visible
  until?: number; // hidden from this beat on
  flex?: number;
  cfg: (Record<string, unknown> | undefined)[];
}
export interface PanelProps {
  titles?: (string | undefined)[];
  layout?: "row" | "col";
  blocks: Block[];
  gap?: number;
}

const merge = (arr: (Record<string, unknown> | undefined)[], k: number) => {
  let cur: Record<string, unknown> = {};
  for (let i = 0; i <= Math.min(k, arr.length - 1); i++) if (arr[i]) cur = { ...cur, ...arr[i] };
  return cur;
};
/** tween numeric top-level fields prev → cur */
const tween = (prev: Record<string, unknown>, cur: Record<string, unknown>, t: number) => {
  const out: Record<string, unknown> = { ...cur };
  for (const [k, v] of Object.entries(cur)) {
    const p = prev[k];
    if (typeof v === "number" && typeof p === "number" && p !== v) out[k] = p + (v - p) * t;
  }
  return out;
};

export const PanelScene: React.FC<{ ctx: SceneCtx; props: PanelProps }> = ({ ctx, props }) => {
  const gap = props.gap ?? 24;
  const titleH = props.titles ? 76 : 0;
  const row = (props.layout ?? "row") === "row";
  const live = props.blocks.filter((b) => b.until === undefined || ctx.step < b.until);
  const total = live.reduce((a, b) => a + (b.flex ?? 1), 0);
  const availW = ctx.width - (row ? gap * (live.length - 1) : 0);
  const availH = ctx.height - titleH - (row ? 0 : gap * (live.length - 1));
  const t = ease(ctx.stepFrame, 0, 24);
  return (
    <div style={{ width: ctx.width, height: ctx.height, fontFamily: FONT }}>
      <Heading ctx={ctx} titles={props.titles} />
      <div style={{ display: "flex", flexDirection: row ? "row" : "column", gap, alignItems: row ? "flex-start" : "stretch" }}>
        {live.map((b, i) => {
          const w = row ? (availW * (b.flex ?? 1)) / total : ctx.width;
          const h = row ? availH : (availH * (b.flex ?? 1)) / total;
          const at = b.at ?? 0;
          const visible = ctx.step >= at && (b.until === undefined || ctx.step < b.until);
          const appear = at === ctx.step ? ease(ctx.stepFrame, 2, 18) : 1;
          const cur = merge(b.cfg, ctx.step);
          const prev = ctx.step > 0 ? merge(b.cfg, ctx.step - 1) : cur;
          const cfg = ctx.step > at ? tween(prev, cur, t) : cur;
          return (
            <div key={i} style={{ width: w, height: h, opacity: visible ? appear : 0, transform: `translateY(${(1 - appear) * 16}px)`, overflow: "visible" }}>
              {visible && <BlockView kind={b.kind} cfg={cfg} width={w} height={h} ctx={ctx} t={t} isNew={at === ctx.step || cfgChanged(prev, cur)} />}
            </div>
          );
        })}
      </div>
    </div>
  );
};
const cfgChanged = (a: Record<string, unknown>, b: Record<string, unknown>) => JSON.stringify(a) !== JSON.stringify(b);

/* eslint-disable @typescript-eslint/no-explicit-any */
const BlockView: React.FC<{ kind: BlockKind; cfg: Record<string, any>; width: number; height: number; ctx: SceneCtx; t: number; isNew: boolean }> = ({ kind, cfg, width, height, ctx, t, isNew }) => {
  const tt = isNew ? t : 1;
  switch (kind) {
    case "linear":
      return (
        <div>
          {cfg.caption && <RichText text={cfg.caption} size={26} color={cfg.captionColor ?? C.muted} />}
          <LinearPlot cfg={cfg as any} width={width} height={height - (cfg.caption ? 44 : 0)} />
        </div>
      );
    case "equation":
      return <EquationStep lines={cfg.lines} step={ctx.step} stepFrame={ctx.stepFrame} size={cfg.size ?? 46} width={width} />;
    case "r":
      return <RConsoleHighlight lines={cfg.lines} highlight={cfg.highlight ?? []} notes={cfg.notes} width={width} fontSize={cfg.fontSize ?? 23} title={cfg.title} t={tt} />;
    case "bars":
      return <ModelErrorComparison rows={cfg.rows} max={cfg.max} width={width} t={cfg.grow ?? 1} title={cfg.title} />;
    case "share":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {(cfg.bars as any[]).map((b, i) => (
            <div key={i}>
              {b.title && <RichText text={b.title} size={26} color={C.text} style={{ fontWeight: 700 }} />}
              <ShareBar share={b.share} width={width} leftLabel={b.left} rightLabel={b.right} color={b.color} t={b.grow ?? 1} />
            </div>
          ))}
        </div>
      );
    case "dummy":
      return <DummyVariableSwitch items={cfg.items} width={width} unit={cfg.unit} base={cfg.base} baseLabel={cfg.baseLabel} t={tt} />;
    case "interaction":
      return <InteractionPlot {...(cfg as any)} width={width} height={height} />;
    case "logistic":
      return <LogisticCurve {...(cfg as any)} width={width} height={height} />;
    case "prob":
      return (
        <div>
          {cfg.title && <RichText text={cfg.title} size={26} color={C.muted} />}
          <ProbabilityBar p={cfg.p} target={cfg.target} other={cfg.other} width={width} t={cfg.grow ?? 1} />
        </div>
      );
    case "confusion":
      return <ConfusionMatrix labels={cfg.labels} counts={cfg.counts} width={width} height={height} highlight={cfg.highlight} t={cfg.countsT ?? 1} />;
    case "anova":
      return <ANOVAGroupDots {...(cfg as any)} width={width} height={height} />;
    case "tukey":
      return <TukeyIntervalPlot rows={cfg.rows} xd={cfg.xd} width={width} shown={cfg.shown} t={tt} />;
    case "control":
      return <ControlChartZones {...(cfg as any)} shown={cfg.shown === undefined ? undefined : Math.round(cfg.shown)} width={width} height={height} />;
    case "cards": {
      const cols = cfg.cols ?? 2;
      const items = cfg.items as { title: string; body?: string; color?: string; at?: number; hi?: number[] }[];
      const cw = (width - 16 * (cols - 1)) / cols;
      return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
          {items
            .filter((c) => ctx.step >= (c.at ?? 0))
            .map((c, i) => {
              const hi = c.hi?.includes(ctx.step);
              const col = c.color ?? C.accent;
              const ap = (c.at ?? 0) === ctx.step ? ease(ctx.stepFrame, 2, 16) : 1;
              return (
                <div key={i} style={{ width: cw, minHeight: cfg.minH ?? 120, boxSizing: "border-box", padding: "14px 18px", borderRadius: 16, background: hi ? "rgba(27,41,71,1)" : C.panel, border: `3px solid ${hi ? col : C.line}`, opacity: ap, transform: `translateY(${(1 - ap) * 14}px)`, boxShadow: hi ? `0 0 26px ${col}44` : undefined }}>
                  <RichText text={c.title} size={cfg.titleSize ?? 30} color={hi || !cfg.dim ? C.text : C.muted} style={{ fontWeight: 800 }} />
                  {c.body && (
                    <div style={{ marginTop: 6 }}>
                      <RichText text={c.body} size={cfg.bodySize ?? 25} color={C.muted} />
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      );
    }
    case "list": {
      const items = cfg.items as { text: string; at: number; color?: string; sub?: string }[];
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {items
            .filter((it) => ctx.step >= it.at)
            .map((it, i, arr) => {
              const cur = it.at === ctx.step || (cfg.allHi ?? false);
              const ap = it.at === ctx.step ? rise(ctx.stepFrame, 2, 14) : {};
              const col = it.color ?? C.accent;
              return (
                <div key={i} style={{ display: "flex", gap: 16, alignItems: "center", padding: "10px 16px", borderRadius: 14, background: cur ? "rgba(27,41,71,1)" : "rgba(20,31,56,0.7)", border: `3px solid ${cur ? col : "transparent"}`, opacity: cur || i === arr.length - 1 ? 1 : 0.72, ...ap }}>
                  {cfg.numbered !== false && <div style={{ minWidth: 46, height: 46, borderRadius: 23, background: cur ? col : C.panel2, color: cur ? C.bg : C.text, fontWeight: 900, fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>}
                  <div>
                    <RichText text={it.text} size={cfg.size ?? 30} color={C.text} style={{ fontWeight: 700 }} />
                    {it.sub && (
                      <div>
                        <RichText text={it.sub} size={(cfg.size ?? 30) * 0.8} color={C.muted} />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      );
    }
    case "text":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, ...(cfg.box ? { background: C.panel, border: `3px solid ${cfg.color ?? C.accent}`, borderRadius: 16, padding: "16px 20px" } : {}) }}>
          {(cfg.lines as (string | { tex: string; color?: string })[]).map((l, i) =>
            typeof l === "string" ? (
              <RichText key={i} text={l} size={cfg.size ?? 30} color={cfg.color ?? C.text} style={{ fontWeight: cfg.bold ? 800 : 500 }} />
            ) : (
              <FitBox key={i} maxWidth={width - (cfg.box ? 44 : 0)} maxHeight={140} align={cfg.align ?? "left"}>
                <span style={{ fontFamily: MONO }}>
                  <RichText text={`$\\displaystyle ${l.tex}$`} size={cfg.texSize ?? 44} color={l.color ?? C.text} />
                </span>
              </FitBox>
            ),
          )}
        </div>
      );
    case "illustration":
      return <Illustration name={cfg.name} cfg={cfg} width={width} height={height} ctx={ctx} />;
  }
};

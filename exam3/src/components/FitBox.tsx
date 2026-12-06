import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { continueRender, delayRender } from "remotion";

/** Scales its content DOWN (never up) to fit maxWidth × maxHeight; re-measures after fonts load. */
export const FitBox: React.FC<{ maxWidth: number; maxHeight?: number; align?: "left" | "center"; wrap?: boolean; children: React.ReactNode }> = ({ maxWidth, maxHeight = 400, align = "center", wrap = false, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    setNat((p) => (p && Math.abs(p.w - w) < 0.5 && Math.abs(p.h - h) < 0.5 ? p : { w, h }));
  }, []);
  useLayoutEffect(measure);
  useEffect(() => {
    if (document.fonts.status === "loaded") return;
    const handle = delayRender("FitBox fonts");
    document.fonts.ready.then(() => {
      measure();
      continueRender(handle);
    });
  }, [measure]);
  const scale = nat ? Math.min(1, maxWidth / Math.max(1, nat.w), maxHeight / Math.max(1, nat.h)) : 1;
  return (
    <div style={{ width: maxWidth, height: nat ? nat.h * scale : undefined, display: "flex", justifyContent: align === "center" ? "center" : "flex-start" }}>
      <div style={{ width: nat ? nat.w * scale : undefined, height: nat ? nat.h * scale : undefined, position: "relative" }}>
        <div
          ref={ref}
          style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `scale(${scale})`, display: "inline-block", whiteSpace: wrap ? "normal" : "nowrap", width: wrap ? maxWidth : undefined, textAlign: align, visibility: nat ? "visible" : "hidden" }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

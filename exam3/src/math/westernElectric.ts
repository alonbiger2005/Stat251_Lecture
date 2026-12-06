/**
 * Western Electric rules for an individuals control chart (time-ordered observations).
 * "Beyond" is STRICT (a point exactly on a zone boundary does not count).
 * Windows are CONSECUTIVE observations; rules 2–4 require the SAME side of the center line.
 */
export interface Zones {
  center: number;
  sigma: number;
}
export interface Violation {
  rule: 1 | 2 | 3 | 4;
  start: number; // index of first point in the window
  end: number; // index of last point in the window (inclusive)
  points: number[]; // indices that satisfy the condition
  side: "above" | "below";
}

const EPS = 1e-12;
const zScore = (x: number, z: Zones) => (x - z.center) / z.sigma;

export function rule1(xs: number[], z: Zones): Violation[] {
  const out: Violation[] = [];
  xs.forEach((x, i) => {
    const s = zScore(x, z);
    if (Math.abs(s) > 3 + EPS) out.push({ rule: 1, start: i, end: i, points: [i], side: s > 0 ? "above" : "below" });
  });
  return out;
}

function kOfN(xs: number[], z: Zones, rule: 2 | 3, k: number, n: number, limit: number): Violation[] {
  const out: Violation[] = [];
  for (let i = 0; i + n <= xs.length; i++) {
    for (const side of ["above", "below"] as const) {
      const pts: number[] = [];
      for (let j = i; j < i + n; j++) {
        const s = zScore(xs[j], z);
        if (side === "above" ? s > limit + EPS : s < -limit - EPS) pts.push(j);
      }
      if (pts.length >= k) out.push({ rule, start: i, end: i + n - 1, points: pts, side });
    }
  }
  return out;
}
export const rule2 = (xs: number[], z: Zones) => kOfN(xs, z, 2, 2, 3, 2);
export const rule3 = (xs: number[], z: Zones) => kOfN(xs, z, 3, 4, 5, 1);

export function rule4(xs: number[], z: Zones): Violation[] {
  const out: Violation[] = [];
  for (let i = 0; i + 8 <= xs.length; i++) {
    const win = xs.slice(i, i + 8).map((x) => zScore(x, z));
    if (win.every((s) => s > EPS)) out.push({ rule: 4, start: i, end: i + 7, points: win.map((_, j) => i + j), side: "above" });
    else if (win.every((s) => s < -EPS)) out.push({ rule: 4, start: i, end: i + 7, points: win.map((_, j) => i + j), side: "below" });
  }
  return out;
}

export const allRules = (xs: number[], z: Zones) => [...rule1(xs, z), ...rule2(xs, z), ...rule3(xs, z), ...rule4(xs, z)];

/** Moving-range estimate used in class: MR_i = |x_i − x_{i−1}|, σ̂ = MR̄ / 1.128. */
export function movingRangeSigma(xs: number[]): { mr: number[]; mrBar: number; sigmaHat: number; mean: number } {
  const mr = xs.slice(1).map((x, i) => Math.abs(x - xs[i]));
  const mrBar = mr.reduce((a, b) => a + b, 0) / mr.length;
  return { mr, mrBar, sigmaHat: mrBar / 1.128, mean: xs.reduce((a, b) => a + b, 0) / xs.length };
}

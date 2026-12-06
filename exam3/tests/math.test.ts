/** Required numeric checks (master prompt) — computed independently. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { regIncBeta } from "../src/lib/stats.ts";

const close = (a: number, b: number, tol = 1e-9, m = "") => assert.ok(Math.abs(a - b) <= tol, `${m} ${a} vs ${b}`);
const Fp = (F: number, d1: number, d2: number) => regIncBeta(d2 / (d2 + d1 * F), d2 / 2, d1 / 2);

test("parent ages", () => {
  close(7.3669 + 0.8837 * 50, 51.5519);
  close(7.3669 + 0.8837 * 40, 42.7149);
});
test("study-guide GPA prediction and residual", () => {
  close(0.46841 * 4, 1.87364);
  close(1.53399 + 0.46841 * 4, 3.40763);
  close(3.5 - (1.53399 + 0.46841 * 4), 0.09237);
});
test("multiple regression HSGPA 4, ACT 28", () => {
  close(0.4155 * 4, 1.662);
  close(0.0236 * 28, 0.6608);
  close(1.1128 + 0.4155 * 4 + 0.0236 * 28, 3.4356);
});
test("Airbnb Manhattan intercept", () => close(139.63 + 87.45, 227.08));
test("salary interaction model", () => {
  const y = 2841.525 + 149.52 * 4 + 38.234 * 2 - 6.175 * 4 * 2;
  close(y, 3466.673, 1e-6);
  close(3500 - y, 33.327, 1e-6);
  close(149.52 * 4, 598.08);
  close(38.234 * 2, 76.468);
  close(6.175 * 8, 49.4);
});
test("soccer interaction slopes", () => close(-0.02 + 0.015, -0.005));
test("logistic probabilities", () => {
  close(1 / (1 + Math.exp(-0)), 0.5);
  close(1 / (1 + Math.exp(-1)), 0.7310586, 1e-7);
  close(1 / (1 + Math.exp(2)), 0.119, 5e-4);
  close(Math.exp(0.5), 1.6487, 1e-4);
});
test("classification counts", () => {
  close(66 / 93, 0.709677, 1e-6);
  close(27 / 93, 0.290323, 1e-6);
  close(61 / 93, 0.655914, 1e-6);
  assert.equal(51 + 15, 66);
  assert.equal(93 - 66, 27);
});
test("concrete one-way ANOVA", () => {
  const g = [[48, 50, 49], [41, 40, 42], [32, 34, 33]];
  const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
  const grand = mean(g.flat());
  assert.equal(grand, 41);
  const ssg = g.reduce((a, x) => a + x.length * (mean(x) - grand) ** 2, 0);
  const sse = g.reduce((a, x) => a + x.reduce((b, v) => b + (v - mean(x)) ** 2, 0), 0);
  assert.equal(ssg, 384);
  assert.equal(sse, 6);
  const F = ssg / 2 / (sse / 6);
  assert.equal(F, 192);
  close(Fp(F, 2, 6), 3.64133e-6, 5e-11);
});
test("R² percentages", () => {
  close(1 - 0.6859, 0.3141);
  close(0.828 ** 2, 0.6856, 1e-3);
});
test("moving-range example", () => {
  const x = [0.41, 0.39, 0.42, 0.4, 0.43, 0.41];
  const mr = x.slice(1).map((v, i) => Math.abs(v - x[i]));
  close(mr.reduce((a, b) => a + b, 0) / mr.length, 0.024, 1e-12);
  close(0.024 / 1.128, 0.0213, 5e-5);
  close(0.41 + 3 * (0.024 / 1.128), 0.474, 1e-3);
  close(0.41 - 3 * (0.024 / 1.128), 0.346, 1e-3);
});

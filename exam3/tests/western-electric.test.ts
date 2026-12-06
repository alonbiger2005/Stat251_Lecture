/** Western Electric rules: positive and negative examples (strict thresholds, same side, consecutive). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { rule1, rule2, rule3, rule4, allRules } from "../src/math/westernElectric.ts";
import { SPC } from "../src/storyboard.ts";

const Z = { center: 0.4, sigma: 0.02 };

test("Rule 1: 0.47 beyond 0.46; exactly 0.46 is not", () => {
  assert.equal(rule1([0.4, 0.47], Z).length, 1);
  assert.equal(rule1([0.4, 0.46], Z).length, 0);
  assert.equal(rule1([0.33], Z)[0].side, "below");
});
test("Rule 2: script example 0.445, 0.415, 0.451 triggers", () => {
  const v = rule2([0.445, 0.415, 0.451], Z);
  assert.equal(v.length, 1);
  assert.deepEqual(v[0].points, [0, 2]);
});
test("Rule 2: opposite sides do not trigger; boundary 0.44 does not count", () => {
  assert.equal(rule2([0.445, 0.4, 0.355], Z).length, 0);
  assert.equal(rule2([0.44, 0.4, 0.451], Z).length, 0);
  assert.equal(rule2([0.445, 0.4, 0.4, 0.451], Z).length, 0, "not within one 3-window");
});
test("Rule 3: script example 0.425, 0.429, 0.416, 0.431, 0.427 triggers", () => {
  const v = rule3([0.425, 0.429, 0.416, 0.431, 0.427], Z);
  assert.equal(v.length, 1);
  assert.deepEqual(v[0].points, [0, 1, 3, 4]);
});
test("Rule 3: mixed sides do not trigger", () => {
  assert.equal(rule3([0.425, 0.375, 0.43, 0.371, 0.427], Z).length, 0);
  assert.equal(rule3([0.42, 0.42, 0.43, 0.43, 0.41], Z).length, 0, "0.42 exactly is not beyond");
});
test("Rule 4: eight consecutive above, within limits", () => {
  const xs = [0.401, 0.405, 0.41, 0.402, 0.415, 0.408, 0.403, 0.412];
  assert.equal(rule4(xs, Z).length, 1);
  assert.equal(rule1(xs, Z).length, 0);
});
test("Rule 4: an interruption (or a point ON the centre line) breaks the run", () => {
  assert.equal(rule4([0.401, 0.405, 0.41, 0.395, 0.415, 0.408, 0.403, 0.412], Z).length, 0);
  assert.equal(rule4([0.401, 0.405, 0.41, 0.4, 0.415, 0.408, 0.403, 0.412], Z).length, 0);
  assert.equal(rule4([0.39, 0.39, 0.39, 0.39, 0.39, 0.39, 0.39, 0.39], Z)[0].side, "below");
});
test("teaching sequences in the video trigger exactly the intended rule", () => {
  assert.equal(allRules(SPC.stable, Z).length, 0, "stable chart has no signal");
  assert.deepEqual([...new Set(allRules(SPC.rule1, Z).map((v) => v.rule))], [1]);
  assert.deepEqual([...new Set(allRules(SPC.rule2, Z).map((v) => v.rule))], [2]);
  assert.equal(rule2(SPC.rule2no, Z).length, 0, "opposite-side example is not Rule 2");
  assert.deepEqual([...new Set(allRules(SPC.rule3, Z).map((v) => v.rule))], [3]);
  assert.deepEqual([...new Set(allRules(SPC.rule4, Z).map((v) => v.rule))], [4]);
  assert.deepEqual([...new Set(allRules(SPC.rule4below, Z).map((v) => v.rule))], [4]);
  assert.equal(rule4(SPC.rule4, Z)[0].start, 3);
  assert.equal(rule4(SPC.rule4below, Z)[0].start, 3);
});

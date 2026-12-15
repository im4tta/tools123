// Verification suite for lib/decision-wheel.ts (fair landing + geometry).
// Run with: node tests/decision-wheel.test.mjs
import assert from "node:assert";
import { norm360, sliceUnderPointer, landingRotation, randomIndex, sliceColors, slicePath, labelFontSize } from "../lib/decision-wheel.ts";

let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed++;
  } catch (err) {
    console.error(`FAIL: ${name}`);
    console.error(err?.message ?? err);
    process.exitCode = 1;
  }
}

check("norm360", () => {
  assert.equal(norm360(0), 0);
  assert.equal(norm360(360), 0);
  assert.equal(norm360(-90), 270);
  assert.equal(norm360(725), 5);
});

check("slice under pointer at rest and after turns", () => {
  assert.equal(sliceUnderPointer(0, 4), 0);
  assert.equal(sliceUnderPointer(-10, 4), 0); // wheel turned back 10deg: wheel angle 10 under pointer
  assert.equal(sliceUnderPointer(10, 4), 3); // turned forward 10deg: wheel angle 350 under pointer
  assert.equal(sliceUnderPointer(90, 4), 3);
  assert.equal(sliceUnderPointer(91, 4), 2);
  assert.equal(sliceUnderPointer(1234, 1), 0);
  assert.equal(sliceUnderPointer(0, 0), -1);
});

check("landing puts the chosen slice under the pointer, always clockwise and with the full turns", () => {
  for (const count of [1, 2, 3, 5, 7, 12, 40]) {
    for (let index = 0; index < count; index++) {
      for (const from of [0, 17.5, 359.9, 7200.3, -45]) {
        for (const within of [0.15, 0.5, 0.85]) {
          const r = landingRotation(from, 6, index, count, within);
          assert.equal(sliceUnderPointer(r, count), index, `count ${count} index ${index} from ${from} within ${within}`);
          assert.ok(r - from >= 6 * 360 && r - from < 7 * 360, `turns ${r - from}`);
        }
      }
    }
  }
});

check("randomIndex stays in range, including at the edges of rand()", () => {
  assert.equal(randomIndex(5, () => 0), 0);
  assert.equal(randomIndex(5, () => 0.999999), 4);
  assert.equal(randomIndex(5, () => 1), 4);
  for (let i = 0; i < 1000; i++) {
    const n = randomIndex(7);
    assert.ok(Number.isInteger(n) && n >= 0 && n < 7);
  }
});

check("randomIndex is roughly uniform", () => {
  const counts = [0, 0, 0, 0, 0];
  for (let i = 0; i < 50000; i++) counts[randomIndex(5)]++;
  for (const c of counts) assert.ok(c > 9000 && c < 11000, `${counts}`);
});

check("slice colours never put the same colour on the first and last slice", () => {
  const palette = ["a", "b", "c", "d", "e", "f", "g", "h"];
  for (let count = 2; count <= 40; count++) {
    const colors = sliceColors(count, palette);
    assert.equal(colors.length, count);
    assert.notEqual(colors[0], colors[count - 1], `count ${count}`);
    for (let i = 1; i < count; i++) assert.notEqual(colors[i], colors[i - 1], `count ${count} at ${i}`);
  }
  assert.deepEqual(sliceColors(1, palette), ["a"]);
  assert.deepEqual(sliceColors(0, palette), []);
});

check("slice paths: a full circle for one option, wedges otherwise", () => {
  assert.match(slicePath(0, 1, 90), /^M 0 -90 A 90 90 0 1 1 0 90/);
  assert.equal(slicePath(0, 4, 100), "M 0 0 L 0.000 -100.000 A 100 100 0 0 1 100.000 -0.000 Z");
  assert.ok(slicePath(1, 2, 50).includes(" 0 0 1 "));
});

check("label font size shrinks with more options and stays readable", () => {
  assert.equal(labelFontSize(1), 13);
  assert.equal(labelFontSize(5), 13);
  assert.ok(labelFontSize(20) < 13);
  assert.equal(labelFontSize(500), 5);
});

console.log(`${passed} checks passed`);

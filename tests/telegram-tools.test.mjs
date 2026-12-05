import { test } from "node:test";
import assert from "node:assert/strict";
import { calculate, convertUnit, formatNumber, looksLikeSum, makePassword, PASSWORD_SETS } from "../lib/telegram/core.ts";

test("calculator: precedence, brackets, percent, Khmer digits, rejects junk", () => {
  assert.equal(calculate("2+3*4"), 14);
  assert.equal(calculate("(2+3)*4"), 20);
  assert.equal(calculate("2^3^2"), 512);
  assert.equal(calculate("-3 + 5"), 2);
  assert.equal(calculate("200 × 15%"), 30);
  assert.equal(calculate("200 + 10%"), 220);
  assert.equal(calculate("200 - 25%"), 150);
  assert.equal(calculate("១០ ÷ ៤"), 2.5);
  assert.equal(calculate("1,250,000 / 4000"), 312.5);
  assert.equal(calculate("2 +"), null);
  assert.equal(calculate("alert(1)"), null);
  assert.equal(calculate("1/0"), null);
});

test("looksLikeSum spots sums only", () => {
  assert.ok(looksLikeSum("12 * 3"));
  assert.ok(looksLikeSum("15% * 200"));
  assert.ok(looksLikeSum("(2+3)*4"));
  assert.ok(looksLikeSum("200 + 10%"));
  assert.ok(looksLikeSum("15%"));
  assert.ok(looksLikeSum("១០ × ៣"));
  assert.ok(!looksLikeSum("1250000"));
  assert.ok(!looksLikeSum("merge pdf"));
  assert.equal(formatNumber(0.1 + 0.2), "0.3");
});

test("unit conversion uses exact definitions", () => {
  assert.equal(convertUnit("len", "ft", "m", 10), 3.048);
  assert.equal(formatNumber(convertUnit("mass", "kg", "lb", 1)), "2.204622622");
  assert.equal(convertUnit("temp", "c", "f", 100), 212);
  assert.equal(formatNumber(convertUnit("temp", "f", "k", 32)), "273.15");
  assert.equal(convertUnit("area", "ha", "m2", 2), 20000);
  assert.equal(convertUnit("len", "ft", "kg", 1), null);
});

test("passwords have the right length and alphabet", () => {
  let seed = 0;
  const rnd = (n) => Uint8Array.from({ length: n }, () => (seed = (seed * 1103515245 + 12345) % 256));
  const p = makePassword(16, PASSWORD_SETS.s, rnd);
  assert.equal(p.length, 16);
  assert.ok([...p].every((c) => PASSWORD_SETS.s.includes(c)));
  assert.match(makePassword(6, PASSWORD_SETS.d, rnd), /^\d{6}$/);
});

// Tests for src/lib/sale.ts (holiday sale + Kindle free-day gating).
// Run with:  node --test scripts/test-sale.mjs
// All instants are America/Denver (MST, UTC-7, in Nov–Dec).

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isSaleActive,
  isKindleFreeActive,
  saleKnowledgeLines,
  kindleFreeKnowledgeLine,
  saleStateKey,
} from "../src/lib/sale.ts";

const d = (s) => new Date(`${s}-07:00`);

const OPTIONS = [
  { name: "Paperback", salePrice: "$20" },
  { name: "Hardcover Case Laminate", salePrice: "$28" },
  { name: "Hardcover w/Paper Sleeve", salePrice: "$32" },
];

// [label, instant, sale active, kindle free active]
const CASES = [
  ["before Nov 27 (Nov 26 12:00)", d("2026-11-26T12:00:00"), false, false],
  ["one second before start", d("2026-11-26T23:59:59"), false, false],
  ["Nov 27 00:00", d("2026-11-27T00:00:00"), true, true],
  ["Nov 28 23:59", d("2026-11-28T23:59:00"), true, true],
  ["Nov 28 23:59:59.999", new Date(d("2026-11-28T23:59:59").getTime() + 999), true, true],
  ["Nov 29 00:00", d("2026-11-29T00:00:00"), true, false],
  ["Dec 31 23:59:59", d("2026-12-31T23:59:59"), true, false],
  ["Jan 1 00:00", d("2027-01-01T00:00:00"), false, false],
  ["a year earlier (2025-12-01)", d("2025-12-01T12:00:00"), false, false],
];

for (const [label, now, sale, kindle] of CASES) {
  test(`${label}: sale ${sale ? "on" : "off"}, Kindle free ${kindle ? "on" : "off"}`, () => {
    assert.equal(isSaleActive(now), sale);
    assert.equal(isKindleFreeActive(now), kindle);
  });
}

test("Denver offset: Nov 27 00:00 Denver is 07:00 UTC", () => {
  assert.equal(isSaleActive(new Date("2026-11-27T06:59:59Z")), false);
  assert.equal(isSaleActive(new Date("2026-11-27T07:00:00Z")), true);
  assert.equal(isSaleActive(new Date("2027-01-01T06:59:59Z")), true);
  assert.equal(isSaleActive(new Date("2027-01-01T07:00:00Z")), false);
});

test("chat line: sale prices, end date and shipping while active", () => {
  const lines = saleKnowledgeLines(d("2026-12-10T09:00:00"), OPTIONS);
  assert.equal(lines.length, 1);
  for (const s of ["$20", "$28", "$32", "December 31", "shipping included"]) {
    assert.ok(lines[0].includes(s), `missing ${s}`);
  }
});

test("chat line: nothing outside the window", () => {
  assert.deepEqual(saleKnowledgeLines(d("2026-11-26T23:59:59"), OPTIONS), []);
  assert.deepEqual(saleKnowledgeLines(d("2027-01-01T00:00:00"), OPTIONS), []);
  assert.equal(kindleFreeKnowledgeLine(d("2026-11-29T00:00:00")), null);
  assert.ok(kindleFreeKnowledgeLine(d("2026-11-27T00:00:00")));
});

test("cache key changes at every boundary (before and after share the off key)", () => {
  const keys = [
    "2026-11-26T23:59:59",
    "2026-11-27T00:00:00",
    "2026-11-29T00:00:00",
    "2027-01-01T00:00:00",
  ].map((s) => saleStateKey(d(s)));
  assert.notEqual(keys[0], keys[1]);
  assert.notEqual(keys[1], keys[2]);
  assert.notEqual(keys[2], keys[3]);
  assert.equal(keys[0], keys[3]);
});

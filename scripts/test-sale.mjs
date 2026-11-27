// Tests for src/lib/sale.ts (holiday sale + Kindle free-day gating).
// Run with:  node --test scripts/test-sale.mjs
// Sale instants are America/Denver (MST, UTC-7). Kindle free days are
// Pacific (PST, UTC-8), as KDP runs them.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isSaleActive,
  isKindleFreeActive,
  isKindleBadgeVisible,
  saleKnowledgeLines,
  kindleFreeKnowledgeLine,
  saleStateKey,
} from "../src/lib/sale.ts";

const d = (s) => new Date(`${s}-07:00`); // Denver
const pt = (s) => new Date(`${s}-08:00`); // Pacific

const OPTIONS = [
  { name: "Paperback", salePrice: "$20" },
  { name: "Hardcover Case Laminate", salePrice: "$28" },
  { name: "Hardcover w/Paper Sleeve", salePrice: "$32" },
];

// [label, instant (Denver), sale active]
const SALE_CASES = [
  ["before Nov 27 (Nov 26 12:00)", d("2026-11-26T12:00:00"), false],
  ["one second before start", d("2026-11-26T23:59:59"), false],
  ["Nov 27 00:00", d("2026-11-27T00:00:00"), true],
  ["Nov 28 23:59", d("2026-11-28T23:59:00"), true],
  ["Nov 29 00:00", d("2026-11-29T00:00:00"), true],
  ["Dec 31 23:59:59", d("2026-12-31T23:59:59"), true],
  ["Dec 31 23:59:59.999", new Date(d("2026-12-31T23:59:59").getTime() + 999), true],
  ["Jan 1 00:00", d("2027-01-01T00:00:00"), false],
  ["a year earlier (2025-12-01)", d("2025-12-01T12:00:00"), false],
];

for (const [label, now, sale] of SALE_CASES) {
  test(`sale, ${label} Denver: ${sale ? "on" : "off"}`, () => {
    assert.equal(isSaleActive(now), sale);
  });
}

// [label, instant (Pacific), Kindle free active]
const KINDLE_CASES = [
  ["Nov 26 23:59 PST", pt("2026-11-26T23:59:00"), false],
  ["Nov 26 23:59:59 PST", pt("2026-11-26T23:59:59"), false],
  ["Nov 27 00:00 PST", pt("2026-11-27T00:00:00"), true],
  ["Nov 28 23:59:59 PST", pt("2026-11-28T23:59:59"), true],
  ["Nov 29 00:00 PST", pt("2026-11-29T00:00:00"), false],
];

for (const [label, now, on] of KINDLE_CASES) {
  test(`Kindle free, ${label}: ${on ? "on" : "off"}`, () => {
    assert.equal(isKindleFreeActive(now), on);
    // Badge = date window AND admin switch.
    assert.equal(isKindleBadgeVisible(now, true), on);
    assert.equal(isKindleBadgeVisible(now, false), false);
  });
}

test("Kindle window is Pacific: Nov 27 00:00 Denver (= Nov 26 23:00 PST) is still off", () => {
  assert.equal(isKindleFreeActive(d("2026-11-27T00:00:00")), false);
  assert.equal(isKindleFreeActive(d("2026-11-27T01:00:00")), true);
  assert.equal(isKindleFreeActive(d("2026-11-29T00:59:59")), true);
  assert.equal(isKindleFreeActive(d("2026-11-29T01:00:00")), false);
});

test("admin badge switch off inside the window hides the badge", () => {
  assert.equal(isKindleBadgeVisible(pt("2026-11-27T12:00:00"), false), false);
  assert.equal(isKindleBadgeVisible(pt("2026-11-27T12:00:00"), true), true);
});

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
  assert.equal(kindleFreeKnowledgeLine(pt("2026-11-29T00:00:00")), null);
  assert.ok(kindleFreeKnowledgeLine(pt("2026-11-27T00:00:00")));
});

test("cache key changes at every boundary (before and after share the off key)", () => {
  const keys = [
    d("2026-11-26T23:59:59"), // nothing
    pt("2026-11-27T00:00:00"), // sale + Kindle
    pt("2026-11-29T00:00:00"), // sale only
    d("2027-01-01T00:00:00"), // nothing
  ].map((t) => saleStateKey(t));
  assert.notEqual(keys[0], keys[1]);
  assert.notEqual(keys[1], keys[2]);
  assert.notEqual(keys[2], keys[3]);
  assert.equal(keys[0], keys[3]);
});

// ---- Site settings parsing (src/lib/siteSettings.ts): failsafe fallbacks.
import {
  parseSiteSettings,
  parseSettingsResponse,
  FALLBACK_SETTINGS,
} from "../src/lib/siteSettings.ts";

test("settings: rows parse to theme id + badge", () => {
  assert.deepEqual(
    parseSiteSettings([
      { key: "site_theme", value: "new_year" },
      { key: "kindle_badge", value: false },
    ]),
    { siteTheme: "new_year", kindleBadge: false },
  );
});

test("settings: read failure / missing rows / bad values fall back to theme none, badge on", () => {
  assert.deepEqual(FALLBACK_SETTINGS, { siteTheme: "none", kindleBadge: true });
  assert.deepEqual(parseSiteSettings(null), FALLBACK_SETTINGS);
  assert.deepEqual(parseSiteSettings([]), FALLBACK_SETTINGS);
  assert.deepEqual(
    parseSiteSettings([
      { key: "site_theme", value: 42 },
      { key: "kindle_badge", value: "yes" },
    ]),
    FALLBACK_SETTINGS,
  );
  assert.deepEqual(parseSettingsResponse("garbage"), FALLBACK_SETTINGS);
  assert.deepEqual(parseSettingsResponse({ siteTheme: "" }), FALLBACK_SETTINGS);
});

// Holiday Thread Sale (2026) — every date and every line of copy for it.
// Kyler edits the copy here. Prices live on SIGNED_COPY_OPTIONS in book.ts
// (price = regular, salePrice = during the sale).
//
// Display only. The PayPal hosted button charges whatever is set in PayPal,
// so its prices must be changed in PayPal for the sale and changed back
// after. Nothing here touches PayPal, the webhook, inventory or orders.
//
// No imports, so scripts/test-sale.mjs can load this file directly.
//
// Sale times are America/Denver (Nov–Dec is MST, UTC-7). Kindle free days
// are Pacific (PST, UTC-8), because KDP runs them on Pacific time.

export const SALE_START = new Date("2026-11-27T00:00:00-07:00");
export const SALE_END = new Date("2026-12-31T23:59:59-07:00"); // last second of the sale

export const KINDLE_FREE_START = new Date("2026-11-27T00:00:00-08:00");
export const KINDLE_FREE_END = new Date("2026-11-28T23:59:59-08:00");

export const SALE_BANNER_TEXT =
  "Holiday Thread Sale: 20% off signed copies through Dec 31. Prices include shipping.";
export const SALE_KINDLE_LINE = "Kindle edition free Nov 27–28";
export const SALE_HERO_LINE = "20% off signed copies through Dec 31.";
export const SALE_BOOK_HEADING = "Holiday Thread Sale, through Dec 31";
export const SALE_DISMISS_LABEL = "Dismiss sale banner";

// Shown as a small line under the sale prices on /book when non-empty.
// Example: "Order by Dec 15 for Christmas delivery."
export const CHRISTMAS_SHIPPING_NOTE = "";

// Chat assistant knowledge line (only added while the sale is active).
export const SALE_CHAT_LINE_PREFIX =
  "Holiday Thread Sale, on now through December 31, 2026: 20% off signed copies. Sale prices (shipping included):";
export const SALE_CHAT_LINE_SUFFIX =
  "Until the sale ends these replace the regular signed-copy prices listed above.";
export const SALE_CHAT_KINDLE_LINE =
  "The Kindle edition is free on Amazon on November 27 and 28, 2026 only.";

// Bump this if a later sale should show again to visitors who dismissed this one.
export const SALE_DISMISS_KEY = "wakefieldwrites:sale-banner:2026-holiday";

// The end constants are the last whole second, so anything before the
// next second still counts (e.g. 23:59:59.500).
function within(now: Date, start: Date, end: Date): boolean {
  const t = now.getTime();
  return t >= start.getTime() && t < end.getTime() + 1000;
}

export function isSaleActive(now: Date = new Date()): boolean {
  return within(now, SALE_START, SALE_END);
}

export function isKindleFreeActive(now: Date = new Date()): boolean {
  return within(now, KINDLE_FREE_START, KINDLE_FREE_END);
}

// The homepage hero badge slot above the book shows at most one badge:
//   "kindle" — inside the KDP free days (Pacific) AND the Kindle switch is on.
//   "sale"   — otherwise, sale active AND the sale switch is on AND it's at or
//              after KINDLE_FREE_START (so the sale badge doesn't flash in the
//              hour between the Denver sale start and the Pacific Kindle start).
//   null     — otherwise.
// Only "kindle" changes the hero button to "Free".
export type HeroBadge = "kindle" | "sale" | null;

export function getHeroBadge(
  now: Date,
  settings: { kindleBadge: boolean; saleBadge: boolean },
): HeroBadge {
  if (settings.kindleBadge && isKindleFreeActive(now)) return "kindle";
  if (settings.saleBadge && isSaleActive(now) && now.getTime() >= KINDLE_FREE_START.getTime()) {
    return "sale";
  }
  return null;
}

// Chat knowledge pack lines for the signed-copy section. Empty outside the
// window, so the assistant never mentions the sale then. Called on the
// server at request time.
export function saleKnowledgeLines(
  now: Date,
  options: { name: string; salePrice: string }[],
): string[] {
  if (!isSaleActive(now)) return [];
  return [
    `${SALE_CHAT_LINE_PREFIX} ${options.map((o) => `${o.name} ${o.salePrice}`).join(", ")}. ${SALE_CHAT_LINE_SUFFIX}`,
  ];
}

export function kindleFreeKnowledgeLine(now: Date): string | null {
  return isKindleFreeActive(now) ? SALE_CHAT_KINDLE_LINE : null;
}

// Changes exactly when either window opens or closes (chat cache key).
export function saleStateKey(now: Date = new Date()): string {
  return `sale:${isSaleActive(now) ? 1 : 0},kindle:${isKindleFreeActive(now) ? 1 : 0}`;
}

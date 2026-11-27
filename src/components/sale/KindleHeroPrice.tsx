"use client";

import { KINDLE_PRICE } from "@/lib/book";
import { KINDLE_BUTTON_FREE } from "@/lib/seasonalCopy";
import { useKindleBadgeVisible } from "./useKindleBadge";

// The price part of "Read it on Kindle — $2.99". Shows "Free" while the
// Kindle badge is showing. Both labels share one grid cell, so the button
// keeps the same width either way (no layout shift when it flips).
export default function KindleHeroPrice() {
  const free = useKindleBadgeVisible();
  return (
    <span className="inline-grid">
      <span className={`col-start-1 row-start-1 ${free ? "invisible" : ""}`}>{KINDLE_PRICE}</span>
      <span aria-hidden={!free} className={`col-start-1 row-start-1 ${free ? "" : "invisible"}`}>
        {KINDLE_BUTTON_FREE}
      </span>
    </span>
  );
}

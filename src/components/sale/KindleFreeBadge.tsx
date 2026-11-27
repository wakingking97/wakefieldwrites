"use client";

import { KINDLE_URL } from "@/lib/book";
import {
  KINDLE_BADGE_ARIA,
  KINDLE_BADGE_DATES,
  KINDLE_BADGE_TITLE,
} from "@/lib/seasonalCopy";
import { useKindleBadgeVisible } from "./useKindleBadge";

// Still badge above the homepage 3D book. Absolutely positioned outside the
// animated element, so it never moves with the book and never shifts layout.
// Desktop: just above the image. Mobile: straddles the top edge of the image,
// keeping clear of the hero buttons.
export default function KindleFreeBadge() {
  const visible = useKindleBadgeVisible();
  if (!visible) return null;
  return (
    <a
      href={KINDLE_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={KINDLE_BADGE_ARIA}
      className="absolute left-1/2 -top-5 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border border-accent/70 bg-surface px-5 py-1.5 text-center leading-tight transition-colors hover:border-accent md:top-auto md:bottom-full md:mb-1"
    >
      <span className="block font-serif text-sm text-accent">{KINDLE_BADGE_TITLE}</span>
      <span className="block text-xs text-muted">{KINDLE_BADGE_DATES}</span>
    </a>
  );
}

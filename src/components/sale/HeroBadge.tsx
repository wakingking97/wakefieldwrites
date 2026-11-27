"use client";

import Link from "next/link";
import { KINDLE_URL } from "@/lib/book";
import {
  KINDLE_BADGE_ARIA,
  KINDLE_BADGE_DATES,
  KINDLE_BADGE_TITLE,
  SALE_BADGE_ARIA,
  SALE_BADGE_DATES,
  SALE_BADGE_TITLE,
} from "@/lib/seasonalCopy";
import { useHeroBadge } from "./useHeroBadge";

// The single badge slot above the homepage 3D book: Kindle free days, then
// the sale, never both (getHeroBadge in src/lib/sale.ts). Still, absolutely
// positioned outside the animated element: never moves with the book and
// never shifts layout. Desktop: just above the image. Mobile: straddles the
// image's top edge, clear of the hero buttons.
const PILL =
  "absolute left-1/2 -top-5 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border border-accent/70 bg-surface px-5 py-1.5 text-center leading-tight transition-colors hover:border-accent md:top-auto md:bottom-full md:mb-1";

function Lines({ title, dates }: { title: string; dates: string }) {
  return (
    <>
      <span className="block font-serif text-sm text-accent">{title}</span>
      <span className="block text-xs text-muted">{dates}</span>
    </>
  );
}

export default function HeroBadge() {
  const badge = useHeroBadge();
  if (badge === "kindle") {
    return (
      <a
        href={KINDLE_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={KINDLE_BADGE_ARIA}
        data-hero-badge="kindle"
        className={PILL}
      >
        <Lines title={KINDLE_BADGE_TITLE} dates={KINDLE_BADGE_DATES} />
      </a>
    );
  }
  if (badge === "sale") {
    return (
      <Link href="/book" aria-label={SALE_BADGE_ARIA} data-hero-badge="sale" className={PILL}>
        <Lines title={SALE_BADGE_TITLE} dates={SALE_BADGE_DATES} />
      </Link>
    );
  }
  return null;
}

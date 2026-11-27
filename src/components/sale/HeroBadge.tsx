"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { KINDLE_URL } from "@/lib/book";
import {
  KINDLE_BADGE_CTA,
  KINDLE_BADGE_DATES,
  KINDLE_BADGE_EYEBROW,
  KINDLE_BADGE_NEW_TAB,
  KINDLE_BADGE_TITLE,
  SALE_BADGE_CTA,
  SALE_BADGE_DATES,
  SALE_BADGE_EYEBROW,
  SALE_BADGE_TITLE,
} from "@/lib/seasonalCopy";
import { useHeroBadge } from "./useHeroBadge";

// The single promo card slot above the homepage 3D book: Kindle free days,
// then the sale, never both (getHeroBadge in src/lib/sale.ts). Still (no
// animation), in normal flow ABOVE the book's wrapper, so it never moves
// with the floating book; mb-14 (56 px) keeps it clear of the book at the
// top of its float (float rises ~14 px + ~5-7 px of rotateY perspective).
//
// No layout shift: the slot has a fixed height per breakpoint and the card
// fills it absolutely. The page passes `reserved` (getHeroBadge computed on
// the server at render time, ISR 5 min), so the static HTML already holds
// the empty slot; the card appears inside it after hydration. With no
// badge (switches off / outside the dates) nothing renders at all, so the
// hero is exactly as it was before any badge.
const SLOT =
  "relative mx-auto mb-14 h-[11rem] w-full max-w-[32rem] md:w-[94%] lg:h-[12rem] lg:w-[90%]";

const CARD =
  "absolute inset-0 flex flex-col items-center justify-center rounded-xl border-2 border-accent bg-[#1c1811] px-5 text-center shadow-[0_14px_32px_rgba(0,0,0,0.5)] transition-colors hover:bg-[#251f15] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

function Tiers({
  eyebrow,
  title,
  detail,
  cta,
  extra,
}: {
  eyebrow: string;
  title: string;
  detail: string;
  cta: string;
  extra?: ReactNode;
}) {
  return (
    <>
      <span className="block text-xs font-semibold uppercase tracking-[0.22em] text-accent">
        {eyebrow}
      </span>
      <span className="mt-1.5 block whitespace-nowrap font-serif text-2xl leading-tight text-foreground md:text-[1.4rem] lg:text-[1.85rem]">
        {title}
      </span>
      <span className="mt-1 block text-sm text-muted">{detail}</span>
      <span className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2 text-sm font-medium text-black">
        {cta}
        <span aria-hidden="true">&rarr;</span>
        {extra}
      </span>
    </>
  );
}

export default function HeroBadge({ reserved }: { reserved: boolean }) {
  const badge = useHeroBadge();
  // Before hydration / settings: trust the server's reservation. After:
  // the client decision wins (they only differ for a few minutes after an
  // admin switch or a date boundary, until the page revalidates).
  const show = badge === undefined ? reserved : badge !== null;
  if (!show) return null;

  let card: ReactNode = null;
  if (badge === "kindle") {
    card = (
      <a
        href={KINDLE_URL}
        target="_blank"
        rel="noopener noreferrer"
        data-hero-badge="kindle"
        className={CARD}
      >
        <Tiers
          eyebrow={KINDLE_BADGE_EYEBROW}
          title={KINDLE_BADGE_TITLE}
          detail={KINDLE_BADGE_DATES}
          cta={KINDLE_BADGE_CTA}
          extra={<span className="sr-only">{KINDLE_BADGE_NEW_TAB}</span>}
        />
      </a>
    );
  } else if (badge === "sale") {
    card = (
      <Link href="/book" data-hero-badge="sale" className={CARD}>
        <Tiers
          eyebrow={SALE_BADGE_EYEBROW}
          title={SALE_BADGE_TITLE}
          detail={SALE_BADGE_DATES}
          cta={SALE_BADGE_CTA}
        />
      </Link>
    );
  }

  return (
    <div className={SLOT} data-hero-badge-slot="">
      {card}
    </div>
  );
}

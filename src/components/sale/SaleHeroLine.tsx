"use client";

import { SALE_HERO_LINE, isSaleActive } from "@/lib/sale";
import { useClientNow } from "./useClientNow";

// One line under the homepage hero buttons while the sale is active.
export default function SaleHeroLine() {
  const now = useClientNow();
  if (!now || !isSaleActive(now)) return null;
  return <p className="mt-4 pl-2 text-sm text-accent">{SALE_HERO_LINE}</p>;
}

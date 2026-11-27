"use client";

import { getHeroBadge, type HeroBadge } from "@/lib/sale";
import { useSiteSettings } from "@/components/seasonal/useSiteSettings";
import { useClientNow } from "./useClientNow";

// One source of truth for the homepage hero badge slot and the hero
// button's "Free" label. Undefined on the server and until both the time
// check and the settings are ready, so the wrong badge never flashes.
export function useHeroBadge(): HeroBadge | undefined {
  const now = useClientNow();
  const settings = useSiteSettings();
  if (!now || !settings) return undefined;
  return getHeroBadge(now, settings);
}

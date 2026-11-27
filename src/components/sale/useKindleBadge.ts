"use client";

import { isKindleBadgeVisible } from "@/lib/sale";
import { useSiteSettings } from "@/components/seasonal/useSiteSettings";
import { useClientNow } from "./useClientNow";

// One source of truth for the homepage Kindle badge and the hero button's
// "Free" label: KDP free days (Pacific) AND the admin switch. False on the
// server and until settings load (client-only decision, no mismatch).
export function useKindleBadgeVisible(): boolean {
  const now = useClientNow();
  const settings = useSiteSettings();
  if (!now || !settings) return false;
  return isKindleBadgeVisible(now, settings.kindleBadge);
}

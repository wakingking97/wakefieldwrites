import { supabase } from "@/lib/supabase";
import { FALLBACK_SETTINGS, parseSiteSettings, type SiteSettings } from "@/lib/siteSettings";

// Server-side read of public.site_settings (anon key, RLS select only).
// Never throws: any failure returns the fallbacks with ok = false.
// Used by /api/site-settings and by the homepage to reserve the hero
// promo card's space in the static HTML.
export async function readSiteSettings(): Promise<{ settings: SiteSettings; ok: boolean }> {
  try {
    if (supabase) {
      const { data, error } = await supabase.from("site_settings").select("key, value");
      if (error) throw error;
      return { settings: parseSiteSettings(data), ok: true };
    }
  } catch (err) {
    console.error("site-settings: read failed, using fallbacks", err);
  }
  return { settings: { ...FALLBACK_SETTINGS }, ok: false };
}

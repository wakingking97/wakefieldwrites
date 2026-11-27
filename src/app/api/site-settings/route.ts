import { supabase } from "@/lib/supabase";
import { FALLBACK_SETTINGS, parseSiteSettings } from "@/lib/siteSettings";

// Public, read-only settings for the seasonal theme and Kindle badge.
// Reads with the anon key (RLS: select only). Cached at Vercel's edge for
// 30 s, then served stale for up to 30 s more while it refreshes, so an
// admin change reaches every visitor within about a minute, no deploy.
// Never errors: on any failure it returns the fallbacks (theme off, badge on).
export async function GET() {
  let settings = FALLBACK_SETTINGS;
  let ok = false;
  try {
    if (supabase) {
      const { data, error } = await supabase.from("site_settings").select("key, value");
      if (error) throw error;
      settings = parseSiteSettings(data);
      ok = true;
    }
  } catch (err) {
    console.error("site-settings: read failed, using fallbacks", err);
  }
  return Response.json(settings, {
    headers: {
      "Cache-Control": ok
        ? "public, max-age=0, s-maxage=30, stale-while-revalidate=30"
        : "public, max-age=0, s-maxage=10",
    },
  });
}

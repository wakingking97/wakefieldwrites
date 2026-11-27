// Site settings stored in Supabase (public.site_settings), shared by the
// public API route, the client hook and the admin page. No server-only or
// "@/" imports.
//
// Failsafe: anything missing, malformed or unreadable falls back to these
// defaults, so a settings problem can never break a page.

export const SETTING_SITE_THEME = "site_theme";
export const SETTING_KINDLE_BADGE = "kindle_badge";
export const SETTING_SALE_BADGE = "sale_badge";

export const THEME_NONE = "none";

export type SiteSettings = {
  siteTheme: string; // a registry theme id or "none"; validated against the registry where used
  kindleBadge: boolean;
  saleBadge: boolean;
};

export const FALLBACK_SETTINGS: SiteSettings = { siteTheme: THEME_NONE, kindleBadge: true, saleBadge: true };

export function parseSiteSettings(rows: unknown): SiteSettings {
  const out = { ...FALLBACK_SETTINGS };
  if (!Array.isArray(rows)) return out;
  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const { key, value } = row as { key?: unknown; value?: unknown };
    if (key === SETTING_SITE_THEME && typeof value === "string" && value) out.siteTheme = value;
    if (key === SETTING_KINDLE_BADGE && typeof value === "boolean") out.kindleBadge = value;
    if (key === SETTING_SALE_BADGE && typeof value === "boolean") out.saleBadge = value;
  }
  return out;
}

// What /api/site-settings returns (also safe to parse on the client).
export function parseSettingsResponse(json: unknown): SiteSettings {
  if (!json || typeof json !== "object") return { ...FALLBACK_SETTINGS };
  const { siteTheme, kindleBadge, saleBadge } = json as Partial<SiteSettings>;
  return {
    siteTheme: typeof siteTheme === "string" && siteTheme ? siteTheme : THEME_NONE,
    kindleBadge: typeof kindleBadge === "boolean" ? kindleBadge : true,
    saleBadge: typeof saleBadge === "boolean" ? saleBadge : true,
  };
}

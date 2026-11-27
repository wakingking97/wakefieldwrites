"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase-server";
import { setAdminFlash } from "@/lib/adminFlash";
import { SETTING_KINDLE_BADGE, SETTING_SALE_BADGE, SETTING_SITE_THEME } from "@/lib/siteSettings";
import {
  SETTINGS_BADGE_SAVED_OFF,
  SETTINGS_BADGE_SAVED_ON,
  SETTINGS_SALE_BADGE_SAVED_OFF,
  SETTINGS_SALE_BADGE_SAVED_ON,
  SETTINGS_THEME_SAVED,
} from "@/lib/seasonalCopy";
import { isKnownThemeId } from "@/components/seasonal/registry";

// Same pattern as the other admin actions: re-check the admin session
// (Server Actions bypass proxy.ts), then write as that authenticated user.
// RLS on site_settings allows insert/update for authenticated only.
async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return supabase;
}

async function saveSetting(key: string, value: string | boolean) {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("site_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
  return error;
}

export async function saveSiteTheme(formData: FormData) {
  const theme = String(formData.get("theme") ?? "");
  if (!isKnownThemeId(theme)) return setAdminFlash("error", `Unknown theme "${theme}". Nothing saved.`);
  const error = await saveSetting(SETTING_SITE_THEME, theme);
  if (error) return setAdminFlash("error", `Saving the theme failed: ${error.message}`);
  // Public pages pick this up from /api/site-settings (edge cache ~30-60 s).
  revalidatePath("/admin/settings");
  await setAdminFlash("success", SETTINGS_THEME_SAVED);
}

export async function saveKindleBadge(formData: FormData) {
  const on = formData.get("on") === "true";
  const error = await saveSetting(SETTING_KINDLE_BADGE, on);
  if (error) return setAdminFlash("error", `Saving the Kindle badge failed: ${error.message}`);
  revalidatePath("/admin/settings");
  await setAdminFlash("success", on ? SETTINGS_BADGE_SAVED_ON : SETTINGS_BADGE_SAVED_OFF);
}

export async function saveSaleBadge(formData: FormData) {
  const on = formData.get("on") === "true";
  const error = await saveSetting(SETTING_SALE_BADGE, on);
  if (error) return setAdminFlash("error", `Saving the sale badge failed: ${error.message}`);
  revalidatePath("/admin/settings");
  await setAdminFlash("success", on ? SETTINGS_SALE_BADGE_SAVED_ON : SETTINGS_SALE_BADGE_SAVED_OFF);
}

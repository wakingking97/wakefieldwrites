// Seasonal theme registry. To add a theme: make a folder next to
// winter-holidays/ with its slot components and an index.ts exporting a
// SeasonalTheme, put its admin label / footer line in src/lib/seasonalCopy.ts,
// and add it to THEMES below. The admin selector and the layout pick it up
// automatically. "none" (Off) is built in and renders nothing.
//
// Not a "use client" file, so the admin page (server) can read ids/labels.
import { THEME_NONE } from "@/lib/siteSettings";
import type { SeasonalTheme } from "./types";
import { winterHolidays } from "./winter-holidays";
import { newYear } from "./new-year";

export const THEMES: SeasonalTheme[] = [winterHolidays, newYear];

export function getTheme(id: string | null | undefined): SeasonalTheme | null {
  if (!id || id === THEME_NONE) return null;
  return THEMES.find((t) => t.id === id) ?? null; // unknown id -> none
}

export function isKnownThemeId(id: string): boolean {
  return id === THEME_NONE || THEMES.some((t) => t.id === id);
}

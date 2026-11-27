"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import {
  FALLBACK_SETTINGS,
  parseSettingsResponse,
  type SiteSettings,
} from "@/lib/siteSettings";
import { getTheme } from "./registry";

// Settings are fetched once per page load from /api/site-settings and
// shared by every seasonal component. Null on the server and until loaded,
// so nothing seasonal is in the static HTML (no hydration mismatch, no
// stale build-time decision). Any failure -> fallbacks (theme off, badge on).
let snapshot: SiteSettings | null = null;
let started = false;
const listeners = new Set<() => void>();

async function load() {
  try {
    const res = await fetch("/api/site-settings");
    snapshot = parseSettingsResponse(res.ok ? await res.json() : null);
  } catch {
    snapshot = { ...FALLBACK_SETTINGS };
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (!started) {
    started = true;
    void load();
  }
  return () => {
    listeners.delete(cb);
  };
}

export function useSiteSettings(): SiteSettings | null {
  return useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => null,
  );
}

export function isAdminPath(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

// The active theme for this page, or null (none / loading / admin).
export function useActiveTheme() {
  const pathname = usePathname() ?? "/";
  const settings = useSiteSettings();
  if (!settings || isAdminPath(pathname)) return null;
  return getTheme(settings.siteTheme);
}

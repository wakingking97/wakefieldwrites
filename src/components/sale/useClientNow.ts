"use client";

import { useSyncExternalStore } from "react";

// The current time, read only in the browser. Returns null on the server
// and during hydration, so date-gated UI renders nothing in static HTML
// (no stale build-time decision, no hydration mismatch), then appears right
// after hydration. Re-checks every 30 s so an open tab flips on/off near
// the boundary without a reload.
function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 30_000);
  return () => window.clearInterval(id);
}

// Whole seconds, so repeated reads within one render return the same value.
const getSnapshot = () => Math.floor(Date.now() / 1000) * 1000;
const getServerSnapshot = () => null;

export function useClientNow(): Date | null {
  const ms = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return ms === null ? null : new Date(ms);
}

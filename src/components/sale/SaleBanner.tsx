"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { KINDLE_URL } from "@/lib/book";
import {
  SALE_BANNER_TEXT,
  SALE_DISMISS_KEY,
  SALE_DISMISS_LABEL,
  SALE_KINDLE_LINE,
  isKindleFreeActive,
  isSaleActive,
} from "@/lib/sale";
import { useClientNow } from "./useClientNow";

// Storage can be blocked (private mode, strict settings); then the banner
// just can't stay dismissed across pages.
function readDismissed(): boolean {
  try {
    return window.localStorage.getItem(SALE_DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

function saveDismissed() {
  try {
    window.localStorage.setItem(SALE_DISMISS_KEY, "1");
  } catch {
    // ignore
  }
}

// Slim site-wide sale banner under the nav. In normal flow (never fixed),
// so it can't cover the PayPal widget, hero buttons or chat bubble.
export default function SaleBanner() {
  const pathname = usePathname() ?? "/";
  const now = useClientNow();
  const [dismissed, setDismissed] = useState(false);

  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;
  if (!now || !isSaleActive(now)) return null;
  if (dismissed || readDismissed()) return null;

  const kindle = isKindleFreeActive(now);

  return (
    <div className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-5xl items-start gap-3 px-6 py-2.5 text-sm">
        <div className="flex-1 space-y-1 leading-6">
          <p>
            <Link
              href="/book"
              className="font-serif text-accent transition-opacity hover:opacity-80"
            >
              {SALE_BANNER_TEXT}
            </Link>
          </p>
          {kindle && (
            <p>
              <a
                href={KINDLE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted transition-colors hover:text-accent"
              >
                {SALE_KINDLE_LINE}
              </a>
            </p>
          )}
        </div>
        <button
          type="button"
          aria-label={SALE_DISMISS_LABEL}
          onClick={() => {
            saveDismissed();
            setDismissed(true);
          }}
          className="-mr-2 shrink-0 px-2 text-lg leading-6 text-muted transition-colors hover:text-foreground"
        >
          &times;
        </button>
      </div>
    </div>
  );
}

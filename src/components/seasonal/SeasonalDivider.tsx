"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useActiveTheme } from "./useSiteSettings";
import styles from "./seasonal.module.css";

const NO_VARIANTS: string[] = [];

// Replaces <div className="thread-rule ..." />. Always renders the same
// gold thread line (identical to before when no theme is active); a theme
// adds a thin overlay on the line itself (absolute, no height change).
//
// The variant rotates automatically by the divider's position on the page
// (DOM order), so no two in a row match and nobody places them by hand.
// Pass `variant` to pin one. `line="plain"` draws the grey 1px rule used
// by border-t section breaks instead of the gold thread.
export default function SeasonalDivider({
  className = "",
  variant,
  line = "thread",
}: {
  className?: string;
  variant?: number;
  line?: "thread" | "plain";
}) {
  const theme = useActiveTheme();
  const variants = theme?.slots.dividerVariants ?? NO_VARIANTS;
  const pathname = usePathname();
  const overlayRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = overlayRef.current;
    if (!el || variants.length === 0) return;
    let index = variant;
    if (index === undefined) {
      const all = Array.from(document.querySelectorAll("[data-seasonal-divider]"));
      index = Math.max(0, all.indexOf(el.parentElement as Element));
    }
    el.className = `${styles.dividerOverlay} ${variants[index % variants.length]}`;
  }, [variants, variant, pathname]);

  return (
    <div data-seasonal-divider="" className={`relative ${className}`}>
      <div className={line === "thread" ? "thread-rule" : "h-px bg-line"} />
      {variants.length > 0 && (
        <span ref={overlayRef} aria-hidden="true" className={styles.dividerOverlay} />
      )}
    </div>
  );
}

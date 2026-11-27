"use client";

import { useActiveTheme } from "./useSiteSettings";
import styles from "./seasonal.module.css";

// Generic slot renderers used by the layout and pages. Each renders only
// what the active theme provides, and nothing for "none".

export function HeaderOrnamentsSlot() {
  const Slot = useActiveTheme()?.slots.headerOrnaments;
  if (!Slot) return null;
  return (
    <div aria-hidden="true" className={styles.headerHang}>
      <Slot />
    </div>
  );
}

// Sits between the name and the nav as a flex item that only takes free
// space (basis 0, negative margins cancel the extra gap), so the nav never
// loses width. The piece itself hides when the gap is too narrow.
export function HeaderCenterSlot() {
  const Slot = useActiveTheme()?.slots.headerCenterPiece;
  if (!Slot) return null;
  return (
    <div aria-hidden="true" className={styles.headerCenter}>
      <div className={styles.headerCenterInner}>
        <Slot />
      </div>
    </div>
  );
}

export function HeroBackgroundSlot() {
  const Slot = useActiveTheme()?.slots.heroBackground;
  if (!Slot) return null;
  return (
    <div aria-hidden="true" className={styles.heroBackground}>
      <Slot />
    </div>
  );
}

export function FooterLineSlot() {
  const line = useActiveTheme()?.slots.footerLine;
  if (!line) return null;
  return <p className={styles.footerLine}>{line}</p>;
}

import type { ComponentType } from "react";

// A seasonal theme fills any of these slots; an empty slot renders nothing.
// All slot components are decoration only: aria-hidden, pointer-events none,
// absolutely positioned (no layout shift), static under reduced motion.
export type SeasonalTheme = {
  id: string; // stored in site_settings.site_theme; never change once live
  adminLabel: string; // shown in /admin/settings
  slots: {
    // Hangs from the bottom edge of the header block (into the page's top padding).
    headerOrnaments?: ComponentType;
    // Small piece between Kyler's name and the nav. Hidden under md, and
    // hidden automatically when the gap is too narrow.
    headerCenterPiece?: ComponentType;
    // Falling layer (snow, confetti) in one fixed layer behind all content
    // on every public page.
    pageBackground?: ComponentType;
    // Thin themed top edge on callout boxes (the Substack subscribe box).
    calloutBorder?: ComponentType;
    // CSS class names for the divider overlay, rotated in page order so no
    // two dividers in a row look the same.
    dividerVariants?: string[];
    // One quiet line at the bottom of the footer.
    footerLine?: string;
  };
};

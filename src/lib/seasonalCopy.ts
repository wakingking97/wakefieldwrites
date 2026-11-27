// Every visible string for the seasonal themes, the Kindle free badge and
// the admin "Site settings" page. Kyler edits copy here.
// (Kindle free-day dates live in src/lib/sale.ts.)

// Homepage hero promo card (one slot above the 3D book). Three tiers:
// eyebrow (shown in small caps), headline, detail line, then the call to
// action. The whole card is the link. No exclamation marks.
// Kindle free days:
export const KINDLE_BADGE_EYEBROW = "Limited time";
export const KINDLE_BADGE_TITLE = "Free on Kindle";
export const KINDLE_BADGE_DATES = "Nov 27–28 only";
export const KINDLE_BADGE_CTA = "Get it free on Amazon";
export const KINDLE_BADGE_NEW_TAB = "(opens Amazon in a new tab)"; // screen readers only
export const KINDLE_BUTTON_FREE = "Free"; // replaces the price on "Read it on Kindle — $2.99"

// Sale (same slot; takes over after the Kindle free days)
export const SALE_BADGE_EYEBROW = "Holiday Thread Sale";
export const SALE_BADGE_TITLE = "20% off signed copies";
export const SALE_BADGE_DATES = "Through Dec 31 · shipping included";
export const SALE_BADGE_CTA = "Shop signed copies";

// Theme names shown in admin, and each theme's footer line
export const THEME_OFF_LABEL = "Off";
export const WINTER_HOLIDAYS_LABEL = "Winter holidays";
export const WINTER_HOLIDAYS_FOOTER = "Happy holidays.";
export const NEW_YEAR_LABEL = "New Year";
export const NEW_YEAR_FOOTER = "Happy New Year.";

// Admin: /admin/settings
export const SETTINGS_NAV_LABEL = "Settings";
export const SETTINGS_HEADING = "Site settings";
export const SETTINGS_CARD_DESCRIPTION = "Seasonal theme and the Kindle free badge.";
export const SETTINGS_THEME_HEADING = "Site theme";
export const SETTINGS_THEME_HELP =
  "Decoration across the public site. Changes show on the live site within about a minute.";
export const SETTINGS_THEME_SAVE = "Save theme";
export const SETTINGS_THEME_SAVED = "Theme updated.";
export const SETTINGS_BADGE_HEADING = "Kindle free badge";
export const SETTINGS_BADGE_HELP =
  "The \"Free on Kindle\" badge above the book on the homepage. It only shows during the KDP free days (Nov 27–28, Pacific time), even when on.";
export const SETTINGS_BADGE_ON = "On";
export const SETTINGS_BADGE_OFF = "Off";
export const SETTINGS_BADGE_TURN_ON = "Turn on";
export const SETTINGS_BADGE_TURN_OFF = "Turn off";
export const SETTINGS_BADGE_SAVED_ON = "Kindle free badge turned on.";
export const SETTINGS_BADGE_SAVED_OFF = "Kindle free badge turned off.";
export const SETTINGS_SALE_BADGE_HEADING = "Sale badge";
export const SETTINGS_SALE_BADGE_HELP =
  "The \"20% off signed copies\" badge above the book on the homepage. It only shows while the sale runs, after the Kindle free days, even when on.";
export const SETTINGS_SALE_BADGE_SAVED_ON = "Sale badge turned on.";
export const SETTINGS_SALE_BADGE_SAVED_OFF = "Sale badge turned off.";
export const SETTINGS_READ_ERROR =
  "Couldn't read the saved settings, so the site is using its fallbacks (theme off, badges on).";

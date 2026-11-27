import { WINTER_HOLIDAYS_FOOTER, WINTER_HOLIDAYS_LABEL } from "@/lib/seasonalCopy";
import type { SeasonalTheme } from "../types";
import WinterOrnaments from "./Ornaments";
import WinterTree from "./Tree";
import WinterSnow from "./Snow";
import WinterCallout from "./Callout";
import styles from "./winter.module.css";

export const winterHolidays: SeasonalTheme = {
  id: "winter_holidays",
  adminLabel: WINTER_HOLIDAYS_LABEL,
  slots: {
    headerOrnaments: WinterOrnaments,
    headerCenterPiece: WinterTree,
    pageBackground: WinterSnow,
    calloutBorder: WinterCallout,
    dividerVariants: [styles.tinsel, styles.candyCane, styles.bells, styles.garland, styles.goldLights],
    footerLine: WINTER_HOLIDAYS_FOOTER,
  },
};

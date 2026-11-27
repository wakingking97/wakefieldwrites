import { NEW_YEAR_FOOTER, NEW_YEAR_LABEL } from "@/lib/seasonalCopy";
import type { SeasonalTheme } from "../types";
import NewYearStars from "./Stars";
import NewYearFlutes from "./Flutes";
import NewYearConfetti from "./Confetti";
import styles from "./newyear.module.css";

export const newYear: SeasonalTheme = {
  id: "new_year",
  adminLabel: NEW_YEAR_LABEL,
  slots: {
    headerOrnaments: NewYearStars,
    headerCenterPiece: NewYearFlutes,
    heroBackground: NewYearConfetti,
    dividerVariants: [styles.streamer, styles.stars, styles.sparkle, styles.confettiDash, styles.poppers],
    footerLine: NEW_YEAR_FOOTER,
  },
};

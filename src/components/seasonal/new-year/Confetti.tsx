"use client";

import FallingLayer from "../FallingLayer";
import styles from "./newyear.module.css";

// Gold and silver, an occasional deep navy piece. No rainbow.
export default function NewYearConfetti() {
  return (
    <FallingLayer
      pieceClassName={styles.confetti}
      colors={["#c9a15a", "#c8ccd4", "#e3bf73", "#c8ccd4", "#4a5f8f"]}
    />
  );
}

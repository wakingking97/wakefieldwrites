"use client";

import FallingLayer from "../FallingLayer";
import styles from "./winter.module.css";

export default function WinterSnow() {
  return <FallingLayer pieceClassName={styles.snow} colors={["#f2f1ed", "#e3d2a8"]} />;
}

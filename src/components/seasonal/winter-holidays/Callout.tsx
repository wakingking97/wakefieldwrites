"use client";

import { Ornament } from "./Ornaments";
import styles from "./winter.module.css";

// Top edge of the subscribe box: a thin string of gold lights with a few
// small ornaments hanging into the box's top padding (clear of the heading).
const BITS: [number, "ball" | "bell", string][] = [
  [8, "ball", "#c9a15a"],
  [30, "bell", "#c9a15a"],
  [55, "ball", "#7a1f24"],
  [78, "ball", "#2f5d45"],
  [94, "bell", "#c9a15a"],
];

export default function WinterCallout() {
  return (
    <>
      <div className={styles.calloutLights} />
      {BITS.map(([left, kind, color]) => (
        <div key={left} className={styles.calloutBit} style={{ left: `${left}%` }}>
          <Ornament len={3} kind={kind} color={color} />
        </div>
      ))}
    </>
  );
}

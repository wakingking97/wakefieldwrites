"use client";

import HangingRow from "../HangingRow";
import styles from "./winter.module.css";

const GOLD = "#c9a15a";
const RED = "#7a1f24";
const PINE = "#2f5d45";

// Repeating sequence across the row: gold first, red and pine as touches.
// Length 5 (coprime with the 2- and 3-step tablet/phone subsets), so every
// viewport tier still gets the full mix.
const SEQUENCE: ["ball" | "bell", string][] = [
  ["ball", GOLD],
  ["bell", GOLD],
  ["ball", RED],
  ["ball", GOLD],
  ["ball", PINE],
];

export function Ornament({ len, kind, color }: { len: number; kind: "ball" | "bell"; color: string }) {
  const h = len + 12;
  return (
    <svg width="12" height={h} viewBox={`0 0 12 ${h}`} fill="none">
      <path d={`M6 0v${len}`} stroke={GOLD} strokeOpacity=".55" strokeWidth=".8" />
      {kind === "ball" ? (
        <>
          <rect x="4.6" y={len} width="2.8" height="1.8" rx=".4" fill={GOLD} />
          <circle cx="6" cy={len + 6.4} r="4.4" fill={color} />
          <circle cx="4.5" cy={len + 5} r="1.1" fill="#fff" fillOpacity=".25" />
        </>
      ) : (
        <>
          <path
            d={`M2.6 ${len + 9}c0-1.2 1-1.5 1-4a2.4 2.4 0 0 1 4.8 0c0 2.5 1 2.8 1 4z`}
            fill={color}
          />
          <circle cx="6" cy={len + 10.2} r="1.1" fill={color} />
        </>
      )}
    </svg>
  );
}

export default function WinterOrnaments() {
  return (
    <HangingRow
      lightsClassName={styles.lights}
      renderPiece={(i, len) => {
        const [kind, color] = SEQUENCE[i % SEQUENCE.length];
        return <Ornament len={len} kind={kind} color={color} />;
      }}
    />
  );
}

"use client";

import HangingRow from "../HangingRow";
import styles from "./newyear.module.css";

const GOLD = "#c9a15a";
const SILVER = "#c8ccd4";
const NAVY = "#4a5f8f";

// Length 5 (coprime with the 2- and 3-step tablet/phone subsets).
const SEQUENCE: ["star" | "streamer", string][] = [
  ["star", GOLD],
  ["star", SILVER],
  ["streamer", GOLD],
  ["star", GOLD],
  ["streamer", NAVY],
];

export function HangingStar({ len, color }: { len: number; color: string }) {
  const h = len + 10;
  return (
    <svg width="14" height={h} viewBox={`0 0 14 ${h}`} fill="none">
      <path d={`M7 0v${len}`} stroke={GOLD} strokeOpacity=".55" strokeWidth=".8" />
      <path
        d={`M7 ${len}l1.6 3.4 3.7.5-2.7 2.6.7 3.7L7 ${len + 8.5}l-3.3 1.7.7-3.7-2.7-2.6 3.7-.5z`}
        fill={color}
      />
    </svg>
  );
}

function Streamer({ len, color }: { len: number; color: string }) {
  const h = len + 8;
  return (
    <svg width="14" height={h} viewBox={`0 0 14 ${h}`} fill="none">
      <path
        d={`M7 0c3 3-3 5 0 8s-3 5 0 8${len > 12 ? " -3 5 0 8" : ""}`}
        stroke={color}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function NewYearStars() {
  return (
    <HangingRow
      lightsClassName={styles.lights}
      renderPiece={(i, len) => {
        const [kind, color] = SEQUENCE[i % SEQUENCE.length];
        return kind === "star" ? <HangingStar len={len} color={color} /> : <Streamer len={len} color={color} />;
      }}
    />
  );
}

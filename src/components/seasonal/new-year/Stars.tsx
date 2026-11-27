"use client";

import shared from "../seasonal.module.css";
import styles from "./newyear.module.css";

const GOLD = "#c9a15a";
const SILVER = "#c8ccd4";
const NAVY = "#4a5f8f";

// [left %, string length px, kind, color, shown on mobile]
const ITEMS: [number, number, "star" | "streamer", string, boolean][] = [
  [3, 12, "star", GOLD, true],
  [8, 18, "streamer", GOLD, false],
  [13, 10, "star", SILVER, false],
  [19, 16, "star", GOLD, true],
  [81, 14, "star", SILVER, true],
  [87, 9, "streamer", NAVY, false],
  [92, 17, "star", GOLD, false],
  [97, 11, "star", SILVER, true],
];

function Piece({ len, kind, color }: { len: number; kind: "star" | "streamer"; color: string }) {
  const h = len + 14;
  return (
    <svg width="14" height={h} viewBox={`0 0 14 ${h}`} fill="none">
      {kind === "star" ? (
        <>
          <path d={`M7 0v${len}`} stroke={GOLD} strokeOpacity=".55" strokeWidth=".8" />
          <path
            d={`M7 ${len}l1.6 3.4 3.7.5-2.7 2.6.7 3.7L7 ${len + 8.5}l-3.3 1.7.7-3.7-2.7-2.6 3.7-.5z`}
            fill={color}
          />
        </>
      ) : (
        <path
          d={`M7 0c3 3-3 5 0 8s-3 5 0 8 ${len > 12 ? "-3 5 0 8" : ""}`}
          stroke={color}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export default function NewYearStars() {
  return (
    <div className={shared.hangRow}>
      <div className={`${shared.edgeLights} ${styles.lights}`} />
      {ITEMS.map(([left, len, kind, color, mobile]) => (
        <div
          key={left}
          className={`${shared.hangItem} ${mobile ? "" : shared.hangDesktopOnly}`}
          style={{ left: `${left}%`, opacity: 0.85 }}
        >
          <Piece len={len} kind={kind} color={color} />
        </div>
      ))}
    </div>
  );
}

"use client";

import shared from "../seasonal.module.css";
import styles from "./winter.module.css";

const GOLD = "#c9a15a";
const RED = "#7a1f24";
const PINE = "#2f5d45";

// [left %, string length px, kind, color, shown on mobile]
const ITEMS: [number, number, "ball" | "bell", string, boolean][] = [
  [3, 12, "ball", GOLD, true],
  [8, 18, "bell", GOLD, false],
  [13, 10, "ball", RED, false],
  [19, 16, "ball", PINE, true],
  [81, 14, "ball", RED, true],
  [87, 9, "bell", GOLD, false],
  [92, 17, "ball", PINE, false],
  [97, 11, "ball", GOLD, true],
];

function Ornament({ len, kind, color }: { len: number; kind: "ball" | "bell"; color: string }) {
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
    <div className={shared.hangRow}>
      <div className={`${shared.edgeLights} ${styles.lights}`} />
      {ITEMS.map(([left, len, kind, color, mobile]) => (
        <div
          key={left}
          className={`${shared.hangItem} ${mobile ? "" : shared.hangDesktopOnly}`}
          style={{ left: `${left}%`, opacity: 0.85 }}
        >
          <Ornament len={len} kind={kind} color={color} />
        </div>
      ))}
    </div>
  );
}

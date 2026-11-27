"use client";

import type { ReactNode } from "react";
import shared from "./seasonal.module.css";

// Evenly spread hanging pieces across the full width under the header,
// plus the faint edge lights. 24 on desktop (>=1024px), 12 on tablet,
// 8 on phones; each tier is its own evenly spaced subset.
const COUNT = 24;

function rand(i: number) {
  const x = Math.sin(i * 91.17 + 3.3) * 43758.5453;
  return x - Math.floor(x);
}

export default function HangingRow({
  lightsClassName,
  renderPiece,
}: {
  lightsClassName: string;
  renderPiece: (index: number, stringLength: number) => ReactNode;
}) {
  return (
    <div className={shared.hangRow}>
      <div className={`${shared.edgeLights} ${lightsClassName}`} />
      {Array.from({ length: COUNT }, (_, i) => {
        const len = 9 + Math.round(rand(i) * 9); // 9–18 px: short
        const tiers = `${i % 3 === 1 ? shared.hangM : ""} ${i % 2 === 0 ? shared.hangT : ""}`;
        return (
          <div
            key={i}
            className={`${shared.hangItem} ${tiers}`}
            style={{ left: `${(((i + 0.5) / COUNT) * 100).toFixed(3)}%`, opacity: 0.85 }}
          >
            {renderPiece(i, len)}
          </div>
        );
      })}
    </div>
  );
}

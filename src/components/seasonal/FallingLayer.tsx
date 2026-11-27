"use client";

import styles from "./seasonal.module.css";

// Shared CSS-only falling layer (snow, confetti), rendered once inside the
// fixed page-background slot. Positions are deterministic, so every render
// is identical. About 30 pieces on desktop, 14 on small screens (CSS hides
// the rest). Transform-only animation (compositor, no layout). Under
// prefers-reduced-motion the pieces stay still, scattered over the screen.
const COUNT = 30;

function rand(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export default function FallingLayer({
  pieceClassName,
  colors,
}: {
  pieceClassName: string;
  colors: string[];
}) {
  return (
    <div className={styles.fallLayer}>
      {Array.from({ length: COUNT }, (_, i) => {
        const duration = 22 + rand(i, 2) * 16; // 22–38 s per screen height: slow
        return (
          <span
            key={i}
            className={`${styles.fallPiece} ${pieceClassName}`}
            style={
              {
                left: `${(rand(i, 1) * 100).toFixed(2)}%`,
                color: colors[i % colors.length],
                animationDuration: `${duration.toFixed(1)}s`,
                animationDelay: `-${(rand(i, 3) * duration).toFixed(1)}s`,
                "--yf": rand(i, 4).toFixed(3),
                "--drift": `${Math.round((rand(i, 5) - 0.5) * 60)}px`,
                "--s": (0.6 + rand(i, 6) * 0.8).toFixed(2),
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

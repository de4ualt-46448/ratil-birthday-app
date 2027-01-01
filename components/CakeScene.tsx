"use client";
import { useRef, useState } from "react";
import styles from "./CakeScene.module.css";

const tiers = [
  { w: 260, h: 54, c: "#c9798e" },
  { w: 226, h: 49, c: "#d58897" },
  { w: 194, h: 45, c: "#e098a7" },
  { w: 164, h: 41, c: "#e9a7b3" },
  { w: 136, h: 37, c: "#efb5bf" },
  { w: 108, h: 33, c: "#f2c1c9" },
  { w: 82, h: 29, c: "#f5ccd3" },
];

const colors = ["rose", "cream", "lavender", "berry", "gold"];

export type SceneGift = { id: string; sender_name: string; box_color: string };

export function CakeScene({ gifts, onGiftClick }: { gifts?: SceneGift[]; onGiftClick?: (gift: SceneGift) => void } = {}) {
  const orbitGifts: SceneGift[] = gifts ?? Array.from({ length: 15 }, (_, i) => ({ id: String(i), sender_name: "", box_color: colors[i % colors.length] }));
  const [angle, setAngle] = useState(-16);
  const drag = useRef<{ x: number; a: number; id: number } | null>(null);

  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, a: angle, id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current?.id === e.pointerId) setAngle(drag.current.a + (e.clientX - drag.current.x) * 0.58);
  };
  const stop = () => { drag.current = null; };

  return (
    <div className={styles.wrap}>
      <div className={styles.hint}>
        <span>✧&nbsp;MADE OF LITTLE WISHES</span>
        <span>↔&nbsp;DRAG TO TURN</span>
      </div>
      <div
        className={styles.viewport}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={stop}
        onPointerCancel={stop}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setAngle((v) => v - 12);
          if (e.key === "ArrowRight") setAngle((v) => v + 12);
        }}
        tabIndex={0}
        role="img"
        aria-label="A rotating three-dimensional seven-tier pink birthday cake with lit number candles 1 and 3, surrounded by gift boxes. Drag to rotate."
      >
        <div className={styles.glow} />
        <div className={styles.world} style={{ transform: `rotateY(${angle}deg)` }}>
          <div className={styles.cake}>
            {tiers.map((t, i) => (
              <div
                key={i}
                className={styles.tier}
                style={{
                  width: t.w,
                  height: t.h,
                  top: -tiers.slice(0, i + 1).reduce((sum, item) => sum + item.h, 0),
                  zIndex: i + 1,
                  "--tier-color": t.c,
                  "--tier-width": `${t.w}px`,
                } as React.CSSProperties}
              >
                {Array.from({ length: 36 }, (_, j) => (
                  <i
                    key={j}
                    className={styles.facet}
                    style={{
                      width: `${Math.PI * t.w / 36 * 1.08}px`,
                      marginLeft: `${-Math.PI * t.w / 72 * 1.08}px`,
                      transform: `rotateY(${j * 10}deg) translateZ(${t.w / 2}px)`,
                    }}
                  />
                ))}
                <i className={styles.top} />
                <i className={styles.piping} />
                <i className={styles.pearl} />
                {i === 0 && <i className={styles.baseRing} />}
              </div>
            ))}
            <div className={styles.plate} />
            <div className={styles.cakeShadow} />
            <div className={styles.candles} aria-label="Number candles 1 and 3">
              <strong>1</strong>
              <strong>3</strong>
            </div>
          </div>
          <div className={styles.orbit}>
            {orbitGifts.map((gift, i) => {
              const a = i * (360 / Math.max(orbitGifts.length, 1));
              const color = colors.includes(gift.box_color) ? gift.box_color : colors[i % colors.length];
              return (
                <button
                  type="button"
                  key={gift.id}
                  className={styles.giftAt}
                  style={{ transform: `rotateY(${a}deg) translateZ(var(--radius)) rotateY(${-a}deg)` }}
                  title={gift.sender_name || "A wrapped birthday gift"}
                  aria-label={gift.sender_name ? `Open gift from ${gift.sender_name}` : "A wrapped birthday gift"}
                  onClick={() => onGiftClick?.(gift)}
                >
                  <GiftBox color={color} />
                  {gift.sender_name && <span className={styles.giftName}>{gift.sender_name}</span>}
                </button>
              );
            })}
          </div>
        </div>
        <div className={styles.ground} />
        <span className={`${styles.sparkle} ${styles.s1}`}>✧</span>
        <span className={`${styles.sparkle} ${styles.s2}`}>✦</span>
        <span className={`${styles.sparkle} ${styles.s3}`}>·</span>
      </div>
      <div className={styles.caption}>A little surprise from every side <span>✦</span></div>
    </div>
  );
}

function GiftBox({ color }: { color: string }) {
  return (
    <div className={`${styles.box} ${styles[color]}`}>
      <i className={styles.front} />
      <i className={styles.back} />
      <i className={styles.left} />
      <i className={styles.right} />
      <i className={styles.bottom} />
      <i className={styles.lidTop} />
      <i className={styles.lidFront} />
      <i className={styles.lidLeft} />
      <i className={styles.lidRight} />
      <i className={styles.ribbonFront} />
      <i className={styles.ribbonBack} />
      <i className={styles.ribbonLeft} />
      <i className={styles.ribbonRight} />
      <i className={styles.ribbonTop} />
      <i className={styles.bowL} />
      <i className={styles.bowR} />
      <i className={styles.bowKnot} />
      <i className={styles.bowLoopL} />
      <i className={styles.bowLoopR} />
    </div>
  );
}
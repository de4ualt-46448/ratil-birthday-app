"use client";
import { useRef, useState } from "react";
import styles from "./CakeScene.module.css";

const tiers = [
  { w: 280, h: 58, c: "#d48fa1" },
  { w: 240, h: 52, c: "#dd9db1" },
  { w: 200, h: 48, c: "#e6abc1" },
  { w: 164, h: 44, c: "#eeb9d0" },
  { w: 132, h: 40, c: "#f4c8dd" },
  { w: 102, h: 36, c: "#f8d6e8" },
  { w: 74, h: 32, c: "#fbe3f1" },
];

const colors = ["rose", "cream", "lavender", "berry", "gold"];

export type SceneGift = { id: string; sender_name: string; box_color: string };

export function CakeScene({ gifts, onGiftClick }: { gifts?: SceneGift[]; onGiftClick?: (gift: SceneGift) => void } = {}) {
  const realGifts = gifts?.length ? gifts : [];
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
        aria-label={realGifts.length > 0 
          ? `A rotating three-dimensional seven-tier birthday cake with ${realGifts.length} gift box${realGifts.length !== 1 ? 'es' : ''} around it. Drag to rotate.`
          : "A rotating three-dimensional seven-tier birthday cake. Drag to rotate."}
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
                {Array.from({ length: 40 }, (_, j) => (
                  <i
                    key={j}
                    className={styles.facet}
                    style={{
                      width: `${Math.PI * t.w / 40 * 1.1}px`,
                      marginLeft: `${-Math.PI * t.w / 80 * 1.1}px`,
                      transform: `rotateY(${j * 9}deg) translateZ(${t.w / 2}px)`,
                    }}
                  />
                ))}
                <i className={styles.top} />
                <i className={styles.piping} />
                <i className={styles.pearls} />
                {i === 0 && <i className={styles.baseRing} />}
                {i === tiers.length - 1 && <i className={styles.topDecoration} />}
              </div>
            ))}
            <div className={styles.plate} />
            <div className={styles.cakeShadow} />
            <div className={styles.candles}>
              {[...Array(13)].map((_, idx) => (
                <i key={idx} style={{ animationDelay: `${idx * 0.08}s` }} />
              ))}
              <strong>13</strong>
            </div>
          </div>
          
          {realGifts.length > 0 && (
            <div className={styles.giftRing}>
              {realGifts.map((gift, i) => {
                const a = i * (360 / realGifts.length) - 90;
                const radius = 180;
                const x = Math.cos(a * Math.PI / 180) * radius;
                const z = Math.sin(a * Math.PI / 180) * radius;
                const color = colors.includes(gift.box_color) ? gift.box_color : colors[i % colors.length];
                return (
                  <button
                    type="button"
                    key={gift.id}
                    className={styles.giftAt}
                    style={{ 
                      transform: `translateX(${x}px) translateZ(${z}px) rotateY(${-a}deg)` 
                    }}
                    title={gift.sender_name || "A wrapped birthday gift"}
                    aria-label={gift.sender_name ? `Open gift from ${gift.sender_name}` : "A wrapped birthday gift"}
                    onClick={() => onGiftClick?.(gift)}
                  >
                    <GiftBox color={color} />
                    <span className={styles.giftName}>{gift.sender_name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div className={styles.ground} />
        <span className={`${styles.sparkle} ${styles.s1}`}>✧</span>
        <span className={`${styles.sparkle} ${styles.s2}`}>✦</span>
        <span className={`${styles.sparkle} ${styles.s3}`}>·</span>
      </div>
      <div className={styles.caption}>{realGifts.length > 0 ? `${realGifts.length} little wish${realGifts.length !== 1 ? 'es' : ''} waiting` : 'A cake full of love'} <span>✦</span></div>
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
      <i className={styles.bowCenter} />
    </div>
  );
}
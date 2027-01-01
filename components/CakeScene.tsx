"use client";
import { useRef, useState } from "react";
import styles from "./CakeScene.module.css";

export type SceneGift = { id: string; sender_name: string; box_color: string };

// One coordinate system for plate, cake, candles and gifts.
const CX = 300;       // centre line
const BASE = 520;     // where the cake meets the plate
const TILT = 0.28;    // vertical squash of every circle
const RAD = Math.PI / 180;

const SHAPES = [
  { r: 180, h: 46 }, { r: 158, h: 43 }, { r: 137, h: 40 }, { r: 117, h: 37 },
  { r: 98, h: 34 }, { r: 80, h: 31 }, { r: 63, h: 29 },
];
const TIERS = SHAPES.map((s, i) => {
  const yb = BASE - SHAPES.slice(0, i).reduce((sum, t) => sum + t.h, 0);
  return { ...s, yb, yt: yb - s.h, ry: s.r * TILT };
});
const TOP = TIERS[TIERS.length - 1].yt;

const GIFT_COLORS: Record<string, string> = {
  rose: "#bd7588", cream: "#d6bba5", lavender: "#a99abd", berry: "#90455f", gold: "#c6a16d",
};

type Tier = (typeof TIERS)[number];

function side({ r, ry, yt, yb }: Tier) {
  return `M${CX - r} ${yt}V${yb}A${r} ${ry} 0 0 0 ${CX + r} ${yb}V${yt}A${r} ${ry} 0 0 0 ${CX - r} ${yt}Z`;
}

// Icing that hangs over the front edge and turns with the cake.
function drip(t: Tier, angle: number, seed: number) {
  const drops = Math.round(t.r / 9);
  const points: string[] = [];
  for (let a = 90; a >= -90; a -= 2) {
    const turn = (a - angle) * RAD;
    const wave = Math.max(0, Math.cos(turn * drops + seed)) ** 3;
    const depth = 4 + wave * (7 + 4 * Math.sin(turn * 3 + seed));
    points.push(`L${(CX + t.r * Math.sin(a * RAD)).toFixed(1)} ${(t.yt + t.ry * Math.cos(a * RAD) + depth).toFixed(1)}`);
  }
  return `M${CX - t.r} ${t.yt}A${t.r} ${t.ry} 0 0 0 ${CX + t.r} ${t.yt}${points.join("")}Z`;
}

function ring(count: number, r: number, y: number, angle: number) {
  return Array.from({ length: count }, (_, i) => {
    const a = (i * 360 / count + angle) * RAD;
    return { i, x: CX + r * Math.sin(a), y: y + r * TILT * Math.cos(a), depth: Math.cos(a) };
  });
}

export function CakeScene({ gifts = [], onGiftClick }: { gifts?: SceneGift[]; onGiftClick?: (gift: SceneGift) => void } = {}) {
  const [angle, setAngle] = useState(-16);
  const drag = useRef<{ x: number; a: number; id: number; moved: boolean } | null>(null);
  const dragged = useRef(false);

  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    dragged.current = false;
    drag.current = { x: e.clientX, a: angle, id: e.pointerId, moved: false };
  };
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved && Math.abs(e.clientX - d.x) < 5) return;
    // Capture only once it is a real drag, so taps still reach the gifts.
    if (!d.moved) e.currentTarget.setPointerCapture(e.pointerId);
    d.moved = dragged.current = true;
    setAngle(d.a + (e.clientX - d.x) * 0.5);
  };
  const stop = () => { drag.current = null; };

  const orbit = gifts.map((gift, i) => {
    const a = (i * 360 / gifts.length + angle) * RAD;
    return { gift, x: CX + 255 * Math.sin(a), y: 530 + 72 * Math.cos(a), depth: Math.cos(a) };
  }).sort((a, b) => a.depth - b.depth);

  const renderGift = ({ gift, x, y, depth }: (typeof orbit)[number]) => {
    const open = () => { if (!dragged.current) onGiftClick?.(gift); };
    return (
      <g
        key={gift.id}
        className={styles.gift}
        transform={`translate(${x} ${y}) scale(${0.88 + depth * 0.12})`}
        role="button"
        tabIndex={0}
        aria-label={`Open gift from ${gift.sender_name || "a friend"}`}
        onClick={open}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); dragged.current = false; open(); } }}
      >
        <ellipse cy="2" rx="34" ry="8" fill="#68414b" opacity=".18" />
        <rect x="-25" y="-38" width="50" height="39" rx="3" fill={GIFT_COLORS[gift.box_color] ?? GIFT_COLORS.rose} />
        <rect x="-29" y="-47" width="58" height="12" rx="3" fill={GIFT_COLORS[gift.box_color] ?? GIFT_COLORS.rose} />
        <rect x="-29" y="-47" width="58" height="12" rx="3" fill="#fff" opacity=".22" />
        <rect x="-4" y="-47" width="8" height="48" fill="#fff4e8" />
        <path d="M0-47C-26-66-30-40 0-47C30-40 26-66 0-47Z" fill="none" stroke="#fff4e8" strokeWidth="4" />
        {gift.sender_name && <text className={styles.name} y="18">{gift.sender_name}</text>}
      </g>
    );
  };

  return (
    <div className={styles.wrap}>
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
        role="group"
        aria-label="Seven-tier pink birthday cake with lit number candles 1 and 3. Drag or use the arrow keys to turn it."
      >
        <svg className={styles.scene} viewBox="0 90 600 565">
          <defs>
            <linearGradient id="sponge" x1="0" x2="1">
              <stop offset="0" stopColor="#b95f7a" /><stop offset=".28" stopColor="#f0aebd" />
              <stop offset=".42" stopColor="#f9c9d2" /><stop offset=".75" stopColor="#e595a8" />
              <stop offset="1" stopColor="#a84f6b" />
            </linearGradient>
            <linearGradient id="icing" x1="0" x2="1">
              <stop offset="0" stopColor="#ecd3cf" /><stop offset=".38" stopColor="#fffdf8" />
              <stop offset="1" stopColor="#e3c3c2" />
            </linearGradient>
            <radialGradient id="china" cx=".4" cy=".35" r=".75">
              <stop offset="0" stopColor="#fff" /><stop offset=".7" stopColor="#f8efea" />
              <stop offset="1" stopColor="#e4d0cc" />
            </radialGradient>
            <linearGradient id="gold" x1="0" x2="1">
              <stop offset="0" stopColor="#a87c45" /><stop offset=".35" stopColor="#f6dfa8" />
              <stop offset=".65" stopColor="#c99c5c" /><stop offset="1" stopColor="#8f6636" />
            </linearGradient>
            <radialGradient id="halo">
              <stop offset="0" stopColor="#ffd98a" stopOpacity=".8" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
            </radialGradient>
          </defs>

          {orbit.filter((g) => g.depth < 0).map(renderGift)}

          {/* Cake stand: foot, stem, then the plate */}
          <ellipse cx={CX} cy="636" rx="150" ry="15" fill="#68414b" opacity=".12" />
          <path d="M276 570 Q285 606 232 626 A68 13 0 0 0 368 626 Q315 606 324 570Z" fill="url(#icing)" />
          <ellipse cx={CX} cy="536" rx="232" ry="66" fill="#d3b7b5" />
          <ellipse cx={CX} cy="532" rx="232" ry="66" fill="url(#gold)" />
          <ellipse cx={CX} cy="529" rx="227" ry="63" fill="url(#china)" />
          <ellipse cx={CX} cy="527" rx="208" ry="56" fill="none" stroke="#e2cbc7" strokeWidth="1.5" />
          <ellipse cx={CX} cy={BASE + 5} rx="188" ry="52" fill="#75404f" opacity=".2" />

          {TIERS.map((t, n) => (
            <g key={n}>
              <path d={side(t)} fill="url(#sponge)" />
              {ring(Math.round(t.r / 13), t.r, t.yt + t.h * 0.66, angle + n * 17).filter((p) => p.depth > 0.1).map((p) => (
                <g key={p.i} transform={`translate(${p.x} ${p.y}) scale(${p.depth} 1)`} opacity=".95">
                  {[0, 72, 144, 216, 288].map((petal) => (
                    <circle key={petal} cx={3.6 * Math.sin(petal * RAD)} cy={-3.6 * Math.cos(petal * RAD)} r="2.8" fill="#fff6f0" />
                  ))}
                  <circle r="2" fill="#d6a85f" />
                </g>
              ))}
              <ellipse cx={CX} cy={t.yt} rx={t.r} ry={t.ry} fill="url(#icing)" />
              <path d={drip(t, angle, n * 2)} fill="url(#icing)" />
              <ellipse cx={CX} cy={t.yt} rx={t.r - 5} ry={t.ry - 2} fill="none" stroke="#f1dcd8" strokeWidth="1.5" />
              {ring(Math.round(t.r / 4.4), t.r, t.yb - 2, angle).filter((p) => p.depth > -0.05).map((p) => (
                <g key={p.i}>
                  <circle cx={p.x} cy={p.y} r="4.6" fill="#fff4ee" stroke="#d9b1b4" strokeWidth=".7" />
                  <circle cx={p.x - 1.4} cy={p.y - 1.4} r="1.3" fill="#fff" />
                </g>
              ))}
            </g>
          ))}

          {/* Number candles standing on the top tier */}
          {[272, 328].map((x) => (
            <ellipse key={x} cx={x} cy={TOP - 1} rx="17" ry="4" fill="#75404f" opacity=".22" />
          ))}
          {[
            { x: 272, d: "M-10-56L4-68V-6" },
            { x: 328, d: "M-14-66C4-76 20-62 12-48C8-41 0-39-5-39C6-40 18-34 16-22C14-4-6-2-16-11" },
          ].map(({ x, d }) => (
            <g key={x} transform={`translate(${x} ${TOP})`}>
              <circle cx="0" cy="-98" r="30" fill="url(#halo)" />
              {[["#8f6636", 19], ["#e9c987", 15], ["#c9788c", 9], ["#fbe3e4", 2.5]].map(([colour, width]) => (
                <path key={width} d={d} fill="none" stroke={colour as string} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
              ))}
              <path d="M0-77V-87" stroke="#5c3b35" strokeWidth="2.5" />
              <g className={styles.flame}>
                <path d="M0-112C8-101 10-93 6-88C3-84-3-84-6-88C-10-93-7-101 0-112Z" fill="#ffb347" />
                <path d="M0-101C4-95 5-91 3-88C1-86-1-86-3-88C-5-91-3-95 0-101Z" fill="#fff6c4" />
              </g>
            </g>
          ))}

          {orbit.filter((g) => g.depth >= 0).map(renderGift)}
        </svg>
      </div>
      <p className={styles.caption}>Drag to turn the cake</p>
    </div>
  );
}

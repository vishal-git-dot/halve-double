import { motion, useReducedMotion } from "framer-motion";
import type { Pair } from "@/lib/halving";
import { fmt } from "@/lib/halving";

function gridStep(max: number) {
  let g = 1;
  while (max / g > 60) g *= 10;
  return g;
}

function gridPath(w: number, h: number, g: number) {
  let d = "";
  for (let x = g; x < w; x += g) d += `M${x} 0V${h}`;
  for (let y = g; y < h; y += g) d += `M0 ${y}H${w}`;
  return d;
}

function Piece({ w, h, g }: { w: number; h: number; g: number }) {
  return (
    <>
      <rect width={w} height={h} className="fill-chalk/5" />
      <path d={gridPath(w, h, g)} className="stroke-chalk/30" strokeWidth={1} vectorEffect="non-scaling-stroke" fill="none" />
      <rect width={w} height={h} className="stroke-chalk" strokeWidth={2} vectorEffect="non-scaling-stroke" fill="none" />
    </>
  );
}

export function TileStage({ prev, cur, dur }: { prev: Pair | null; cur: Pair; dur: number }) {
  const reduce = useReducedMotion();
  if (cur.a === 0 || cur.b === 0) {
    return (
      <p className="font-hand text-3xl text-chalk-dim text-center px-6">
        No tiles at all. Anything times 0 is 0.
      </p>
    );
  }
  const animated = !!prev && prev.a === cur.a * 2;
  const W = animated ? prev.a : cur.a;
  const H = cur.b;
  const g = gridStep(Math.max(W, H));
  const ratio = Math.min(6, Math.max(1 / 6, W / H));
  const squeezed = ratio !== W / H;
  const sec = dur / 1000;
  const move = reduce ? { duration: 0 } : { delay: sec * 0.25, duration: sec * 0.5, times: [0, 0.5, 1], ease: "easeInOut" as const };
  const key = `${cur.a}x${cur.b}`;

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="relative" style={{ aspectRatio: `${ratio}`, width: ratio >= 1 ? "min(100%, 26rem)" : `min(100%, ${26 * ratio}rem)`, maxHeight: "26rem" }}>
        <svg key={key} viewBox={`-0.5 -0.5 ${W + 1} ${H + 1}`} preserveAspectRatio="none" className="h-full w-full overflow-visible" role="img"
          aria-label={`${fmt(cur.a)} by ${fmt(cur.b)} rectangle of ${fmt(cur.a * cur.b)} tiles`}>
          {animated ? (
            <>
              <Piece w={cur.a} h={prev.b} g={g} />
              <motion.line x1={cur.a} x2={cur.a} y1={-H * 0.04} y2={prev.b + H * 0.04} className="stroke-dusty" strokeWidth={2.5}
                strokeDasharray="6 5" vectorEffect="non-scaling-stroke"
                initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: sec * 0.8, times: [0, 0.2, 0.7, 1] }} />
              <motion.g initial={{ x: cur.a, y: 0 }} animate={{ x: [cur.a, cur.a, 0], y: [0, prev.b, prev.b] }} transition={move}>
                <Piece w={cur.a} h={prev.b} g={g} />
              </motion.g>
            </>
          ) : (
            <motion.g initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: reduce ? 0 : 0.5 }}>
              <Piece w={cur.a} h={cur.b} g={g} />
            </motion.g>
          )}
        </svg>
        {animated && (
          <>
            <motion.div className="absolute -top-9 left-1/2 flex items-center gap-1 font-hand text-2xl text-dusty"
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : sec * 0.15 }}>
              ÷2 <span className="font-body text-sm text-chalk-dim">width</span>
            </motion.div>
            <motion.div className="absolute top-1/2 -left-14 flex flex-col items-center font-hand text-2xl text-pink-chalk"
              initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: reduce ? 0 : sec * 0.5 }}>
              ×2
              <svg width="16" height="44" viewBox="0 0 16 44" className="stroke-pink-chalk" fill="none" strokeWidth="2" strokeLinecap="round">
                <path d="M8 2 C 7 15, 9 28, 8 40 M3 34 L8 41 L13 33" />
              </svg>
              <span className="font-body text-sm text-chalk-dim">height</span>
            </motion.div>
          </>
        )}
      </div>
      <motion.p key={key + "t"} className="text-center text-sm text-chalk-dim" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ delay: reduce ? 0 : animated ? sec * 0.75 : 0.3 }}>
        {animated ? `Same ${fmt(cur.a * cur.b)} tiles. Just rearranged.` : `${fmt(cur.a)} × ${fmt(cur.b)} = ${fmt(cur.a * cur.b)} tiles`}
        {g > 1 && <span className="block text-xs">each square = {fmt(g)} × {fmt(g)} tiles</span>}
        {squeezed && <span className="block text-xs">shape squeezed to fit</span>}
      </motion.p>
    </div>
  );
}

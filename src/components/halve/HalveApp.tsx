import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MAX_INPUT, binaryParts, buildPlan, fmt, type Plan } from "@/lib/halving";
import { cn } from "@/lib/utils";
import { TileStage } from "./TileStage";

type Speed = "slow" | "normal" | "fast";
const SPEED_MS: Record<Speed, number> = { slow: 4200, normal: 2800, fast: 1500 };
type Stage = { kind: "simple"; i: number } | { kind: "switch" } | { kind: "finish" };

function stagesFor(plan: Plan): Stage[] {
  const s: Stage[] = plan.simple.map((_, i) => ({ kind: "simple", i }));
  if (plan.peasant) s.push({ kind: "switch" });
  s.push({ kind: "finish" });
  return s;
}

function Morph({ value, className }: { value: string; className?: string }) {
  return (
    <span className={cn("relative inline-flex overflow-hidden px-1 -mx-1", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={value} initial={{ y: "60%", opacity: 0, filter: "blur(4px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-60%", opacity: 0, filter: "blur(4px)" }} transition={{ duration: 0.45 }}>
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Header({ right, center }: { right?: string; center?: string }) {
  return (
    <header className="grid grid-cols-[1fr_auto_1fr] items-center px-5 pt-5 sm:px-14 sm:pt-10">
      <span className="font-hand text-2xl text-chalk-dim sm:text-3xl">Halve &amp; Double</span>
      <span className="hidden font-hand text-2xl text-chalk sm:inline sm:text-3xl">{center}</span>
      <span className="justify-self-end text-sm text-chalk-dim">{right}</span>
    </header>
  );
}

function Ledge({ children }: { children: React.ReactNode }) {
  return (
    <footer className="px-5 pb-5 sm:px-14 sm:pb-8">
      <div className="h-3 rounded-full bg-ledge shadow-[0_3px_0_oklch(0_0_0/0.25)]" />
      <div className="mt-5 flex items-center justify-between gap-3">{children}</div>
    </footer>
  );
}

const pill = "rounded-full bg-dusty px-8 py-2.5 font-hand text-2xl font-bold text-slate-board transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chalk";
const roundBtn = "grid size-12 place-items-center rounded-full border-2 border-chalk-dim text-chalk transition hover:border-chalk disabled:opacity-30";

function WhyLink({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="font-hand text-2xl text-pink-chalk underline decoration-wavy decoration-1 underline-offset-4 sm:text-3xl">
      Why does this work?
    </button>
  );
}

/* ---------------- Start ---------------- */
function StartScreen({ onPlay, speed, setSpeed }: { onPlay: (x: number, y: number) => void; speed: Speed; setSpeed: (s: Speed) => void }) {
  const [x, setX] = useState("48");
  const [y, setY] = useState("25");
  const parse = (v: string) => (/^\d{1,5}$/.test(v) ? Number(v) : NaN);
  const nx = parse(x);
  const ny = parse(y);
  const valid = !Number.isNaN(nx) && !Number.isNaN(ny) && nx <= MAX_INPUT && ny <= MAX_INPUT;
  const clean = (v: string) => v.replace(/\D/g, "").slice(0, 5);
  const slot = "w-[4ch] min-w-0 rounded-[14px] border-2 border-dashed border-chalk-dim bg-slate-2/60 text-center font-hand text-7xl font-bold text-chalk outline-none focus:border-dusty sm:text-9xl";

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-5 py-8 text-center">
        <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="font-hand text-6xl font-bold text-chalk sm:text-8xl">
          Halve &amp; Double
        </motion.h1>
        <p className="text-lg text-chalk-dim sm:text-xl">Watch multiplication get easier</p>
        <form className="mt-4 flex flex-col items-center gap-8 sm:flex-row" onSubmit={(e) => { e.preventDefault(); if (valid) onPlay(nx, ny); }}>
          <div className="flex items-center gap-3 sm:gap-6">
            <input aria-label="First number" inputMode="numeric" value={x} onChange={(e) => setX(clean(e.target.value))} className={cn(slot, "text-dusty")} />
            <span className="font-hand text-6xl text-chalk-dim">×</span>
            <input aria-label="Second number" inputMode="numeric" value={y} onChange={(e) => setY(clean(e.target.value))} className={cn(slot, "text-pink-chalk")} />
          </div>
          <motion.button type="submit" disabled={!valid} aria-label="Play" whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }}
            className="grid size-28 place-items-center rounded-full bg-dusty text-slate-board shadow-[0_8px_30px_-8px_var(--dusty)] disabled:opacity-40">
            <Play className="ml-1 size-12 fill-current" />
          </motion.button>
        </form>
        {!valid && <p className="text-sm text-pink-chalk">Enter two whole numbers from 0 to {fmt(MAX_INPUT)}.</p>}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <span className="text-chalk-dim">Try</span>
          {([[16, 25], [13, 24], [99, 8]] as const).map(([a, b]) => (
            <button key={`${a}${b}`} onClick={() => onPlay(a, b)} className="rounded-[14px] border-2 border-chalk-dim px-4 py-1 font-hand text-2xl text-chalk hover:border-dusty">
              {a} × {b}
            </button>
          ))}
        </div>
      </main>
      <Ledge>
        <SpeedToggle speed={speed} setSpeed={setSpeed} />
        <span />
      </Ledge>
    </div>
  );
}

function SpeedToggle({ speed, setSpeed }: { speed: Speed; setSpeed: (s: Speed) => void }) {
  return (
    <div className="flex items-center gap-2" role="radiogroup" aria-label="Speed">
      <span className="hidden text-chalk-dim sm:inline">Speed</span>
      {(["slow", "normal", "fast"] as const).map((s) => (
        <button key={s} role="radio" aria-checked={speed === s} onClick={() => setSpeed(s)}
          className={cn("rounded-full px-3 py-1 font-hand text-xl", speed === s ? "bg-chalk text-slate-board" : "text-chalk-dim hover:text-chalk")}>
          {s}
        </button>
      ))}
    </div>
  );
}

/* ---------------- Switch modal ---------------- */
function SwitchModal({ plan, onContinue }: { plan: Plan; onContinue: () => void }) {
  const row = plan.peasant?.[0];
  if (!row) return null;
  return (
    <motion.div className="fixed inset-0 z-40 grid place-items-center bg-slate-board/70 p-4 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby="odd-title" initial={{ scale: 0.8, rotate: -2, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.45 }} className="w-full max-w-xl rounded-[14px] border-2 border-chalk/70 bg-slate-2 p-6 text-center sm:p-10">
        <motion.h2 id="odd-title" className="font-hand text-6xl font-bold text-pink-chalk sm:text-8xl" initial={{ rotate: -6 }} animate={{ rotate: [-6, 3, -1, 0] }} transition={{ duration: 0.8 }}>
          Odd number!
        </motion.h2>
        <p className="mt-2 flex items-center justify-center gap-3 font-hand text-3xl font-bold text-chalk sm:text-4xl">
          <span className="relative px-3">
            {fmt(row.a)}
            <svg className="absolute -inset-2 h-[calc(100%+1rem)] w-[calc(100%+1rem)] overflow-visible" viewBox="0 0 100 60" preserveAspectRatio="none" fill="none">
              <motion.ellipse cx="50" cy="30" rx="46" ry="26" className="stroke-pink-chalk" strokeWidth="3" vectorEffect="non-scaling-stroke"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.5, duration: 0.6 }} />
            </svg>
          </span>
          can't halve evenly
        </p>
        <p className="mt-3 text-dusty">Switching to the Russian peasant method</p>
        <div className="mt-6 grid gap-3 text-left sm:grid-cols-2">
          <div className="rounded-[14px] border-2 border-dashed border-chalk-dim p-4">
            <p className="font-hand text-3xl text-chalk">{fmt(row.a)} → <span className="text-dusty">{fmt(Math.floor(row.a / 2))}</span></p>
            <p className="text-sm text-chalk-dim">Halve and drop the remainder</p>
          </div>
          <div className="rounded-[14px] border-2 border-dashed border-chalk-dim p-4">
            <p className="font-hand text-3xl text-chalk"><span className="text-pink-chalk underline decoration-wavy">{fmt(row.a)}</span> × {fmt(row.b)} ✓</p>
            <p className="text-sm text-chalk-dim">Keep rows where the left is odd</p>
          </div>
        </div>
        <button autoFocus onClick={onContinue} className={cn(pill, "mt-8 px-14")}>Continue</button>
      </motion.div>
    </motion.div>
  );
}

/* ---------------- Finish ---------------- */
function FinishScreen({ plan, onRestart, onWhy }: { plan: Plan; onRestart: () => void; onWhy: () => void }) {
  const reduce = useReducedMotion();
  const d = (s: number) => (reduce ? 0 : s);
  const rows = plan.peasant;
  const last = plan.simple[plan.simple.length - 1]!;
  const kept = rows?.filter((r) => r.keep) ?? [];
  const rowH = 76;

  return (
    <div className="flex min-h-screen flex-col">
      <Header center={rows ? "Add it up" : "Done!"} right={`${fmt(plan.x)} × ${fmt(plan.y)}`} />
      <main className="grid flex-1 items-center gap-10 px-5 py-8 sm:px-14 lg:grid-cols-[minmax(0,400px)_120px_minmax(0,1fr)] lg:gap-0">
        {rows ? (
          <>
            <div>
              <div className="flex h-[46px] items-end justify-between border-b-2 border-chalk-dim px-4 pb-2 text-lg">
                <span className="text-dusty">halve</span><span className="text-pink-chalk">double</span>
              </div>
              {rows.map((r, i) => (
                <motion.div key={i} className="relative flex items-center justify-between px-6 font-hand text-4xl font-bold sm:text-5xl" style={{ height: rowH }}
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: d(i * 0.35) }}>
                  <span className={r.keep ? "text-chalk" : "text-chalk/35"}>{fmt(r.a)}</span>
                  <span className={r.keep ? "text-chalk" : "text-chalk/35"}>{fmt(r.b)}</span>
                  {!r.keep && (
                    <svg className="absolute inset-x-1 top-1/2 h-3 w-[calc(100%-0.5rem)] -translate-y-1/2" viewBox="0 0 100 10" preserveAspectRatio="none">
                      <motion.path d="M1 7 Q 50 3 99 4" className="stroke-pink-chalk" strokeWidth="3" fill="none" vectorEffect="non-scaling-stroke" strokeLinecap="round"
                        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: d(rows.length * 0.35 + i * 0.15), duration: d(0.4) }} />
                    </svg>
                  )}
                </motion.div>
              ))}
            </div>
            <svg className="hidden w-full self-center overflow-visible lg:block" style={{ height: rows.length * rowH + 46 }} viewBox={`0 0 120 ${rows.length * rowH + 46}`} fill="none">
              {rows.map((r, i) => r.keep && (
                <motion.path key={i} d={`M4 ${46 + i * rowH + rowH / 2} C 70 ${46 + i * rowH + rowH / 2}, 60 ${(rows.length * rowH) / 2 + 46}, 116 ${(rows.length * rowH) / 2 + 46}`}
                  className="stroke-chalk" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round"
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: d(rows.length * 0.55 + 0.3), duration: d(0.7) }} />
              ))}
            </svg>
          </>
        ) : (
          <>
            <div className="space-y-2 font-hand text-4xl text-chalk">
              {plan.simple.map((p, i) => (
                <motion.p key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: d(i * 0.25) }}
                  className={i === plan.simple.length - 1 ? "text-chalk" : "text-chalk/45"}>{fmt(p.a)} × {fmt(p.b)}</motion.p>
              ))}
            </div>
            <span className="hidden lg:block" />
          </>
        )}
        <div className="lg:pl-8">
          <motion.p className="flex flex-wrap items-baseline gap-x-3 font-hand text-4xl font-bold text-chalk sm:text-5xl"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: d(rows ? rows.length * 0.55 + 0.8 : 0.6) }}>
            {rows ? kept.map((r, i) => (<span key={i}>{i > 0 && <span className="mr-3 text-chalk-dim">+</span>}{fmt(r.b)}</span>))
              : last.a === 0 || last.b === 0 ? "Anything × 0" : `1 × ${fmt(last.b)}`}
          </motion.p>
          <motion.p className="mt-2 font-hand text-8xl font-bold text-dusty sm:text-9xl"
            initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", bounce: 0.5, delay: d(rows ? rows.length * 0.55 + 1.4 : 1) }}>
            = {fmt(plan.answer)}
          </motion.p>
          {rows && rows[0] && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: d(rows.length * 0.55 + 2) }} className="mt-6 border-t-2 border-dashed border-chalk/25 pt-5">
              <p className="text-chalk-dim">{fmt(rows[0].a)} = {binaryParts(rows[0].a).filter((p) => p.on).map((p) => fmt(p.value)).join(" + ")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {binaryParts(rows[0].a).map((p) => (
                  <span key={p.value} className={cn("grid h-12 min-w-16 place-items-center rounded-[14px] border-2 px-3 font-hand text-2xl",
                    p.on ? "border-dusty bg-slate-2 text-chalk" : "border-dashed border-chalk/30 text-chalk/35")}>{fmt(p.value)}</span>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </main>
      <Ledge>
        <button onClick={onRestart} className={pill}>Try another</button>
        <WhyLink onClick={onWhy} />
      </Ledge>
    </div>
  );
}

/* ---------------- Why ---------------- */
function WhyDialog({ plan, onClose }: { plan: Plan; onClose: () => void }) {
  const r0 = plan.peasant?.[0];
  return (
    <motion.div className="fixed inset-0 z-50 grid place-items-center bg-slate-board/80 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby="why-title" onClick={(e) => e.stopPropagation()}
        initial={{ y: 30 }} animate={{ y: 0 }} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[14px] border-2 border-chalk/60 bg-slate-2 p-6 sm:p-10">
        <h2 id="why-title" className="font-hand text-5xl font-bold text-dusty">Why does this work?</h2>
        <h3 className="mt-6 font-hand text-3xl text-chalk">Halving and doubling</h3>
        <p className="mt-2 text-chalk/85">
          A multiplication like a × b is the area of a rectangle a tiles wide and b tiles tall. Cut it down the middle and stack one half under the other:
          it's now half as wide and twice as tall, with exactly the same tiles. So a × b = (a ÷ 2) × (b × 2). Keep going until one side is easy, like 1 or 10 or 100.
        </p>
        {r0 && (
          <>
            <h3 className="mt-6 font-hand text-3xl text-chalk">The Russian peasant method</h3>
            <p className="mt-2 text-chalk/85">
              When the left number is odd, halving leaves one column of tiles behind. That leftover column is worth exactly the right number in that row, so we keep it and add it at the end. Rows where the left is even leave nothing behind, so they're crossed out.
            </p>
            <p className="mt-2 text-chalk/85">
              Another way to see it: the odd rows spell {fmt(r0.a)} in binary ({fmt(r0.a)} = {binaryParts(r0.a).filter((p) => p.on).map((p) => fmt(p.value)).join(" + ")}), and each kept right value is {fmt(r0.b)} times one of those powers of two.
            </p>
          </>
        )}
        <button autoFocus onClick={onClose} className={cn(pill, "mt-8")}>Got it</button>
      </motion.div>
    </motion.div>
  );
}

/* ---------------- App ---------------- */
export function HalveApp() {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>("normal");
  const [why, setWhy] = useState(false);
  const stages = useMemo(() => (plan ? stagesFor(plan) : []), [plan]);
  const stage = stages[idx];
  const dur = SPEED_MS[speed];

  const start = (x: number, y: number) => { setPlan(buildPlan(x, y)); setIdx(0); setPlaying(true); };
  const go = useCallback((n: number) => setIdx((i) => Math.max(0, Math.min(stages.length - 1, i + n))), [stages.length]);

  useEffect(() => {
    if (!playing || !stage || stage.kind !== "simple" || why) return;
    const t = setTimeout(() => go(1), idx === 0 ? 1600 : dur);
    return () => clearTimeout(t);
  }, [playing, stage, idx, dur, go, why]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setWhy(false);
      if (!plan || why || stage?.kind !== "simple") return;
      if (e.key === " ") { e.preventDefault(); setPlaying((p) => !p); }
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [plan, why, stage, go]);

  return (
    <MotionConfig reducedMotion="user">
      {!plan || !stage ? (
        <StartScreen onPlay={start} speed={speed} setSpeed={setSpeed} />
      ) : stage.kind === "finish" ? (
        <FinishScreen plan={plan} onRestart={() => setPlan(null)} onWhy={() => setWhy(true)} />
      ) : (
        <Playback plan={plan} idx={idx} stages={stages} dur={dur} playing={playing} speed={speed} setSpeed={setSpeed}
          onToggle={() => setPlaying((p) => !p)} go={go} onWhy={() => { setPlaying(false); setWhy(true); }} />
      )}
      <AnimatePresence>
        {plan && stage?.kind === "switch" && !why && <SwitchModal plan={plan} onContinue={() => go(1)} />}
        {plan && why && <WhyDialog plan={plan} onClose={() => setWhy(false)} />}
      </AnimatePresence>
    </MotionConfig>
  );
}

function Playback({ plan, idx, stages, dur, playing, speed, setSpeed, onToggle, go, onWhy }: {
  plan: Plan; idx: number; stages: Stage[]; dur: number; playing: boolean; speed: Speed; setSpeed: (s: Speed) => void;
  onToggle: () => void; go: (n: number) => void; onWhy: () => void;
}) {
  const simpleIdx = Math.min(idx, plan.simple.length - 1);
  const cur = plan.simple[simpleIdx]!;
  const prev = simpleIdx > 0 ? plan.simple[simpleIdx - 1]! : null;
  const isSwitch = stages[idx]?.kind === "switch";
  const stepItems = [...plan.simple.map((p) => `${fmt(p.a)} × ${fmt(p.b)}`), ...(plan.peasant ? ["Odd! Switch"] : []), plan.peasant ? "Add it up" : "Done"];

  return (
    <div className={cn("flex min-h-screen flex-col transition", isSwitch && "opacity-40")}>
      <Header right={`Step ${idx + 1} of ${stages.length}`} />
      <main className="grid flex-1 gap-8 px-5 py-6 sm:px-14 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-16">
        <section className="flex min-w-0 flex-col items-center gap-10">
          <div className="flex flex-wrap items-center justify-center gap-x-5 font-hand text-5xl font-bold sm:text-7xl" aria-live="polite">
            {prev && (
              <>
                <span className="text-chalk/40 line-through decoration-2">{fmt(prev.a)} × {fmt(prev.b)}</span>
                <svg width="64" height="20" viewBox="0 0 64 20" className="stroke-chalk" fill="none" strokeWidth="2.5" strokeLinecap="round"><path d="M2 11 C 20 9, 40 12, 60 10 M50 3 L61 10 L50 17" /></svg>
              </>
            )}
            <span className="flex items-center gap-4">
              <Morph value={fmt(cur.a)} className="text-dusty" />
              <span className="text-chalk">×</span>
              <Morph value={fmt(cur.b)} className="text-pink-chalk" />
            </span>
          </div>
          <div className="flex w-full flex-1 items-center justify-center pl-12 pt-8">
            <TileStage key={simpleIdx} prev={prev} cur={cur} dur={dur} />
          </div>
        </section>
        <aside className="min-w-0">
          <h2 className="border-b-2 border-chalk-dim pb-3 font-hand text-3xl text-chalk">The steps</h2>
          <ol className="mt-4 space-y-2">
            {stepItems.map((s, i) => (
              <li key={i} className={cn("flex items-center justify-between rounded-[14px] border-2 px-5 py-2 font-hand text-2xl sm:text-3xl transition",
                i === idx ? "border-pink-chalk bg-slate-2 text-chalk" : "border-transparent", i < idx ? "text-chalk-dim" : i > idx ? "text-chalk/30" : "")}
                aria-current={i === idx ? "step" : undefined}>
                <span className="truncate">{s}</span>
                {i < idx && <Check className="size-5 shrink-0" />}
                {i === idx && <span className="size-2.5 shrink-0 rounded-full bg-pink-chalk" />}
              </li>
            ))}
          </ol>
          <div className="mt-6 flex items-baseline justify-between border-t-2 border-dashed border-chalk/25 pt-5">
            <span className="text-lg text-chalk-dim">Answer</span>
            <Morph value={fmt(cur.a * cur.b)} className="font-hand text-4xl font-bold text-dusty" />
          </div>
        </aside>
      </main>
      <Ledge>
        <div className="flex items-center gap-3 sm:gap-5">
          <button aria-label="Step back" className={roundBtn} disabled={idx === 0} onClick={() => go(-1)}><ChevronLeft /></button>
          <button aria-label={playing ? "Pause" : "Play"} onClick={onToggle} className="grid size-16 place-items-center rounded-full bg-dusty text-slate-board">
            {playing ? <Pause className="size-6 fill-current" /> : <Play className="ml-0.5 size-6 fill-current" />}
          </button>
          <button aria-label="Step forward" className={roundBtn} onClick={() => go(1)}><ChevronRight /></button>
          <div className="ml-2 hidden md:block"><SpeedToggle speed={speed} setSpeed={setSpeed} /></div>
        </div>
        <WhyLink onClick={onWhy} />
      </Ledge>
    </div>
  );
}

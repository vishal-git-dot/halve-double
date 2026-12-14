export type Pair = { a: number; b: number };
export type PeasantRow = Pair & { keep: boolean };
export type Plan = {
  x: number;
  y: number;
  /** Simple halve-and-double steps; first entry is the original problem. */
  simple: Pair[];
  /** Russian peasant rows, present when the halved number turned odd (and > 1). */
  peasant: PeasantRow[] | null;
  answer: number;
};

export const MAX_INPUT = 99999;

/** Always halves the left number; switches to the peasant method when it turns odd. */
export function buildPlan(x: number, y: number): Plan {
  const simple: Pair[] = [{ a: x, b: y }];
  if (x === 0 || y === 0) return { x, y, simple, peasant: null, answer: 0 };
  let a = x;
  let b = y;
  while (a > 1 && a % 2 === 0) {
    a /= 2;
    b *= 2;
    simple.push({ a, b });
  }
  let peasant: PeasantRow[] | null = null;
  if (a > 1) {
    peasant = [];
    let p = a;
    let q = b;
    while (p >= 1) {
      peasant.push({ a: p, b: q, keep: p % 2 === 1 });
      p = Math.floor(p / 2);
      q *= 2;
    }
  }
  return { x, y, simple, peasant, answer: x * y };
}

/** Powers of two (high to low) up to n, flagged when they are part of n. */
export function binaryParts(n: number): { value: number; on: boolean }[] {
  const out: { value: number; on: boolean }[] = [];
  let p = 1;
  while (p * 2 <= n) p *= 2;
  for (; p >= 1; p = Math.floor(p / 2)) {
    out.push({ value: p, on: (n & p) !== 0 });
    if (p === 1) break;
  }
  return out;
}

export const fmt = (n: number) => n.toLocaleString("en-US");

import { describe, expect, it } from "vitest";
import { binaryParts, buildPlan } from "@/lib/halving";

describe("buildPlan", () => {
  it("halves and doubles while even: 48 × 25 → 24 × 50 → 12 × 100 then switches at 3", () => {
    const p = buildPlan(48, 25);
    expect(p.simple.slice(0, 3)).toEqual([{ a: 48, b: 25 }, { a: 24, b: 50 }, { a: 12, b: 100 }]);
    expect(p.peasant?.[0]).toEqual({ a: 3, b: 400, keep: true });
    expect(p.answer).toBe(1200);
  });
  it("13 × 24 goes straight to peasant: 24 + 96 + 192 = 312", () => {
    const p = buildPlan(13, 24);
    expect(p.simple).toHaveLength(1);
    const kept = p.peasant!.filter((r) => r.keep).map((r) => r.b);
    expect(kept).toEqual([24, 96, 192]);
    expect(kept.reduce((s, v) => s + v, 0)).toBe(312);
  });
  it("16 × 25 finishes with simple only", () => {
    const p = buildPlan(16, 25);
    expect(p.peasant).toBeNull();
    expect(p.simple.at(-1)).toEqual({ a: 1, b: 400 });
  });
  it("zero gives zero", () => expect(buildPlan(0, 7).answer).toBe(0));
  it("binary of 13 is 8 + 4 + 1", () =>
    expect(binaryParts(13)).toEqual([
      { value: 8, on: true }, { value: 4, on: true }, { value: 2, on: false }, { value: 1, on: true },
    ]));
});

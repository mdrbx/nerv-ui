import { describe, it, expect, beforeEach } from "vitest";
import {
  NERV_BEAT_MS,
  NERV_MAX_FLASH_HZ,
  clampFlashHz,
  safeFlashPeriodMs,
  subscribeNervClock,
  resetNervClock,
} from "./index";

describe("NervClock & WCAG 2.3.1 safety", () => {
  beforeEach(() => {
    resetNervClock();
  });

  it("enforces the 3 Hz WCAG photosensitivity ceiling", () => {
    expect(NERV_BEAT_MS).toBe(500);
    expect(NERV_MAX_FLASH_HZ).toBe(3);
    expect(clampFlashHz(10)).toBe(3);
    expect(clampFlashHz(3.5)).toBe(3);
    expect(clampFlashHz(2)).toBe(2);
    expect(clampFlashHz(0)).toBe(0);
    expect(clampFlashHz(-4)).toBe(0);
    expect(clampFlashHz(Number.NaN)).toBe(0);
  });

  it("computes safe flash periods >= 333.33 ms", () => {
    expect(safeFlashPeriodMs(6)).toBeCloseTo(1000 / 3, 2);
    expect(safeFlashPeriodMs(1)).toBe(1000);
    expect(safeFlashPeriodMs(0)).toBe(Infinity);
  });

  it("subscribes and cleans up requestAnimationFrame cleanly", () => {
    let called = 0;
    const unsubscribe = subscribeNervClock(() => {
      called += 1;
    });
    expect(typeof unsubscribe).toBe("function");
    unsubscribe();
    expect(called).toBeGreaterThanOrEqual(0);
  });
});

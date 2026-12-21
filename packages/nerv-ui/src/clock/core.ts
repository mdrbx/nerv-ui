/** Fundamental visual rhythm shared across all NERV-UI components (500 ms = 2 Hz). */
export const NERV_BEAT_MS = 500;

/** Hard WCAG 2.3.1 photosensitivity ceiling: never flash faster than 3 Hz. */
export const NERV_MAX_FLASH_HZ = 3;

/** Clamp any flash/strobe frequency in Hz to the WCAG 2.3.1 safe envelope [0, 3]. */
export function clampFlashHz(hz: number): number {
  if (!Number.isFinite(hz) || hz <= 0) return 0;
  return Math.min(hz, NERV_MAX_FLASH_HZ);
}

/** Convert a requested flash frequency in Hz into a safe period in milliseconds. */
export function safeFlashPeriodMs(hz: number): number {
  const clamped = clampFlashHz(hz);
  if (clamped === 0) return Infinity;
  return 1000 / clamped;
}

export interface NervClockFrame {
  /** Monotonic elapsed time in milliseconds since clock epoch. */
  nowMs: number;
  /** Delta since previous frame in milliseconds (clamped to 100 ms max). */
  deltaMs: number;
  /** Integer beat index (increments every NERV_BEAT_MS = 500 ms). */
  beatIndex: number;
  /** Normalized progress within the current beat [0, 1). */
  beatPhase: number;
  /** True on even beats, false on odd beats (1 Hz square wave). */
  beatHigh: boolean;
}

export type NervClockListener = (frame: NervClockFrame) => void;

const listeners = new Set<NervClockListener>();
let rafId: number | null = null;
let epochMs = 0;
let lastMs = 0;

function computeFrame(timestamp: number): NervClockFrame {
  if (epochMs === 0) {
    epochMs = timestamp;
    lastMs = timestamp;
  }
  const deltaMs = Math.min(100, Math.max(0, timestamp - lastMs));
  lastMs = timestamp;
  const nowMs = timestamp - epochMs;
  const beatExact = nowMs / NERV_BEAT_MS;
  const beatIndex = Math.floor(beatExact);
  const beatPhase = beatExact - beatIndex;
  return {
    nowMs,
    deltaMs,
    beatIndex,
    beatPhase,
    beatHigh: beatIndex % 2 === 0,
  };
}

function tick(timestamp: number): void {
  if (listeners.size === 0) {
    rafId = null;
    return;
  }
  const frame = computeFrame(timestamp);
  for (const listener of listeners) {
    listener(frame);
  }
  rafId = requestAnimationFrame(tick);
}

/**
 * Subscribe a high-frequency Canvas/telemetry consumer to the shared NERV clock.
 * Runs only while at least one subscriber is active.
 */
export function subscribeNervClock(listener: NervClockListener): () => void {
  listeners.add(listener);
  if (rafId === null && typeof requestAnimationFrame !== "undefined") {
    rafId = requestAnimationFrame(tick);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && rafId !== null && typeof cancelAnimationFrame !== "undefined") {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };
}

/** Reset internal clock epoch (primarily for deterministic testing). */
export function resetNervClock(): void {
  if (rafId !== null && typeof cancelAnimationFrame !== "undefined") {
    cancelAnimationFrame(rafId);
  }
  rafId = null;
  epochMs = 0;
  lastMs = 0;
  listeners.clear();
}

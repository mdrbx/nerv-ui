import { useEffect, useState } from "react";
import { subscribeNervClock } from "./core";

export {
  NERV_BEAT_MS,
  NERV_MAX_FLASH_HZ,
  clampFlashHz,
  safeFlashPeriodMs,
  subscribeNervClock,
  resetNervClock,
} from "./core";
export type { NervClockFrame, NervClockListener } from "./core";

/** Detect user's prefers-reduced-motion media query safely on client and SSR. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);

    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

/**
 * Subscribe a React component to the discrete 500 ms NERV beat (re-renders at 2 Hz,
 * NOT 60 fps). Automatically pauses when prefers-reduced-motion is enabled.
 */
export function useNervBeat(enabled = true): {
  beatIndex: number;
  beatHigh: boolean;
} {
  const reduced = usePrefersReducedMotion();
  const [state, setState] = useState({ beatIndex: 0, beatHigh: true });

  useEffect(() => {
    if (!enabled || reduced) {
      return;
    }
    let lastBeat = -1;
    return subscribeNervClock((frame) => {
      if (frame.beatIndex !== lastBeat) {
        lastBeat = frame.beatIndex;
        setState({ beatIndex: frame.beatIndex, beatHigh: frame.beatHigh });
      }
    });
  }, [enabled, reduced]);

  return state;
}

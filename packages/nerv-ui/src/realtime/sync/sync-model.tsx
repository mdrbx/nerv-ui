import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { subscribeNervClock, usePrefersReducedMotion } from "../../clock";

export type SyncScenario = "locked" | "drift" | "perturbation" | "berserk" | "paused";
export type SyncOverallStatus = "in-phase" | "drifting" | "out-of-phase";

export interface SyncChannelState {
  id: string;
  label: string;
  /** Instantaneous signed phase offset relative to reference in degrees [-180, 180]. */
  offsetDeg: number;
  /** Instantaneous angular drift velocity in degrees/second. */
  driftRateDegPerSec: number;
  /** Trailing history of offsetDeg samples for OffsetStrips. */
  history: number[];
  /** True when |offsetDeg| exceeds the model's limitDeg. */
  outOfPhase: boolean;
}

export interface SyncSnapshot {
  timeSec: number;
  refHz: number;
  limitDeg: number;
  scenario: SyncScenario;
  channels: SyncChannelState[];
  /** Mean cos(Δφ) mapped to [0, 100]% synchronization ratio. */
  syncRatioPct: number;
  worstChannelId: string;
  worstOffsetDeg: number;
  worstOffsetMs: number;
  maxDriftRate: number;
  outOfPhaseCount: number;
  status: SyncOverallStatus;
}

export interface SyncModelOptions {
  channelCount?: number;
  channelLabels?: string[];
  refHz?: number;
  limitDeg?: number;
  scenario?: SyncScenario;
  historyLength?: number;
}

interface InternalChannel {
  id: string;
  label: string;
  offsetDeg: number;
  velocity: number;
  targetOffset: number;
  noisePhase: number;
  noiseSpeed: number;
  history: number[];
}

export interface SyncEngine {
  getSnapshot: () => SyncSnapshot;
  step: (dtSec: number) => SyncSnapshot;
  setScenario: (scenario: SyncScenario) => void;
  injectPerturbation: (channelIndex?: number) => void;
  realignAll: () => void;
  subscribe: (listener: (snapshot: SyncSnapshot) => void) => () => void;
}

function clampDeg(deg: number): number {
  let d = deg;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return d;
}

/**
 * Pure deterministic phase-synchronization physics engine shared across
 * PhasePlot, Scope, OffsetStrips, StatTile, StatusPlate, and SyncBlock.
 */
export function createSyncEngine(options: SyncModelOptions = {}): SyncEngine {
  const count = Math.max(1, options.channelCount ?? 6);
  const refHz = Math.max(0.1, options.refHz ?? 1.0);
  const limitDeg = Math.max(5, options.limitDeg ?? 30);
  const historyLength = Math.max(16, options.historyLength ?? 48);
  let scenario: SyncScenario = options.scenario ?? "drift";
  let timeSec = 0;

  const channels: InternalChannel[] = Array.from({ length: count }, (_, i) => ({
    id: `ch-${String(i + 1).padStart(2, "0")}`,
    label: options.channelLabels?.[i] ?? `LINK ${String(i + 1).padStart(2, "0")}`,
    offsetDeg: scenario === "locked" ? 0 : Math.sin(i * 1.7) * 6,
    velocity: 0,
    targetOffset: 0,
    noisePhase: i * 2.13 + 0.5,
    noiseSpeed: 0.55 + i * 0.17,
    history: new Array<number>(historyLength).fill(0),
  }));

  const listeners = new Set<(snapshot: SyncSnapshot) => void>();

  function buildSnapshot(): SyncSnapshot {
    let cosSum = 0;
    let worstOffsetDeg = 0;
    let worstChannelId = channels[0]?.id ?? "ch-01";
    let maxDriftRate = 0;
    let outOfPhaseCount = 0;

    const publicChannels: SyncChannelState[] = channels.map((ch) => {
      const rad = (ch.offsetDeg * Math.PI) / 180;
      cosSum += Math.max(0, Math.cos(rad));
      const absOff = Math.abs(ch.offsetDeg);
      const out = absOff > limitDeg;
      if (out) outOfPhaseCount += 1;
      if (absOff >= Math.abs(worstOffsetDeg)) {
        worstOffsetDeg = ch.offsetDeg;
        worstChannelId = ch.id;
      }
      if (Math.abs(ch.velocity) > Math.abs(maxDriftRate)) {
        maxDriftRate = ch.velocity;
      }
      return {
        id: ch.id,
        label: ch.label,
        offsetDeg: ch.offsetDeg,
        driftRateDegPerSec: ch.velocity,
        history: ch.history.slice(),
        outOfPhase: out,
      };
    });

    const syncRatioPct = (cosSum / channels.length) * 100;
    const worstOffsetMs = (worstOffsetDeg / 360) * (1000 / refHz);
    const status: SyncOverallStatus =
      outOfPhaseCount > 0
        ? "out-of-phase"
        : Math.abs(worstOffsetDeg) > limitDeg * 0.55
          ? "drifting"
          : "in-phase";

    return {
      timeSec,
      refHz,
      limitDeg,
      scenario,
      channels: publicChannels,
      syncRatioPct,
      worstChannelId,
      worstOffsetDeg,
      worstOffsetMs,
      maxDriftRate,
      outOfPhaseCount,
      status,
    };
  }

  let latestSnapshot = buildSnapshot();

  function emit(): SyncSnapshot {
    latestSnapshot = buildSnapshot();
    for (const fn of listeners) fn(latestSnapshot);
    return latestSnapshot;
  }

  let historyAccum = 0;

  return {
    getSnapshot: () => latestSnapshot,

    step(dtSec: number) {
      if (scenario === "paused" || dtSec <= 0) return latestSnapshot;
      const dt = Math.min(0.1, dtSec);
      timeSec += dt;
      historyAccum += dt;
      const recordSample = historyAccum >= 0.12;
      if (recordSample) historyAccum = 0;

      for (let i = 0; i < channels.length; i += 1) {
        const ch = channels[i]!;
        let drive = 0;
        let stiffness = 4.2;
        let damping = 2.8;

        if (scenario === "locked") {
          drive = Math.sin(timeSec * ch.noiseSpeed + ch.noisePhase) * 1.4;
          stiffness = 9.0;
          damping = 4.5;
        } else if (scenario === "drift") {
          drive =
            Math.sin(timeSec * ch.noiseSpeed + ch.noisePhase) * 14 +
            Math.cos(timeSec * 0.35 + i) * 7;
          stiffness = 2.4;
          damping = 2.1;
        } else if (scenario === "perturbation") {
          const troubled = i === 1 || i === Math.min(4, channels.length - 1);
          drive = troubled
            ? Math.sin(timeSec * 1.3 + ch.noisePhase) * (limitDeg * 1.45) +
              (i % 2 === 0 ? 18 : -22)
            : Math.sin(timeSec * ch.noiseSpeed + ch.noisePhase) * 11;
          stiffness = troubled ? 1.4 : 3.2;
          damping = troubled ? 1.5 : 2.4;
        } else if (scenario === "berserk") {
          drive =
            Math.sin(timeSec * (1.8 + i * 0.45) + ch.noisePhase) * 72 +
            Math.cos(timeSec * 2.9 - i) * 34;
          stiffness = 0.9;
          damping = 1.1;
        }

        const accel = (drive + ch.targetOffset - ch.offsetDeg) * stiffness - ch.velocity * damping;
        ch.velocity += accel * dt;
        ch.offsetDeg = clampDeg(ch.offsetDeg + ch.velocity * dt);
        ch.targetOffset *= Math.max(0, 1 - dt * 0.7);

        if (recordSample) {
          ch.history.push(ch.offsetDeg);
          if (ch.history.length > historyLength) ch.history.shift();
        }
      }

      return emit();
    },

    setScenario(next: SyncScenario) {
      scenario = next;
      emit();
    },

    injectPerturbation(channelIndex?: number) {
      const idx =
        channelIndex !== undefined
          ? Math.max(0, Math.min(channels.length - 1, channelIndex))
          : Math.floor((timeSec * 13 + 1) % channels.length);
      const ch = channels[idx];
      if (ch) {
        const sign = idx % 2 === 0 ? 1 : -1;
        ch.velocity += sign * 115;
        ch.targetOffset = sign * (limitDeg * 1.55);
      }
      emit();
    },

    realignAll() {
      for (const ch of channels) {
        ch.targetOffset = 0;
        ch.velocity *= 0.15;
        ch.offsetDeg *= 0.2;
      }
      scenario = "locked";
      emit();
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export interface SyncContextValue {
  engine: SyncEngine;
  snapshot: SyncSnapshot;
  setScenario: (scenario: SyncScenario) => void;
  injectPerturbation: (channelIndex?: number) => void;
  realignAll: () => void;
}

const SyncContext = createContext<SyncContextValue | null>(null);

export interface SyncProviderProps extends SyncModelOptions {
  children: ReactNode;
}

export function SyncProvider({
  channelCount = 6,
  channelLabels,
  refHz = 1.0,
  limitDeg = 30,
  scenario = "drift",
  historyLength = 48,
  children,
}: SyncProviderProps) {
  const reduced = usePrefersReducedMotion();
  const engineRef = useRef<SyncEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = createSyncEngine({
      channelCount,
      channelLabels,
      refHz,
      limitDeg,
      scenario,
      historyLength,
    });
  }
  const engine = engineRef.current;

  const [snapshot, setSnapshot] = useState<SyncSnapshot>(() => engine.getSnapshot());

  useEffect(() => {
    engine.setScenario(scenario);
  }, [engine, scenario]);

  useEffect(() => {
    if (reduced) return;
    let lastEmitMs = 0;
    return subscribeNervClock((frame) => {
      const snap = engine.step(frame.deltaMs / 1000);
      // Throttle React tree updates to ~20 Hz while Canvas consumers read engine directly at 60 fps
      if (frame.nowMs - lastEmitMs >= 50) {
        lastEmitMs = frame.nowMs;
        setSnapshot(snap);
      }
    });
  }, [engine, reduced]);

  const setScenario = useCallback(
    (next: SyncScenario) => {
      engine.setScenario(next);
      setSnapshot(engine.getSnapshot());
    },
    [engine]
  );

  const injectPerturbation = useCallback(
    (channelIndex?: number) => {
      engine.injectPerturbation(channelIndex);
      setSnapshot(engine.getSnapshot());
    },
    [engine]
  );

  const realignAll = useCallback(() => {
    engine.realignAll();
    setSnapshot(engine.getSnapshot());
  }, [engine]);

  const value = useMemo(
    () => ({
      engine,
      snapshot,
      setScenario,
      injectPerturbation,
      realignAll,
    }),
    [engine, snapshot, setScenario, injectPerturbation, realignAll]
  );

  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
}

export function useSyncModel(): SyncContextValue {
  const ctx = useContext(SyncContext);
  if (!ctx) {
    throw new Error("useSyncModel() must be used inside <SyncProvider>.");
  }
  return ctx;
}

export function useOptionalSyncModel(): SyncContextValue | null {
  return useContext(SyncContext);
}

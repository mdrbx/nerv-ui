import {
  forwardRef,
  useState,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useNervSfx, type NervTone } from "../theme";
import { cx } from "../utils/cx";

export type ReticleLockState = "scanning" | "locking" | "locked";
export type ReticleMode = "tracking" | "shoot";

export interface ReticleReadout {
  label: string;
  value: string;
}

export interface TargetingReticleProps extends HTMLAttributes<HTMLDivElement> {
  label?: string;
  targetLabel?: string;
  /** Visual reticle grammar: standard optical tracking or Operation Yashima SHOOT MODE. */
  mode?: ReticleMode;
  height?: number;
  interactive?: boolean;
  /** Controlled normalized coordinates [0..1]. */
  targetX?: number;
  targetY?: number;
  state?: ReticleLockState;
  /** Optional extra telemetry key-value readouts along the right/bottom rail. */
  readouts?: ReticleReadout[];
  onLockChange?: (locked: boolean, coords: { x: number; y: number }) => void;
}

/**
 * Interactive optical targeting reticle computing real-time azimuth, elevation,
 * range, and lock-on state with mathematically circular rotating vernier rings
 * and an optional Operation Yashima Positron Rifle SHOOT MODE.
 */
export const TargetingReticle = forwardRef<HTMLDivElement, TargetingReticleProps>(
  function TargetingReticle(
    {
      label = "OPTICAL TARGETING // PATTERN BLUE",
      targetLabel = "TARGET: CENTER",
      mode = "tracking",
      height = 240,
      interactive = true,
      targetX,
      targetY,
      state: controlledState,
      readouts,
      onLockChange,
      className,
      style,
      ...rest
    },
    ref
  ) {
    const { play } = useNervSfx();
    const [pos, setPos] = useState({ x: 0.54, y: 0.46 });
    const [locked, setLocked] = useState(false);

    const x = targetX ?? pos.x;
    const y = targetY ?? pos.y;
    const state: ReticleLockState = controlledState ?? (locked ? "locked" : "scanning");
    const isShoot = mode === "shoot";
    const tone: NervTone =
      state === "locked" ? "alert" : isShoot ? "accent" : state === "locking" ? "warning" : "nominal";

    const azimuth = ((x - 0.5) * 180).toFixed(1);
    const elevation = ((0.5 - y) * 90).toFixed(1);
    const rangeM = Math.round(140 + Math.hypot(x - 0.5, y - 0.5) * 620);
    const deflectionMrad = ((x - 0.5) * 2.4).toFixed(2);

    const handleMove = (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!interactive || locked) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = Math.max(0.06, Math.min(0.94, (e.clientX - rect.left) / Math.max(1, rect.width)));
      const ny = Math.max(0.08, Math.min(0.92, (e.clientY - rect.top) / Math.max(1, rect.height)));
      setPos({ x: nx, y: ny });
    };

    const toggleLock = () => {
      if (!interactive) return;
      const next = !locked;
      setLocked(next);
      play(next ? "lockOn" : "cut");
      onLockChange?.(next, { x, y });
    };

    return (
      <div
        ref={ref}
        role="button"
        tabIndex={interactive ? 0 : undefined}
        aria-pressed={interactive ? locked : undefined}
        aria-label={`${label}: ${state}, azimuth ${azimuth} degrees, range ${rangeM} meters`}
        data-tone={tone}
        data-mode={mode}
        data-locked={state === "locked" ? "true" : "false"}
        className={cx("nerv-reticle-stage", className)}
        style={{ height, ...style }}
        onPointerMove={handleMove}
        onClick={toggleLock}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggleLock();
          }
        }}
        {...rest}
      >
        {/* Technical background grid (aspect-independent CSS, never distorts) */}
        <div className="nerv-reticle-grid" aria-hidden="true" />

        {/* Full-span dynamic tracking crosshair lines (CSS % positioning = zero distortion) */}
        <div
          className="nerv-reticle-axis-x"
          style={{ top: `${(y * 100).toFixed(2)}%` }}
          aria-hidden="true"
        />
        <div
          className="nerv-reticle-axis-y"
          style={{ left: `${(x * 100).toFixed(2)}%` }}
          aria-hidden="true"
        />

        {/* Operation Yashima SHOOT MODE: converging firing corridor rails */}
        {isShoot && (
          <svg
            viewBox="0 0 400 240"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            className="nerv-reticle-corridor"
            aria-hidden="true"
          >
            <line x1="0" y1="240" x2={x * 400} y2={y * 240} stroke="var(--_tone)" strokeOpacity="0.28" strokeWidth="1" />
            <line x1="400" y1="240" x2={x * 400} y2={y * 240} stroke="var(--_tone)" strokeOpacity="0.28" strokeWidth="1" />
            <line x1="0" y1="0" x2={x * 400} y2={y * 240} stroke="var(--_tone)" strokeOpacity="0.18" strokeWidth="0.8" strokeDasharray="4 4" />
            <line x1="400" y1="0" x2={x * 400} y2={y * 240} stroke="var(--_tone)" strokeOpacity="0.18" strokeWidth="0.8" strokeDasharray="4 4" />
          </svg>
        )}

        {/* Strictly square 1:1 optical reticle assembly anchored at (x%, y%) — circles are NEVER stretched */}
        <div
          className="nerv-reticle-assembly"
          style={{ left: `${(x * 100).toFixed(2)}%`, top: `${(y * 100).toFixed(2)}%` }}
          aria-hidden="true"
        >
          <svg viewBox="-64 -64 128 128" width="128" height="128" preserveAspectRatio="xMidYMid meet">
            {/* Rotating outer vernier compass ring */}
            <g className="nerv-reticle-spin">
              <circle
                r={state === "locked" ? 44 : 52}
                fill="none"
                stroke="var(--_tone)"
                strokeOpacity="0.65"
                strokeWidth="1.2"
                strokeDasharray={state === "locked" ? "14 6" : "8 6"}
              />
              {Array.from({ length: 12 }, (_, idx) => {
                const rad = (idx * 30 * Math.PI) / 180;
                const r1 = state === "locked" ? 44 : 52;
                const r2 = r1 + (idx % 3 === 0 ? 6 : 3.5);
                return (
                  <line
                    key={idx}
                    x1={r1 * Math.cos(rad)}
                    y1={r1 * Math.sin(rad)}
                    x2={r2 * Math.cos(rad)}
                    y2={r2 * Math.sin(rad)}
                    stroke="var(--_tone)"
                    strokeWidth={idx % 3 === 0 ? 1.5 : 0.9}
                  />
                );
              })}
            </g>

            {/* Counter-rotating inner range ring */}
            <g className="nerv-reticle-spin-rev">
              <circle
                r={state === "locked" ? 28 : 34}
                fill="none"
                stroke="var(--_tone)"
                strokeWidth={state === "locked" ? 1.8 : 1.1}
                strokeDasharray={isShoot ? "20 8" : "4 5"}
              />
            </g>

            {/* Center diamond + optical pip */}
            <polygon
              points={isShoot ? "0,-18 18,0 0,18 -18,0" : "0,-14 14,0 0,14 -14,0"}
              fill="none"
              stroke="var(--_tone)"
              strokeWidth="1.4"
            />
            <rect x="-2.5" y="-2.5" width="5" height="5" fill="var(--_tone)" />

            {/* Precision corner lock brackets */}
            <path d="M-24,-14 L-24,-24 L-14,-24" fill="none" stroke="var(--_tone)" strokeWidth="1.8" />
            <path d="M24,-14 L24,-24 L14,-24" fill="none" stroke="var(--_tone)" strokeWidth="1.8" />
            <path d="M-24,14 L-24,24 L-14,24" fill="none" stroke="var(--_tone)" strokeWidth="1.8" />
            <path d="M24,14 L24,24 L14,24" fill="none" stroke="var(--_tone)" strokeWidth="1.8" />
          </svg>
        </div>

        {/* Top HUD Bar */}
        <div className="nerv-reticle-hud-top">
          <span>{isShoot ? "SHOOT MODE // POSITRON OPTICS" : label}</span>
          <span className={cx("nerv-reticle-pill", state === "locked" && "nerv-blink")}>
            {isShoot ? (state === "locked" ? "▲ FIRE READY" : "ALIGNING") : `[${state.toUpperCase()}]`}
          </span>
        </div>

        {/* Optional Custom Readout Stack */}
        {readouts && readouts.length > 0 && (
          <div className="nerv-reticle-readouts" aria-hidden="true">
            {readouts.map((r) => (
              <div key={r.label} className="nerv-reticle-readout-row">
                <span>{r.label}</span>
                <strong>{r.value}</strong>
              </div>
            ))}
          </div>
        )}

        {/* Bottom HUD Bar */}
        <div className="nerv-reticle-hud-bot">
          <span>
            {targetLabel} · AZ {azimuth}° · EL {elevation}° · RNG {rangeM}M
            {isShoot ? ` · MAG Δ ${deflectionMrad} mrad` : ""}
          </span>
          <span>{interactive ? (locked ? "CLICK TO RELEASE" : "CLICK TO LOCK") : ""}</span>
        </div>
      </div>
    );
  }
);

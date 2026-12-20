import { forwardRef, useState, type HTMLAttributes } from "react";
import { useNervSfx } from "../theme";
import { Button } from "../components/Button";
import { SegmentedControl } from "../components/SegmentedControl";
import { cx } from "../utils/cx";

export type LimiterProtocol = "beast" | "code-777";

export interface LimiterReleaseProps extends HTMLAttributes<HTMLDivElement> {
  /** Protocol skin: "beast" (Rebuild 2.22 Invert Mode) or "code-777" (Rebuild 3.33 Eva-02 Gamma). */
  protocol?: LimiterProtocol;
  /** Number of physical limiter rods (default: 6). */
  rodCount?: number;
  /** Controlled count of released rods (0..rodCount). */
  releasedCount?: number;
  defaultReleasedCount?: number;
  onReleaseChange?: (released: number) => void;
}

/**
 * Rebuild 2.22 / 3.33 Limiter Rod Ejection & Overload Sequence
 * ("INVERT MODE: THE BEAST" / "CODE 777"). Articulated inhibition rods unlock
 * and eject sequentially as synchronization overload surges toward 400%.
 */
export const LimiterRelease = forwardRef<HTMLDivElement, LimiterReleaseProps>(
  function LimiterRelease(
    {
      protocol: initialProtocol = "beast",
      rodCount = 6,
      releasedCount: controlledReleased,
      defaultReleasedCount = 2,
      onReleaseChange,
      className,
      ...rest
    },
    ref
  ) {
    const { play } = useNervSfx();
    const [protocol, setProtocol] = useState<LimiterProtocol>(initialProtocol);
    const [internalReleased, setInternalReleased] = useState(defaultReleasedCount);

    const total = Math.max(4, Math.min(8, Math.round(rodCount)));
    const released = Math.max(0, Math.min(total, controlledReleased ?? internalReleased));
    const fullyInverted = released >= total;
    const overloadPct = Math.round(100 + (released / total) * 300);

    const setNext = (next: number) => {
      const clamped = Math.max(0, Math.min(total, next));
      if (controlledReleased === undefined) setInternalReleased(clamped);
      play(clamped >= total ? "breach" : clamped > released ? "alert" : "confirm");
      onReleaseChange?.(clamped);
    };

    return (
      <div
        ref={ref}
        data-protocol={protocol}
        data-inverted={fullyInverted ? "true" : "false"}
        className={cx("nerv-instrument-frame nerv-limiter-frame", className)}
        {...rest}
      >
        {fullyInverted && (
          <div className="nerv-hazard-tape nerv-hazard-animated" style={{ height: 6 }} aria-hidden="true" />
        )}

        <div className="nerv-instrument-head">
          <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
            <span className="nerv-chart-title">
              {protocol === "code-777" ? "SECRET CODE // 777" : "INVERT MODE // THE BEAST"}
            </span>
            <span className="nerv-chart-jp">
              {protocol === "code-777" ? "裏コード777" : "獣化第二形態"}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
            <SegmentedControl
              ariaLabel="Limiter release protocol"
              value={protocol}
              onValueChange={(v) => setProtocol(v as LimiterProtocol)}
              options={[
                { value: "beast", label: "THE BEAST" },
                { value: "code-777", label: "CODE 777" },
              ]}
            />
            <span className="nerv-chart-pill" data-tone={fullyInverted ? "alert" : released > 0 ? "warning" : "nominal"}>
              OUTPUT {overloadPct}%
            </span>
          </div>
        </div>

        <div className="nerv-limiter-stage">
          <div className="nerv-limiter-rods" role="group" aria-label="Inhibition limiter rods">
            {Array.from({ length: total }, (_, idx) => {
              const ejected = idx < released;
              return (
                <button
                  key={idx}
                  type="button"
                  data-ejected={ejected ? "true" : "false"}
                  aria-pressed={ejected}
                  aria-label={`Limiter rod 0${idx + 1} (${ejected ? "ejected" : "engaged"})`}
                  className="nerv-limiter-rod-slot"
                  onClick={() => setNext(ejected ? idx : idx + 1)}
                >
                  <span className="nerv-limiter-rod-id">LIM-0{idx + 1}</span>
                  <div className="nerv-limiter-chamber">
                    <div className="nerv-limiter-rod-bar" data-bloom={ejected ? "box" : undefined}>
                      <span className="nerv-limiter-rod-grip" />
                    </div>
                  </div>
                  <span className="nerv-limiter-rod-state">
                    {ejected ? "▲ EJECT" : "● LOCK"}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="nerv-limiter-banner" data-inverted={fullyInverted ? "true" : "false"} data-bloom={fullyInverted ? "box text" : undefined}>
            <strong>
              {fullyInverted
                ? protocol === "code-777"
                  ? "▲ CODE 777 ENGAGED // ALL LIMITERS SEVERED"
                  : "▲ BEAST FORM 2ND PHASE // LIMITERS EJECTED"
                : `${released} OF ${total} RESTRAINT RODS RELEASED`}
            </strong>
            <span>
              PLUG DEPTH {fullyInverted ? "-176.4M (CRITICAL)" : `-${(22 + released * 21.5).toFixed(1)}M`} · SYNC {overloadPct}%
            </span>
          </div>
        </div>

        <div className="nerv-countdown-controls">
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
            <Button
              size="sm"
              variant="danger"
              disabled={fullyInverted}
              onClick={() => setNext(released + 1)}
            >
              EJECT NEXT ROD
            </Button>
            <Button
              size="sm"
              variant="primary"
              disabled={fullyInverted}
              onClick={() => setNext(total)}
            >
              {protocol === "code-777" ? "EXECUTE CODE 777" : "FULL INVERT MODE"}
            </Button>
          </div>
          <Button size="sm" variant="ghost" disabled={released === 0} onClick={() => setNext(0)}>
            RE-LOCK RESTRAINTS
          </Button>
        </div>
      </div>
    );
  }
);

import { forwardRef, type HTMLAttributes } from "react";
import type { NervTone } from "../theme";
import { cx } from "../utils/cx";

export type MonitorOverlayDensity = "sparse" | "normal" | "dense";

export interface MonitorOverlayProps extends HTMLAttributes<HTMLDivElement> {
  tone?: NervTone;
  variant?: "monitor" | "alert";
  density?: MonitorOverlayDensity;
  /** Render subtle center optical crosshair axes inside the monitor aperture (default: false). */
  showCrosshairs?: boolean;
  label?: string;
  secondaryLabel?: string;
  animated?: boolean;
  opacity?: number;
}

const TICKS_BY_DENSITY: Record<MonitorOverlayDensity, number[]> = {
  sparse: [25, 50, 75],
  normal: [20, 35, 50, 65, 80],
  dense: [15, 25, 35, 45, 50, 55, 65, 75, 85],
};

/**
 * Pure token-driven optical framing overlay with calibration rails, corner brackets,
 * optional density coordinate grid, optical center crosshairs, and full-height scan sweep.
 * Zero hardcoded colors across all 5 themes.
 */
export const MonitorOverlay = forwardRef<HTMLDivElement, MonitorOverlayProps>(
  function MonitorOverlay(
    {
      tone = "accent",
      variant = "monitor",
      density = "normal",
      showCrosshairs = false,
      label,
      secondaryLabel,
      animated = true,
      opacity = 0.72,
      className,
      style,
      ...rest
    },
    ref
  ) {
    const activeTone = variant === "alert" ? "alert" : tone;
    const ticks = TICKS_BY_DENSITY[density];

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-tone={activeTone}
        data-density={density}
        className={cx("nerv-monitor-overlay", className)}
        style={{ opacity, ...style }}
        {...rest}
      >
        {variant === "alert" && (
          <>
            <div className="nerv-hazard-tape nerv-hazard-animated" style={{ position: "absolute", top: 0, left: 0, right: 0, height: 6 }} />
            <div className="nerv-hazard-tape nerv-hazard-animated" style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 6 }} />
          </>
        )}

        {/* Optional subtle internal coordinate grid for normal/dense optical framing */}
        {density !== "sparse" && (
          <div className="nerv-monitor-grid" data-density={density} />
        )}

        {/* Outer technical inset frame */}
        <div
          style={{
            position: "absolute",
            inset: "5.5%",
            border: "1px solid var(--_tone)",
            opacity: 0.36,
          }}
        />

        {/* Optional optical center crosshair axes */}
        {showCrosshairs && (
          <>
            <div
              style={{
                position: "absolute",
                left: "6%",
                right: "6%",
                top: "50%",
                height: 1,
                background: "var(--_tone)",
                opacity: 0.24,
              }}
            />
            <div
              style={{
                position: "absolute",
                top: "6%",
                bottom: "6%",
                left: "50%",
                width: 1,
                background: "var(--_tone)",
                opacity: 0.24,
              }}
            />
          </>
        )}

        {/* Corner optical brackets */}
        {[
          { top: "4.5%", left: "4.5%", borderTop: "2px solid var(--_tone)", borderLeft: "2px solid var(--_tone)" },
          { top: "4.5%", right: "4.5%", borderTop: "2px solid var(--_tone)", borderRight: "2px solid var(--_tone)" },
          { bottom: "4.5%", left: "4.5%", borderBottom: "2px solid var(--_tone)", borderLeft: "2px solid var(--_tone)" },
          { bottom: "4.5%", right: "4.5%", borderBottom: "2px solid var(--_tone)", borderRight: "2px solid var(--_tone)" },
        ].map((corner, i) => (
          <div key={i} style={{ position: "absolute", width: 16, height: 16, ...corner }} />
        ))}

        {/* Side graduation ticks */}
        {ticks.map((pct) => (
          <span
            key={`l-${pct}`}
            style={{
              position: "absolute",
              left: "6%",
              top: `${pct}%`,
              width: pct === 50 ? 14 : 9,
              height: 1,
              background: "var(--_tone)",
              opacity: pct === 50 ? 0.78 : 0.5,
            }}
          />
        ))}
        {ticks.map((pct) => (
          <span
            key={`r-${pct}`}
            style={{
              position: "absolute",
              right: "6%",
              top: `${pct}%`,
              width: pct === 50 ? 14 : 9,
              height: 1,
              background: "var(--_tone)",
              opacity: pct === 50 ? 0.78 : 0.5,
            }}
          />
        ))}

        {label && (
          <span
            className="nerv-type-mono"
            style={{
              position: "absolute",
              top: "8%",
              left: "8%",
              padding: "0.1rem 0.45rem",
              background: "var(--nerv-overlay)",
              border: "1px solid var(--_tone)",
              color: "var(--_tone)",
              fontSize: "0.625rem",
              letterSpacing: "0.08em",
            }}
          >
            {label}
          </span>
        )}

        {secondaryLabel && (
          <span
            className="nerv-type-mono"
            style={{
              position: "absolute",
              bottom: "8%",
              right: "8%",
              padding: "0.1rem 0.45rem",
              background: "var(--nerv-overlay)",
              border: "1px solid var(--_tone)",
              color: "var(--_tone)",
              fontSize: "0.625rem",
              letterSpacing: "0.08em",
            }}
          >
            {secondaryLabel}
          </span>
        )}

        {animated && <div className="nerv-monitor-sweep" />}
      </div>
    );
  }
);

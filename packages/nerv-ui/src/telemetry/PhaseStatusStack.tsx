import { forwardRef, type HTMLAttributes } from "react";
import type { NervTone } from "../theme";
import { cx } from "../utils/cx";

export interface PhaseStatusItem {
  id: string;
  label: string;
  /** Fill percentage (0-100); defaults from status when omitted. */
  value?: number;
  status: "nominal" | "warning" | "alert" | "inactive";
  readout?: string;
}

export interface PhaseStatusStackProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  phases: PhaseStatusItem[];
  showCenterline?: boolean;
}

const STATUS_TONE: Record<PhaseStatusItem["status"], NervTone> = {
  nominal: "nominal",
  warning: "warning",
  alert: "alert",
  inactive: "neutral",
};

const DEFAULT_PCT: Record<PhaseStatusItem["status"], number> = {
  nominal: 92,
  warning: 64,
  alert: 38,
  inactive: 18,
};

export const PhaseStatusStack = forwardRef<HTMLDivElement, PhaseStatusStackProps>(
  function PhaseStatusStack(
    { title, phases, showCenterline = true, className, ...rest },
    ref
  ) {
    return (
      <div ref={ref} className={cx("nerv-phase-stack", className)} {...rest}>
        {title && (
          <div className="nerv-stat-head" style={{ marginBottom: "0.2rem" }}>
            <span className="nerv-chart-title">{title}</span>
            <span className="nerv-chart-sub">{phases.length} PHASES</span>
          </div>
        )}

        {phases.map((phase) => {
          const pct = Math.max(0, Math.min(100, phase.value ?? DEFAULT_PCT[phase.status]));
          const tone = STATUS_TONE[phase.status];
          return (
            <div
              key={phase.id}
              data-tone={tone}
              className="nerv-phase-row"
              role="meter"
              aria-label={phase.label}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
            >
              <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-ink-muted)" }}>
                {phase.label}
              </span>
              <div className="nerv-phase-bar-wrap">
                {showCenterline && <span className="nerv-phase-centerline" aria-hidden="true" />}
                <div className="nerv-phase-bar-fill" style={{ width: `${pct}%` }} />
              </div>
              <span
                className="nerv-type-mono"
                style={{
                  textAlign: "right",
                  fontSize: "var(--nerv-text-2xs)",
                  fontWeight: 700,
                  color: "var(--_tone)",
                }}
              >
                {phase.readout ?? phase.status.toUpperCase()}
              </span>
            </div>
          );
        })}
      </div>
    );
  }
);

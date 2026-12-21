import { forwardRef, type HTMLAttributes } from "react";
import type { NervTone } from "../theme";
import { cx } from "../utils/cx";

export interface GradientZone {
  id: string;
  label: string;
  /** Relative share of the spectrum (sums to 100 or normalized automatically). */
  weight: number;
  tone: NervTone;
}

export interface GradientStatusBarProps extends HTMLAttributes<HTMLDivElement> {
  label?: string;
  /** Pointer position on the 0..100 spectrum. */
  value: number;
  unit?: string;
  zones?: GradientZone[];
}

const DEFAULT_ZONES: GradientZone[] = [
  { id: "nom", label: "NOMINAL", weight: 50, tone: "nominal" },
  { id: "warn", label: "CAUTION", weight: 30, tone: "warning" },
  { id: "crit", label: "DANGER", weight: 20, tone: "alert" },
];

export const GradientStatusBar = forwardRef<HTMLDivElement, GradientStatusBarProps>(
  function GradientStatusBar(
    { label, value, unit = "%", zones = DEFAULT_ZONES, className, ...rest },
    ref
  ) {
    const clamped = Math.max(0, Math.min(100, value));
    const totalWeight = zones.reduce((acc, z) => acc + Math.max(1, z.weight), 0);

    // Find active zone for accessible readout
    let cursor = 0;
    let activeZone = zones[zones.length - 1] ?? DEFAULT_ZONES[0];
    for (const z of zones) {
      const span = (Math.max(1, z.weight) / totalWeight) * 100;
      if (clamped <= cursor + span) {
        activeZone = z;
        break;
      }
      cursor += span;
    }

    return (
      <div
        ref={ref}
        className={cx("nerv-gradient-bar", className)}
        role="meter"
        aria-label={label ?? "Status spectrum"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        aria-valuetext={`${Math.round(clamped)}${unit} (${activeZone?.label ?? ""})`}
        {...rest}
      >
        <div className="nerv-stat-head">
          <span className="nerv-chart-title">{label ?? "SPECTRUM STATUS"}</span>
          <span
            className="nerv-type-mono"
            data-tone={activeZone?.tone ?? "accent"}
            style={{ fontSize: "var(--nerv-text-xs)", fontWeight: 700, color: "var(--_tone)" }}
          >
            {Math.round(clamped)}
            {unit} · {activeZone?.label}
          </span>
        </div>

        <div className="nerv-gradient-track">
          {zones.map((z) => {
            const pct = (Math.max(1, z.weight) / totalWeight) * 100;
            return (
              <div
                key={z.id}
                data-tone={z.tone}
                className="nerv-gradient-zone"
                style={{ width: `${pct}%`, background: "var(--_tone)" }}
                title={z.label}
              />
            );
          })}
          <span
            className="nerv-gradient-pointer"
            style={{ left: `${clamped}%` }}
            aria-hidden="true"
          />
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem" }}>
          {zones.map((z) => (
            <span
              key={z.id}
              className="nerv-type-mono"
              style={{ fontSize: "0.625rem", color: "var(--nerv-ink-muted)" }}
            >
              {z.label}
            </span>
          ))}
        </div>
      </div>
    );
  }
);

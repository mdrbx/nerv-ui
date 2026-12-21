import { forwardRef, type HTMLAttributes } from "react";
import type { NervTone } from "../theme";
import { cx } from "../utils/cx";

export interface GaugeProps extends HTMLAttributes<HTMLDivElement> {
  label?: string;
  value: number;
  min?: number;
  max?: number;
  threshold?: number;
  /** Whether alert triggers when value >= threshold ("above") or value <= threshold ("below"). */
  alertWhen?: "above" | "below";
  unit?: string;
  tone?: NervTone;
  variant?: "needle" | "arc";
  size?: number;
}

const TONE_VAR: Record<NervTone, string> = {
  accent: "var(--nerv-accent)",
  nominal: "var(--nerv-nominal)",
  warning: "var(--nerv-warning)",
  alert: "var(--nerv-alert)",
  info: "var(--nerv-info)",
  harmonic: "var(--nerv-harmonic)",
  neutral: "var(--nerv-ink)",
};

export const Gauge = forwardRef<HTMLDivElement, GaugeProps>(function Gauge(
  {
    label,
    value,
    min = 0,
    max = 100,
    threshold,
    alertWhen = "above",
    unit = "%",
    tone = "accent",
    variant = "needle",
    size = 192,
    className,
    ...rest
  },
  ref
) {
  const range = Math.max(1, max - min);
  const clamped = Math.max(min, Math.min(max, value));
  const pct = (clamped - min) / range;
  const breached =
    threshold !== undefined &&
    (alertWhen === "below" ? clamped <= threshold : clamped >= threshold);
  const activeTone: NervTone = breached ? "alert" : tone;
  const stroke = TONE_VAR[activeTone];

  const cx0 = 72;
  const cy0 = 66;
  const r = 46;
  const startDeg = 148;
  const sweepDeg = 244;
  const endDeg = startDeg + sweepDeg;

  const polar = (deg: number, radius = r) => {
    const rad = (deg * Math.PI) / 180;
    return { x: cx0 + radius * Math.cos(rad), y: cy0 + radius * Math.sin(rad) };
  };

  const arc = (a0: number, a1: number, radius = r) => {
    const s = polar(a0, radius);
    const e = polar(a1, radius);
    const large = a1 - a0 > 180 ? 1 : 0;
    return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${radius} ${radius} 0 ${large} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
  };

  const valDeg = startDeg + pct * sweepDeg;
  const threshDeg =
    threshold !== undefined
      ? startDeg + Math.max(0, Math.min(1, (threshold - min) / range)) * sweepDeg
      : null;

  // Tapered sculpted military pointer polygon
  const tip = polar(valDeg, r - 6);
  const tail = polar(valDeg + 180, 10);
  const leftWing = polar(valDeg - 90, 3.2);
  const rightWing = polar(valDeg + 90, 3.2);
  const needlePoly = `${tip.x.toFixed(2)},${tip.y.toFixed(2)} ${leftWing.x.toFixed(2)},${leftWing.y.toFixed(2)} ${tail.x.toFixed(2)},${tail.y.toFixed(2)} ${rightWing.x.toFixed(2)},${rightWing.y.toFixed(2)}`;

  const midVal = Math.round(min + range / 2);
  const minPos = polar(startDeg + 4, r - 15);
  const midPos = polar(startDeg + sweepDeg / 2, r - 15);
  const maxPos = polar(endDeg - 4, r - 15);

  return (
    <div
      ref={ref}
      role="meter"
      aria-label={label ?? "Gauge"}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={clamped}
      data-tone={activeTone}
      className={cx("nerv-chart", className)}
      style={{ display: "inline-flex", width: size + 24 }}
      {...rest}
    >
      {label && (
        <div className="nerv-chart-head" style={{ padding: "0.3rem 0.6rem" }}>
          <span className="nerv-chart-title" style={{ fontSize: "var(--nerv-text-2xs)" }}>
            {label}
          </span>
          {breached ? (
            <span className="nerv-type-mono nerv-blink" style={{ fontSize: "0.625rem", color: "var(--nerv-alert-text)" }}>
              ▲ {alertWhen === "below" ? "LOW" : "LIMIT"}
            </span>
          ) : (
            <span className="nerv-type-mono" style={{ fontSize: "0.6rem", color: "var(--nerv-ink-muted)" }}>
              {min}–{max}{unit}
            </span>
          )}
        </div>
      )}

      <div style={{ padding: "0.5rem", display: "flex", justifyContent: "center" }}>
        <svg viewBox="0 0 144 118" width={size} height={Math.round(size * 0.82)} aria-hidden="true">
          {/* Instrument recessed dial plate with corner optical brackets */}
          <rect
            x="4"
            y="4"
            width="136"
            height="110"
            fill="var(--nerv-bg)"
            stroke="var(--nerv-border-soft)"
            strokeWidth="1"
          />
          <path
            d="M4 14 L4 4 L14 4 M130 4 L140 4 L140 14 M4 104 L4 114 L14 114 M130 114 L140 114 L140 104"
            fill="none"
            stroke={stroke}
            strokeOpacity="0.6"
            strokeWidth="1.4"
          />

          {/* Outer hairline bezel ring */}
          <path
            d={arc(startDeg, endDeg, r + 6)}
            fill="none"
            stroke="var(--nerv-border)"
            strokeWidth="0.8"
          />

          {/* Track arc */}
          <path
            d={arc(startDeg, endDeg, r)}
            fill="none"
            stroke="var(--nerv-surface-2)"
            strokeWidth={variant === "arc" ? 9.5 : 5.5}
            strokeLinecap="butt"
          />

          {/* Threshold alert zone arc (matches alertWhen direction) */}
          {threshDeg !== null && (
            <path
              d={
                alertWhen === "below"
                  ? arc(startDeg, threshDeg, r)
                  : arc(threshDeg, endDeg, r)
              }
              fill="none"
              stroke="var(--nerv-alert)"
              strokeOpacity="0.38"
              strokeWidth={variant === "arc" ? 9.5 : 5.5}
            />
          )}

          {/* Active value arc */}
          {pct > 0.005 && (
            <path
              d={arc(startDeg, valDeg, r)}
              fill="none"
              stroke={stroke}
              strokeWidth={variant === "arc" ? 9.5 : 4.2}
              strokeLinecap="butt"
            />
          )}

          {/* 25 calibrated radial bezel ticks (5 major + 20 minor) */}
          {Array.from({ length: 25 }, (_, idx) => {
            const deg = startDeg + (idx / 24) * sweepDeg;
            const major = idx % 6 === 0;
            const mid = idx % 3 === 0 && !major;
            const p1 = polar(deg, r - (major ? 8 : mid ? 5.5 : 3.5));
            const p2 = polar(deg, r + (major ? 4.5 : 2));
            return (
              <line
                key={idx}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={major ? "var(--nerv-ink)" : "var(--nerv-ink-subtle)"}
                strokeWidth={major ? 1.3 : 0.7}
              />
            );
          })}

          {/* Threshold triangular caret marker on outer bezel */}
          {threshDeg !== null && (() => {
            const tipP = polar(threshDeg, r + 2);
            const lP = polar(threshDeg - 3.5, r + 8.5);
            const rP = polar(threshDeg + 3.5, r + 8.5);
            return (
              <polygon
                points={`${tipP.x.toFixed(1)},${tipP.y.toFixed(1)} ${lP.x.toFixed(1)},${lP.y.toFixed(1)} ${rP.x.toFixed(1)},${rP.y.toFixed(1)}`}
                fill="var(--nerv-alert)"
              />
            );
          })()}

          {/* Calibrated scale numerals (min / mid / max) */}
          <g fill="var(--nerv-ink-muted)" fontSize="6.8" fontFamily="var(--nerv-font-mono)" textAnchor="middle">
            <text x={minPos.x} y={minPos.y + 3}>{min}</text>
            <text x={midPos.x} y={midPos.y + 2}>{midVal}</text>
            <text x={maxPos.x} y={maxPos.y + 3}>{max}</text>
          </g>

          {/* Subtle center optical crosshair */}
          <line x1={cx0 - 11} y1={cy0} x2={cx0 + 11} y2={cy0} stroke="var(--nerv-border)" strokeWidth="0.7" />
          <line x1={cx0} y1={cy0 - 11} x2={cx0} y2={cy0 + 11} stroke="var(--nerv-border)" strokeWidth="0.7" />

          {/* Tapered pointer needle */}
          {variant === "needle" && (
            <polygon points={needlePoly} fill={stroke} />
          )}

          {/* Pivot boss */}
          <circle cx={cx0} cy={cy0} r="5.2" fill="var(--nerv-surface)" stroke={stroke} strokeWidth="1.4" />
          <circle cx={cx0} cy={cy0} r="2" fill={stroke} />

          {/* Recessed digital telemetry readout */}
          <rect
            x="40"
            y="88"
            width="64"
            height="19"
            fill="var(--nerv-surface)"
            stroke={stroke}
            strokeWidth="1.15"
          />
          <text
            x={cx0}
            y="100.5"
            textAnchor="middle"
            fill={stroke}
            fontSize="11"
            fontWeight="700"
            fontFamily="var(--nerv-font-mono)"
          >
            {Math.round(clamped)}
            {unit}
          </text>
        </svg>
      </div>
    </div>
  );
});

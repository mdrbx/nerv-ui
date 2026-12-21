import { forwardRef } from "react";
import { Meter as BaseMeter } from "@base-ui/react/meter";
import type { NervTone } from "../theme";
import { cx } from "../utils/cx";

export interface MeterProps {
  label?: string;
  value: number;
  min?: number;
  max?: number;
  /** HTML <meter> semantic thresholds: automatically color nominal / warning / alert. */
  low?: number;
  high?: number;
  optimum?: number;
  unit?: string;
  showValue?: boolean;
  segmented?: boolean;
  box?: boolean;
  className?: string;
}

function resolveMeterTone(
  value: number,
  min: number,
  max: number,
  low?: number,
  high?: number,
  optimum?: number
): Extract<NervTone, "nominal" | "warning" | "alert"> {
  const lo = low ?? min + (max - min) * 0.25;
  const hi = high ?? min + (max - min) * 0.75;
  const opt = optimum ?? (lo + hi) / 2;

  const optInLow = opt < lo;
  const optInHigh = opt > hi;

  if (optInHigh) {
    if (value >= hi) return "nominal";
    if (value >= lo) return "warning";
    return "alert";
  }
  if (optInLow) {
    if (value <= lo) return "nominal";
    if (value <= hi) return "warning";
    return "alert";
  }
  if (value >= lo && value <= hi) return "nominal";
  if (value < min + (lo - min) * 0.5 || value > hi + (max - hi) * 0.5) return "alert";
  return "warning";
}

export const Meter = forwardRef<HTMLDivElement, MeterProps>(function Meter(
  {
    label,
    value,
    min = 0,
    max = 100,
    low,
    high,
    optimum,
    unit = "%",
    showValue = true,
    segmented = true,
    box = false,
    className,
  },
  ref
) {
  const clamped = Math.max(min, Math.min(max, value));
  const range = Math.max(1, max - min);
  const tone = resolveMeterTone(clamped, min, max, low, high, optimum);
  const lowPct = low !== undefined ? ((low - min) / range) * 100 : null;
  const highPct = high !== undefined ? ((high - min) / range) * 100 : null;

  return (
    <BaseMeter.Root
      ref={ref}
      value={clamped}
      min={min}
      max={max}
      data-tone={tone}
      data-segmented={segmented ? "true" : "false"}
      data-boxed={box ? "true" : "false"}
      className={cx("nerv-meter", className)}
    >
      {(label || showValue) && (
        <div className="nerv-meter-head">
          {label ? (
            <BaseMeter.Label className="nerv-meter-label">{label}</BaseMeter.Label>
          ) : (
            <span />
          )}
          {showValue && (
            <BaseMeter.Value className="nerv-meter-val">
              {() => `${Math.round(clamped)}${unit}`}
            </BaseMeter.Value>
          )}
        </div>
      )}
      <BaseMeter.Track className="nerv-meter-track">
        <BaseMeter.Indicator className="nerv-meter-indicator" />
        {lowPct !== null && (
          <span className="nerv-meter-marker" style={{ left: `${lowPct}%` }} aria-hidden="true" />
        )}
        {highPct !== null && (
          <span className="nerv-meter-marker" style={{ left: `${highPct}%` }} aria-hidden="true" />
        )}
      </BaseMeter.Track>
    </BaseMeter.Root>
  );
});

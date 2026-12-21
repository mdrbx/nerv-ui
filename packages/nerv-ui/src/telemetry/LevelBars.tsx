import { forwardRef, type HTMLAttributes } from "react";
import type { NervTone } from "../theme";
import { cx } from "../utils/cx";

export interface LevelBarChannel {
  id: string;
  label: string;
  value: number;
  tone?: NervTone;
}

export interface LevelBarsProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  channels: LevelBarChannel[];
  min?: number;
  max?: number;
  /** Optional threshold line across all columns. */
  threshold?: number;
  /** Whether values below or above threshold trigger alert tone (default: "below"). */
  alertWhen?: "below" | "above";
  segments?: number;
  height?: number;
  unit?: string;
}

export const LevelBars = forwardRef<HTMLDivElement, LevelBarsProps>(function LevelBars(
  {
    title,
    channels,
    min = 0,
    max = 100,
    threshold,
    alertWhen = "below",
    segments = 14,
    height = 140,
    unit = "%",
    className,
    ...rest
  },
  ref
) {
  const range = Math.max(1, max - min);
  const thresholdPct =
    threshold !== undefined
      ? Math.max(0, Math.min(100, ((threshold - min) / range) * 100))
      : null;

  return (
    <div ref={ref} className={cx("nerv-level-bars", className)} {...rest}>
      {title && (
        <div className="nerv-stat-head">
          <span className="nerv-chart-title">{title}</span>
          {threshold !== undefined && (
            <span className="nerv-chart-sub">
              LIMIT {alertWhen === "below" ? "≥" : "≤"} {threshold}
              {unit}
            </span>
          )}
        </div>
      )}

      <div
        className="nerv-level-stage"
        style={{
          gridTemplateColumns: `repeat(${Math.max(1, channels.length)}, minmax(0, 1fr))`,
        }}
      >
        {thresholdPct !== null && (
          <div
            className="nerv-level-threshold"
            style={{ bottom: `calc(${thresholdPct}% * ${height / (height + 42)} + 2.2rem)` }}
            aria-hidden="true"
          >
            <span className="nerv-level-threshold-tag">
              {threshold}
              {unit}
            </span>
          </div>
        )}

        {channels.map((ch) => {
          const pct = Math.max(0, Math.min(1, (ch.value - min) / range));
          const litCount = Math.round(pct * segments);
          const breached =
            threshold !== undefined &&
            (alertWhen === "below" ? ch.value < threshold : ch.value > threshold);
          const tone: NervTone = breached ? "alert" : ch.tone ?? "nominal";

          return (
            <div
              key={ch.id}
              className="nerv-level-col"
              data-tone={tone}
              role="meter"
              aria-label={ch.label}
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuenow={ch.value}
            >
              <span className="nerv-level-readout">
                {breached && <span aria-hidden="true">▲ </span>}
                {Math.round(ch.value)}
                {unit}
              </span>
              <div className="nerv-level-cells" style={{ height }}>
                {Array.from({ length: segments }, (_, idx) => (
                  <div
                    key={idx}
                    className="nerv-level-cell"
                    data-lit={idx < litCount ? "true" : "false"}
                  />
                ))}
              </div>
              <span className="nerv-level-name">{ch.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
});

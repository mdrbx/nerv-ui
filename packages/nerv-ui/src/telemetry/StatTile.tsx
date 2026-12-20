import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import type { NervTone } from "../theme";
import { cx } from "../utils/cx";

export interface StatTileProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  jpLabel?: string;
  value: ReactNode;
  unit?: string;
  delta?: string;
  deltaTone?: NervTone;
  caption?: ReactNode;
  tone?: NervTone;
  /** Optional micro sparkline series (rendered as crisp SVG polyline). */
  sparkline?: number[];
}

export const StatTile = forwardRef<HTMLDivElement, StatTileProps>(function StatTile(
  {
    label,
    jpLabel,
    value,
    unit,
    delta,
    deltaTone,
    caption,
    tone = "accent",
    sparkline,
    className,
    ...rest
  },
  ref
) {
  const sparkPath = (() => {
    if (!sparkline || sparkline.length < 2) return null;
    const min = Math.min(...sparkline);
    const max = Math.max(...sparkline);
    const span = max - min || 1;
    return sparkline
      .map((v, i) => {
        const x = (i / (sparkline.length - 1)) * 72;
        const y = 20 - ((v - min) / span) * 16 - 2;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  })();

  return (
    <div
      ref={ref}
      data-tone={tone}
      data-bloom={tone === "alert" ? "box text" : "text"}
      className={cx("nerv-stat-tile", className)}
      {...rest}
    >
      <div className="nerv-stat-head">
        <span className="nerv-stat-key">{label}</span>
        {jpLabel && <span className="nerv-stat-jp">{jpLabel}</span>}
      </div>

      <div className="nerv-stat-value-row">
        <span className="nerv-stat-value">{value}</span>
        {unit && <span className="nerv-stat-unit">{unit}</span>}
      </div>

      {(caption || delta || sparkPath) && (
        <div className="nerv-stat-footer">
          <span className="nerv-stat-caption">{caption}</span>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
            {sparkPath && (
              <svg width="72" height="20" viewBox="0 0 72 20" aria-hidden="true">
                <polyline
                  points={sparkPath}
                  fill="none"
                  stroke="var(--_tone, var(--nerv-accent))"
                  strokeWidth="1.5"
                />
              </svg>
            )}
            {delta && (
              <span className="nerv-stat-delta" data-tone={deltaTone ?? tone}>
                {delta}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
});

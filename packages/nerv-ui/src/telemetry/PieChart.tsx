import { forwardRef, useState, type HTMLAttributes } from "react";
import type { NervTone } from "../theme";
import { cx } from "../utils/cx";

export interface PieSlice {
  id: string;
  label: string;
  value: number;
  tone?: NervTone;
}

export interface PieChartProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  slices: PieSlice[];
  variant?: "donut" | "pie";
  size?: number;
  unit?: string;
}

const SLICE_TONES: NervTone[] = ["accent", "nominal", "info", "harmonic", "warning", "alert"];

const TONE_VAR: Record<NervTone, string> = {
  accent: "var(--nerv-accent)",
  nominal: "var(--nerv-nominal)",
  warning: "var(--nerv-warning)",
  alert: "var(--nerv-alert)",
  info: "var(--nerv-info)",
  harmonic: "var(--nerv-harmonic)",
  neutral: "var(--nerv-ink)",
};

export const PieChart = forwardRef<HTMLDivElement, PieChartProps>(function PieChart(
  { title, slices, variant = "donut", size = 196, unit = "", className, ...rest },
  ref
) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const total = Math.max(1e-6, slices.reduce((sum, s) => sum + Math.max(0, s.value), 0));

  const cx0 = 70;
  const cy0 = 70;
  const outerR = 48;
  const innerR = variant === "donut" ? 29 : 0;

  let cursorAngle = -90;
  const geometry = slices.map((slice, idx) => {
    const share = Math.max(0, slice.value) / total;
    const sweep = share * 360;
    const start = cursorAngle;
    const end = cursorAngle + sweep;
    const mid = start + sweep / 2;
    cursorAngle = end;

    const toXY = (deg: number, r: number) => {
      const rad = (deg * Math.PI) / 180;
      return { x: cx0 + r * Math.cos(rad), y: cy0 + r * Math.sin(rad) };
    };

    const gap = slices.length > 1 ? 1.4 : 0;
    const p1 = toXY(start + gap / 2, outerR);
    const p2 = toXY(end - gap / 2, outerR);
    const large = sweep - gap > 180 ? 1 : 0;

    let d: string;
    if (innerR > 0) {
      const p3 = toXY(end - gap / 2, innerR);
      const p4 = toXY(start + gap / 2, innerR);
      d = `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${outerR} ${outerR} 0 ${large} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)} A ${innerR} ${innerR} 0 ${large} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)} Z`;
    } else {
      d = `M ${cx0} ${cy0} L ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${outerR} ${outerR} 0 ${large} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} Z`;
    }

    const tone = slice.tone ?? SLICE_TONES[idx % SLICE_TONES.length] ?? "accent";
    const calloutStart = toXY(mid, outerR + 1.5);
    const calloutEnd = toXY(mid, outerR + 7.5);
    return { slice, share, d, tone, mid, calloutStart, calloutEnd };
  });

  const focused = activeIdx !== null ? geometry[activeIdx] : null;

  return (
    <div ref={ref} className={cx("nerv-chart", className)} {...rest}>
      {title && (
        <div className="nerv-chart-head">
          <span className="nerv-chart-title">{title}</span>
          <span className="nerv-chart-sub">
            {slices.length} SECTORS · RADIAL ALLOCATION
          </span>
        </div>
      )}

      <div
        className="nerv-chart-body"
        style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "var(--nerv-space-4)" }}
      >
        <svg viewBox="0 0 140 140" width={size} height={size} role="img" aria-label={title ?? "Pie chart"}>
          {/* Outer calibrated compass bezel & 36 azimuth ticks */}
          <circle cx={cx0} cy={cy0} r={outerR + 10} fill="none" stroke="var(--nerv-border)" strokeWidth="0.9" />
          <circle cx={cx0} cy={cy0} r={outerR + 5.5} fill="none" stroke="var(--nerv-border-soft)" strokeWidth="0.6" strokeDasharray="3 3" />
          {Array.from({ length: 36 }, (_, idx) => {
            const deg = idx * 10 - 90;
            const major = idx % 9 === 0;
            const rad = (deg * Math.PI) / 180;
            const r1 = outerR + (major ? 4.5 : 7);
            const r2 = outerR + 10;
            return (
              <line
                key={idx}
                x1={cx0 + r1 * Math.cos(rad)}
                y1={cy0 + r1 * Math.sin(rad)}
                x2={cx0 + r2 * Math.cos(rad)}
                y2={cy0 + r2 * Math.sin(rad)}
                stroke={major ? "var(--nerv-accent)" : "var(--nerv-ink-subtle)"}
                strokeWidth={major ? 1.25 : 0.65}
              />
            );
          })}

          {/* Cardinal degree markings */}
          <g fill="var(--nerv-ink-muted)" fontSize="5.8" fontFamily="var(--nerv-font-mono)" textAnchor="middle">
            <text x={cx0} y="8">000°</text>
            <text x={cx0} y="137">180°</text>
            <text x="5.5" y={cy0 + 2} textAnchor="start">270°</text>
            <text x="134.5" y={cy0 + 2} textAnchor="end">090°</text>
          </g>

          {/* Segmented telemetry arcs */}
          {geometry.map((g, idx) => {
            const isHot = activeIdx === idx;
            return (
              <g key={g.slice.id}>
                <path
                  d={g.d}
                  fill={TONE_VAR[g.tone]}
                  fillOpacity={activeIdx === null || isHot ? 0.9 : 0.28}
                  stroke={isHot ? "var(--nerv-ink-strong)" : "var(--nerv-bg)"}
                  strokeWidth={isHot ? "1.6" : "1.2"}
                  tabIndex={0}
                  role="graphics-symbol"
                  aria-label={`${g.slice.label}: ${g.slice.value}${unit} (${Math.round(g.share * 100)}%)`}
                  style={{ cursor: "pointer", outline: "none", transition: "fill-opacity 120ms ease-out" }}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onMouseLeave={() => setActiveIdx(null)}
                  onFocus={() => setActiveIdx(idx)}
                  onBlur={() => setActiveIdx(null)}
                />
                {isHot && (
                  <line
                    x1={g.calloutStart.x}
                    y1={g.calloutStart.y}
                    x2={g.calloutEnd.x}
                    y2={g.calloutEnd.y}
                    stroke={TONE_VAR[g.tone]}
                    strokeWidth="1.6"
                  />
                )}
              </g>
            );
          })}

          {/* Inner optical crosshair & telemetry core */}
          {variant === "donut" && (
            <g aria-hidden="true">
              <circle cx={cx0} cy={cy0} r={innerR - 3.5} fill="none" stroke="var(--nerv-border-soft)" strokeWidth="0.8" />
              <line x1={cx0 - innerR + 4} y1={cy0} x2={cx0 - innerR + 9} y2={cy0} stroke="var(--nerv-accent)" strokeWidth="0.9" />
              <line x1={cx0 + innerR - 9} y1={cy0} x2={cx0 + innerR - 4} y2={cy0} stroke="var(--nerv-accent)" strokeWidth="0.9" />
              <text
                x={cx0}
                y={cy0 - 1}
                textAnchor="middle"
                fill={focused ? TONE_VAR[focused.tone] : "var(--nerv-ink-strong)"}
                fontSize="12.5"
                fontWeight="700"
                fontFamily="var(--nerv-font-mono)"
              >
                {focused ? `${Math.round(focused.share * 100)}%` : `${Math.round(total)}${unit}`}
              </text>
              <text
                x={cx0}
                y={cy0 + 10}
                textAnchor="middle"
                fill="var(--nerv-ink-muted)"
                fontSize="6"
                letterSpacing="0.08em"
                fontFamily="var(--nerv-font-mono)"
              >
                {focused ? focused.slice.label.slice(0, 10).toUpperCase() : "TOTAL LOAD"}
              </text>
            </g>
          )}
        </svg>

        {/* Structured military sector breakdown list with micro load rails */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", minWidth: "11rem", flex: "1 1 11rem" }}>
          {geometry.map((g, idx) => {
            const pct = Math.round(g.share * 100);
            const isHot = activeIdx === idx;
            return (
              <div
                key={g.slice.id}
                onMouseEnter={() => setActiveIdx(idx)}
                onMouseLeave={() => setActiveIdx(null)}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.18rem",
                  padding: "0.28rem 0.45rem",
                  border: `1px solid ${isHot ? TONE_VAR[g.tone] : "var(--nerv-border-soft)"}`,
                  background: isHot ? "var(--nerv-surface-2)" : "var(--nerv-surface)",
                  fontFamily: "var(--nerv-font-mono)",
                  fontSize: "var(--nerv-text-2xs)",
                  color: isHot ? "var(--nerv-ink-strong)" : "var(--nerv-ink-muted)",
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.6rem" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                    <span className="nerv-legend-swatch" style={{ background: TONE_VAR[g.tone] }} />
                    <span>{String(idx + 1).padStart(2, "0")} // {g.slice.label}</span>
                  </span>
                  <strong style={{ color: isHot ? TONE_VAR[g.tone] : "var(--nerv-ink-strong)" }}>
                    {g.slice.value}{unit} · {pct}%
                  </strong>
                </div>
                <div style={{ height: 3, width: "100%", background: "var(--nerv-bg)" }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: TONE_VAR[g.tone] }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});

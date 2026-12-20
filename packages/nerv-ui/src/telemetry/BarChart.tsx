import { forwardRef, useId, useState, type HTMLAttributes } from "react";
import { useNervTheme, type NervTone } from "../theme";
import { cx } from "../utils/cx";

export interface BarDatum {
  label: string;
  value: number;
  tone?: NervTone;
}

export interface BarMetaTag {
  label: string;
  value: string;
  tone?: NervTone;
}

export interface BarChartProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  jpLabel?: string;
  subtitle?: string;
  data: BarDatum[];
  /** Optional operational telemetry strip tags (e.g. SOURCE: INTERNAL, HEAT: CRITICAL). */
  metaTags?: BarMetaTag[];
  maxValue?: number;
  threshold?: number;
  unit?: string;
  tone?: NervTone;
  orientation?: "vertical" | "horizontal";
  segmented?: boolean;
  height?: number;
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

/**
 * Theme-morphing BarChart ("Core Output"):
 * - Original (1995): Iconic leaning cel-mint broadcast energy plate with sculpted amber
 *   capsule columns, dual-side dense calibrated amber tick-rulers, and vermilion limit caps.
 * - Modern / Mono / Wille / Blueprint: Clean architectural hairline FUI columns with
 *   dotted gridlines, active column highlight band, and inline value callouts.
 */
export const BarChart = forwardRef<HTMLDivElement, BarChartProps>(function BarChart(
  {
    title,
    jpLabel,
    subtitle,
    data,
    metaTags,
    maxValue,
    threshold,
    unit = "",
    tone = "accent",
    orientation = "vertical",
    segmented = true,
    height = 240,
    className,
    ...rest
  },
  ref
) {
  const theme = useNervTheme();
  const uid = useId().replace(/:/g, "");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const isOriginal = theme === "original";
  const max = maxValue ?? Math.max(1, ...data.map((d) => d.value), threshold ?? 0) * 1.08;
  const displayMax = Math.ceil(max / 10) * 10;
  const activeDatum = activeIndex !== null ? data[activeIndex] : null;
  const breachCount =
    threshold !== undefined ? data.filter((d) => d.value >= threshold).length : 0;

  if (orientation === "horizontal") {
    return (
      <div ref={ref} className={cx("nerv-chart", className)} {...rest}>
        {(title || subtitle) && (
          <div className="nerv-chart-head">
            <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
              {title && <span className="nerv-chart-title">{title}</span>}
              {jpLabel && <span className="nerv-chart-jp">{jpLabel}</span>}
            </div>
            {activeDatum && (
              <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-accent)" }}>
                {activeDatum.label}: {activeDatum.value}
                {unit}
              </span>
            )}
          </div>
        )}

        <div className="nerv-chart-body">
          <div
            className="nerv-chart-plate"
            style={{ padding: "var(--nerv-space-3)", display: "flex", flexDirection: "column", gap: "0.45rem" }}
          >
            {data.map((item, idx) => {
              const pct = Math.max(0, Math.min(100, (item.value / displayMax) * 100));
              const breached = threshold !== undefined && item.value >= threshold;
              const barTone = breached ? "alert" : item.tone ?? tone;
              const isFocused = activeIndex === idx;

              return (
                <div
                  key={`${item.label}-${idx}`}
                  tabIndex={0}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onFocus={() => setActiveIndex(idx)}
                  onBlur={() => setActiveIndex(null)}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "5.2rem minmax(0, 1fr) 3.8rem",
                    alignItems: "center",
                    gap: "0.5rem",
                    cursor: "pointer",
                  }}
                >
                  <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-ink-muted)" }}>
                    {item.label}
                  </span>
                  <div
                    style={{
                      position: "relative",
                      height: 14,
                      border: `1px solid ${isFocused ? "var(--nerv-accent)" : "var(--nerv-border-soft)"}`,
                      background: "var(--nerv-surface)",
                    }}
                  >
                    {threshold !== undefined && (
                      <span
                        aria-hidden="true"
                        style={{
                          position: "absolute",
                          left: `${Math.min(100, (threshold / displayMax) * 100)}%`,
                          top: 0,
                          bottom: 0,
                          width: 1,
                          background: "var(--nerv-alert)",
                        }}
                      />
                    )}
                    <div
                      style={{
                        height: "100%",
                        width: `${pct}%`,
                        background: TONE_VAR[barTone],
                        backgroundImage: segmented
                          ? "repeating-linear-gradient(90deg, transparent 0px, transparent 6px, var(--nerv-bg) 6px, var(--nerv-bg) 8px)"
                          : undefined,
                        transition: "width var(--nerv-dur-med) var(--nerv-ease-out)",
                      }}
                    />
                  </div>
                  <span
                    className="nerv-type-mono"
                    style={{
                      textAlign: "right",
                      fontSize: "var(--nerv-text-2xs)",
                      color: TONE_VAR[barTone],
                      fontWeight: 700,
                    }}
                  >
                    {item.value}
                    {unit}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Geometry for SVG viewport
  const vbW = 580;
  const vbH = height;
  const padL = isOriginal ? 50 : 42;
  const padR = isOriginal ? 46 : 18;
  const padT = 24;
  const padB = 30;
  const plotW = vbW - padL - padR;
  const plotH = vbH - padT - padB;
  const stepX = plotW / Math.max(1, data.length);
  const barW = isOriginal
    ? Math.max(12, Math.min(28, stepX * 0.44))
    : Math.max(12, Math.min(36, stepX * 0.56));
  const majorTicks = 4;
  const minorPerMajor = 5;
  const totalMinor = majorTicks * minorPerMajor;

  // Leaning trapezoid offset for iconic 1995 broadcast cel-mint energy plate
  const leanPx = isOriginal ? 14 : 0;
  const plateTopLeft = padL + leanPx;
  const plateTopRight = vbW - padR;
  const plateBotRight = vbW - padR - leanPx;
  const plateBotLeft = padL;

  const yForVal = (v: number) => padT + plotH * (1 - Math.max(0, Math.min(1, v / displayMax)));
  const threshY = threshold !== undefined ? yForVal(threshold) : null;

  return (
    <div ref={ref} className={cx("nerv-chart", className)} data-morph={isOriginal ? "broadcast" : "fui"} {...rest}>
      {(title || subtitle || jpLabel) && (
        <div className="nerv-chart-head">
          <div>
            <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
              {title && <span className="nerv-chart-title">{title}</span>}
              {jpLabel && <span className="nerv-chart-jp">{jpLabel}</span>}
            </div>
            {subtitle && <div className="nerv-chart-sub">{subtitle}</div>}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            {breachCount > 0 && (
              <span className="nerv-chart-pill" data-tone="alert">
                ▲ {breachCount} LIMIT
              </span>
            )}
            <span className="nerv-chart-pill" data-tone={isOriginal ? "nominal" : "accent"}>
              {isOriginal ? "ENERGY PLATE" : `${theme.toUpperCase()} FUI`}
            </span>
          </div>
        </div>
      )}

      {metaTags && metaTags.length > 0 && (
        <div className="nerv-chart-metastrip">
          {metaTags.map((tag, i) => (
            <span key={`${tag.label}-${i}`} className="nerv-chart-metatag" data-tone={tag.tone ?? "neutral"}>
              <span className="nerv-chart-metakey">{tag.label}</span>
              <strong className="nerv-chart-metaval">{tag.value}</strong>
            </span>
          ))}
        </div>
      )}

      <div className="nerv-chart-body">
        {activeDatum && (
          <div className="nerv-chart-tooltip" role="status">
            <span>{activeDatum.label}</span>
            <strong
              style={{
                color:
                  threshold !== undefined && activeDatum.value >= threshold
                    ? "var(--nerv-alert)"
                    : "var(--nerv-accent)",
              }}
            >
              {activeDatum.value}
              {unit}
            </strong>
          </div>
        )}

        <div className="nerv-chart-plate" style={{ padding: "0.4rem" }}>
          <svg
            viewBox={`0 0 ${vbW} ${vbH}`}
            className="nerv-chart-svg"
            style={{ height }}
            role="img"
            aria-label={title ?? "Bar chart"}
          >
            <defs>
              {/* Luminous cel-mint energy plate gradient for Original 1995 broadcast mode */}
              <linearGradient id={`nerv-plate-grad-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--nerv-nominal)" stopOpacity="0.28" />
                <stop offset="55%" stopColor="var(--nerv-nominal)" stopOpacity="0.14" />
                <stop offset="100%" stopColor="var(--nerv-nominal)" stopOpacity="0.06" />
              </linearGradient>

              {/* Horizontal scanlines inside energy plate */}
              <pattern id={`nerv-plate-scan-${uid}`} width="6" height="4" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="6" y2="0" stroke="var(--nerv-nominal)" strokeOpacity="0.14" strokeWidth="1" />
              </pattern>

              {/* Subtle capsule segment cuts */}
              <pattern id={`nerv-bar-seg-${uid}`} width="8" height="7" patternUnits="userSpaceOnUse">
                <rect width="8" height="5.4" fill="white" />
              </pattern>
              <mask id={`nerv-bar-mask-${uid}`}>
                <rect width={vbW} height={vbH} fill={`url(#nerv-bar-seg-${uid})`} />
              </mask>

              {/* Clip path for leaning energy plate */}
              <clipPath id={`nerv-plate-clip-${uid}`}>
                <polygon
                  points={`${plateTopLeft},${padT} ${plateTopRight},${padT} ${plateBotRight},${padT + plotH} ${plateBotLeft},${padT + plotH}`}
                />
              </clipPath>
            </defs>

            {/* ── ORIGINAL 1995 BROADCAST LEANING GREEN ENERGY PLATE ── */}
            {isOriginal ? (
              <g>
                {/* Luminous leaning mint polygon */}
                <polygon
                  points={`${plateTopLeft},${padT} ${plateTopRight},${padT} ${plateBotRight},${padT + plotH} ${plateBotLeft},${padT + plotH}`}
                  fill={`url(#nerv-plate-grad-${uid})`}
                  stroke="var(--nerv-nominal)"
                  strokeOpacity="0.72"
                  strokeWidth="1.4"
                />
                {/* Fine CRT mint scanlines inside the plate */}
                <polygon
                  points={`${plateTopLeft},${padT} ${plateTopRight},${padT} ${plateBotRight},${padT + plotH} ${plateBotLeft},${padT + plotH}`}
                  fill={`url(#nerv-plate-scan-${uid})`}
                />

                {/* Horizontal rules & vertical channel dividers clipped inside the leaning plate */}
                <g clipPath={`url(#nerv-plate-clip-${uid})`}>
                  {Array.from({ length: majorTicks + 1 }, (_, i) => {
                    const y = padT + plotH * (1 - i / majorTicks);
                    return (
                      <line
                        key={`hm-${i}`}
                        x1={padL}
                        y1={y}
                        x2={vbW - padR}
                        y2={y}
                        stroke="var(--nerv-nominal)"
                        strokeOpacity="0.34"
                        strokeWidth="1"
                      />
                    );
                  })}
                  {data.map((_, idx) => {
                    const xCenter = padL + idx * stepX + stepX / 2;
                    return (
                      <line
                        key={`vc-${idx}`}
                        x1={xCenter + leanPx * 0.45}
                        y1={padT}
                        x2={xCenter - leanPx * 0.45}
                        y2={padT + plotH}
                        stroke="var(--nerv-nominal)"
                        strokeOpacity="0.14"
                        strokeDasharray="2 3"
                        strokeWidth="1"
                      />
                    );
                  })}
                </g>

                {/* Dual-side dense calibrated amber tick-rulers (20 subdivisions) */}
                <line x1={padL - 4} y1={padT} x2={padL - 4} y2={padT + plotH} stroke="var(--nerv-accent)" strokeOpacity="0.65" strokeWidth="1" />
                <line x1={vbW - padR + 4} y1={padT} x2={vbW - padR + 4} y2={padT + plotH} stroke="var(--nerv-accent)" strokeOpacity="0.65" strokeWidth="1" />

                {Array.from({ length: totalMinor + 1 }, (_, i) => {
                  const frac = i / totalMinor;
                  const y = padT + plotH * (1 - frac);
                  const isMajor = i % minorPerMajor === 0;
                  const val = Math.round(displayMax * frac);
                  const tickLen = isMajor ? 8 : 4;
                  return (
                    <g key={`tk-${i}`}>
                      {/* Left amber ruler tick */}
                      <line
                        x1={padL - 4 - tickLen}
                        y1={y}
                        x2={padL - 4}
                        y2={y}
                        stroke="var(--nerv-accent)"
                        strokeOpacity={isMajor ? 0.95 : 0.45}
                        strokeWidth={isMajor ? 1.3 : 0.9}
                      />
                      {/* Right amber ruler tick */}
                      <line
                        x1={vbW - padR + 4}
                        y1={y}
                        x2={vbW - padR + 4 + tickLen}
                        y2={y}
                        stroke="var(--nerv-accent)"
                        strokeOpacity={isMajor ? 0.95 : 0.45}
                        strokeWidth={isMajor ? 1.3 : 0.9}
                      />
                      {isMajor && (
                        <>
                          <text
                            x={padL - 15}
                            y={y + 3}
                            textAnchor="end"
                            fill="var(--nerv-accent)"
                            fontSize="9"
                            fontWeight="700"
                            fontFamily="var(--nerv-font-mono)"
                          >
                            {val}
                          </text>
                          <text
                            x={vbW - padR + 15}
                            y={y + 3}
                            textAnchor="start"
                            fill="var(--nerv-accent)"
                            fillOpacity="0.72"
                            fontSize="8"
                            fontFamily="var(--nerv-font-mono)"
                          >
                            {Math.round(frac * 100)}
                          </text>
                        </>
                      )}
                    </g>
                  );
                })}
              </g>
            ) : (
              /* ── MODERN / MONO / WILLE / BLUEPRINT: CRISP ARCHITECTURAL FUI ── */
              <g>
                {Array.from({ length: majorTicks + 1 }, (_, i) => {
                  const frac = i / majorTicks;
                  const y = padT + plotH * (1 - frac);
                  const val = Math.round(displayMax * frac);
                  return (
                    <g key={`fui-y-${i}`}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={vbW - padR}
                        y2={y}
                        stroke={i === 0 ? "var(--nerv-border-strong)" : "var(--nerv-border-soft)"}
                        strokeDasharray={i === 0 ? undefined : "2 4"}
                        strokeWidth={1}
                      />
                      <text
                        x={padL - 8}
                        y={y + 3}
                        textAnchor="end"
                        fill="var(--nerv-ink-muted)"
                        fontSize="9"
                        fontFamily="var(--nerv-font-mono)"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* Threshold limit rail + boxed badge */}
            {threshY !== null && (
              <g>
                <line
                  x1={padL}
                  y1={threshY}
                  x2={vbW - padR}
                  y2={threshY}
                  stroke="var(--nerv-alert)"
                  strokeDasharray="5 3"
                  strokeWidth={1.4}
                />
                <rect
                  x={vbW - padR - 36}
                  y={threshY - 13}
                  width="36"
                  height="12"
                  fill="var(--nerv-alert)"
                />
                <text
                  x={vbW - padR - 18}
                  y={threshY - 4}
                  textAnchor="middle"
                  fill="var(--nerv-alert-ink)"
                  fontSize="7.5"
                  fontWeight="700"
                  fontFamily="var(--nerv-font-mono)"
                >
                  LIM {threshold}
                </text>
              </g>
            )}

            {/* Columns */}
            {data.map((d, idx) => {
              const frac = Math.max(0, Math.min(1, d.value / displayMax));
              const h = Math.max(4, frac * plotH);
              const centerX = padL + idx * stepX + stepX / 2;
              const x = centerX - barW / 2;
              const y = padT + plotH - h;
              const breached = threshold !== undefined && d.value >= threshold;
              const barTone = breached ? "alert" : d.tone ?? tone;
              const isActive = activeIndex === idx;
              const barColor = TONE_VAR[barTone];

              return (
                <g
                  key={`${d.label}-${idx}`}
                  tabIndex={0}
                  role="graphics-symbol"
                  aria-label={`${d.label}: ${d.value}${unit}`}
                  style={{ cursor: "pointer", outline: "none" }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onFocus={() => setActiveIndex(idx)}
                  onBlur={() => setActiveIndex(null)}
                >
                  {/* Full-height invisible hit target + subtle hover focus wash */}
                  <rect
                    x={centerX - stepX * 0.44}
                    y={padT}
                    width={stepX * 0.88}
                    height={plotH}
                    fill={isActive ? "var(--nerv-accent)" : "transparent"}
                    fillOpacity={isActive ? 0.08 : 0}
                  />

                  {isOriginal ? (
                    /* Sculpted 1995 Amber Capsule Column */
                    <g>
                      {/* Outer phosphor glow silhouette */}
                      <rect
                        x={x - 1.5}
                        y={y - 1.5}
                        width={barW + 3}
                        height={h + 3}
                        rx={barW * 0.48}
                        fill={barColor}
                        fillOpacity={breached || isActive ? 0.3 : 0.16}
                      />
                      {/* Primary capsule core */}
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={h}
                        rx={barW * 0.44}
                        fill={barColor}
                        stroke="var(--nerv-bg)"
                        strokeWidth="1"
                        mask={segmented ? `url(#nerv-bar-mask-${uid})` : undefined}
                        data-bloom={breached || isActive ? "box" : undefined}
                      />
                      {/* Inner bright phosphor filament specular highlight */}
                      <rect
                        x={x + barW * 0.24}
                        y={y + 4}
                        width={Math.max(2, barW * 0.18)}
                        height={Math.max(0, h - 8)}
                        rx={1}
                        fill="var(--nerv-ink-strong)"
                        fillOpacity="0.42"
                      />
                    </g>
                  ) : (
                    /* Clean Architectural Sharp Column */
                    <g>
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={h}
                        fill={barColor}
                        fillOpacity={isActive ? 1 : 0.88}
                        mask={segmented ? `url(#nerv-bar-mask-${uid})` : undefined}
                        data-bloom={breached || isActive ? "box" : undefined}
                      />
                      {/* Crisp solid top cap */}
                      <rect x={x} y={y} width={barW} height={2.5} fill={barColor} />
                    </g>
                  )}

                  {/* Breach alarm indicator or active numeric value tag above column */}
                  {(breached || isActive) && (
                    <g>
                      {breached && (
                        <rect
                          x={x - 2}
                          y={Math.max(2, y - 16)}
                          width={barW + 4}
                          height={12}
                          fill="var(--nerv-alert-soft)"
                          stroke="var(--nerv-alert)"
                          strokeWidth="1"
                        />
                      )}
                      <text
                        x={centerX}
                        y={Math.max(11, y - 7)}
                        textAnchor="middle"
                        fill={breached ? "var(--nerv-alert)" : "var(--nerv-ink-strong)"}
                        fontSize="8.5"
                        fontWeight="700"
                        fontFamily="var(--nerv-font-mono)"
                      >
                        {d.value}
                      </text>
                    </g>
                  )}

                  {/* X-axis label */}
                  <text
                    x={centerX}
                    y={vbH - 10}
                    textAnchor="middle"
                    fill={
                      isActive
                        ? "var(--nerv-accent)"
                        : breached
                          ? "var(--nerv-alert-text)"
                          : isOriginal
                            ? "var(--nerv-accent)"
                            : "var(--nerv-ink-muted)"
                    }
                    fillOpacity={isActive || breached ? 1 : 0.82}
                    fontSize="9"
                    fontWeight={isActive || breached ? "700" : "400"}
                    fontFamily="var(--nerv-font-mono)"
                  >
                    {d.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
});

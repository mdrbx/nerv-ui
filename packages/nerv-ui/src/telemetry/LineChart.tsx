import { forwardRef, useState, type HTMLAttributes } from "react";
import { useNervTheme, type NervTone } from "../theme";
import { cx } from "../utils/cx";

export interface LineSeries {
  id: string;
  label: string;
  values: number[];
  tone?: NervTone;
}

export interface LineChartProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  jpLabel?: string;
  subtitle?: string;
  labels: string[];
  series: LineSeries[];
  min?: number;
  max?: number;
  /** Symmetrical ±limit threshold; breaching points render framed red alarm boxes & value tags. */
  threshold?: number;
  unit?: string;
  height?: number;
}

const DEFAULT_SERIES_TONES: NervTone[] = ["accent", "info", "nominal", "harmonic"];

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
 * Theme-morphing multi-series LineChart:
 * - Original (1995): Dual-axis mint CRT graticule, signed amber tick ruler (±0 center axis),
 *   dual-stroke phosphor traces, ±limit red danger zones, and double-framed red alarm boxes
 *   with value callouts on breaching samples.
 * - Modern / Mono / Wille / Blueprint: Clean hairline FUI trace with hover crosshair and ringed markers.
 */
export const LineChart = forwardRef<HTMLDivElement, LineChartProps>(function LineChart(
  {
    title,
    jpLabel,
    subtitle,
    labels,
    series,
    min,
    max,
    threshold,
    unit = "",
    height = 240,
    className,
    ...rest
  },
  ref
) {
  const theme = useNervTheme();
  const isOriginal = theme === "original";
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const allVals = series.flatMap((s) => s.values);
  const lo = min ?? Math.min(0, ...allVals);
  const hi = max ?? Math.max(1, ...allVals, threshold ?? 0);
  const span = Math.max(1e-6, hi - lo);
  const isSigned = lo < 0 && hi > 0;

  const vbW = 580;
  const vbH = height;
  const padL = isOriginal ? 48 : 42;
  const padR = isOriginal ? 26 : 18;
  const padT = 22;
  const padB = 28;
  const plotW = vbW - padL - padR;
  const plotH = vbH - padT - padB;
  const count = Math.max(2, labels.length);

  const xAt = (i: number) => padL + (i / (count - 1)) * plotW;
  const yAt = (v: number) => padT + plotH * (1 - (v - lo) / span);

  const majorTicks = isSigned ? 6 : 4;
  const breachPredicate = (v: number) =>
    threshold !== undefined && (isSigned ? Math.abs(v) >= threshold : v >= threshold);

  const breachTotal = series.reduce(
    (sum, s) => sum + s.values.filter((v) => breachPredicate(v)).length,
    0
  );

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
            {breachTotal > 0 && (
              <span className="nerv-chart-pill" data-tone="alert">
                ▲ {breachTotal} BREACH
              </span>
            )}
            {threshold !== undefined && (
              <span className="nerv-chart-pill" data-tone="warning">
                {isSigned ? `±${threshold}${unit}` : `LIM ${threshold}${unit}`}
              </span>
            )}
          </div>
        </div>
      )}

      <div className="nerv-chart-body">
        {hoverIdx !== null && (
          <div className="nerv-chart-tooltip" role="status">
            <span>{labels[hoverIdx] ?? `#${hoverIdx}`}</span>
            {series.map((s, si) => {
              const t = s.tone ?? DEFAULT_SERIES_TONES[si % DEFAULT_SERIES_TONES.length] ?? "accent";
              const val = s.values[hoverIdx];
              const signedStr =
                val !== undefined && isSigned && val > 0 ? `+${val}` : String(val ?? "--");
              return (
                <span key={s.id} style={{ color: TONE_VAR[t] }}>
                  {s.label}: {signedStr}
                  {unit}
                </span>
              );
            })}
          </div>
        )}

        <div className="nerv-chart-plate" style={{ padding: "0.4rem" }}>
          <svg
            viewBox={`0 0 ${vbW} ${vbH}`}
            className="nerv-chart-svg"
            style={{ height }}
            role="img"
            aria-label={title ?? "Line chart"}
            onMouseLeave={() => setHoverIdx(null)}
          >
            {/* Optional shaded danger zones beyond ±threshold */}
            {threshold !== undefined && threshold < hi && (
              <rect
                x={padL}
                y={padT}
                width={plotW}
                height={Math.max(0, yAt(threshold) - padT)}
                fill="var(--nerv-alert)"
                fillOpacity={isOriginal ? 0.08 : 0.05}
              />
            )}
            {threshold !== undefined && isSigned && -threshold > lo && (
              <rect
                x={padL}
                y={yAt(-threshold)}
                width={plotW}
                height={Math.max(0, padT + plotH - yAt(-threshold))}
                fill="var(--nerv-alert)"
                fillOpacity={isOriginal ? 0.08 : 0.05}
              />
            )}

            {/* Vertical mint/hairline graticule rules */}
            {labels.map((_, i) => {
              const x = xAt(i);
              return (
                <line
                  key={`vx-${i}`}
                  x1={x}
                  y1={padT}
                  x2={x}
                  y2={padT + plotH}
                  stroke={isOriginal ? "var(--nerv-nominal)" : "var(--nerv-border-soft)"}
                  strokeOpacity={isOriginal ? 0.2 : 0.45}
                  strokeDasharray={isOriginal ? undefined : "2 4"}
                  strokeWidth={1}
                />
              );
            })}

            {/* Horizontal grid + calibrated signed amber ruler */}
            {isOriginal && (
              <line
                x1={padL - 4}
                y1={padT}
                x2={padL - 4}
                y2={padT + plotH}
                stroke="var(--nerv-accent)"
                strokeOpacity="0.7"
                strokeWidth="1"
              />
            )}
            {Array.from({ length: majorTicks + 1 }, (_, i) => {
              const frac = i / majorTicks;
              const val = lo + span * frac;
              const y = yAt(val);
              const isZero = Math.abs(val) < 1e-4;
              return (
                <g key={`hy-${i}`}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={vbW - padR}
                    y2={y}
                    stroke={
                      isZero
                        ? isOriginal
                          ? "var(--nerv-accent)"
                          : "var(--nerv-border-strong)"
                        : isOriginal
                          ? "var(--nerv-nominal)"
                          : "var(--nerv-border-soft)"
                    }
                    strokeOpacity={isZero ? 0.7 : isOriginal ? 0.28 : 0.85}
                    strokeWidth={isZero ? 1.3 : 1}
                  />
                  {isOriginal && (
                    <>
                      <line x1={padL - 10} y1={y} x2={padL - 4} y2={y} stroke="var(--nerv-accent)" strokeWidth="1.2" />
                      <line x1={vbW - padR + 3} y1={y} x2={vbW - padR + 9} y2={y} stroke="var(--nerv-accent)" strokeOpacity="0.6" strokeWidth="1" />
                    </>
                  )}
                  <text
                    x={padL - (isOriginal ? 13 : 8)}
                    y={y + 3}
                    textAnchor="end"
                    fill={
                      isZero && isOriginal
                        ? "var(--nerv-ink-strong)"
                        : isOriginal
                          ? "var(--nerv-accent)"
                          : "var(--nerv-ink-muted)"
                    }
                    fontSize="9"
                    fontWeight={isZero ? "700" : "400"}
                    fontFamily="var(--nerv-font-mono)"
                  >
                    {isZero && isSigned ? "±0" : val > 0 && isSigned ? `+${Math.round(val)}` : Math.round(val)}
                  </text>
                </g>
              );
            })}

            {/* Upper & lower red ±threshold rails */}
            {threshold !== undefined && (
              <g>
                <line
                  x1={padL}
                  y1={yAt(threshold)}
                  x2={vbW - padR}
                  y2={yAt(threshold)}
                  stroke="var(--nerv-alert)"
                  strokeDasharray="5 3"
                  strokeWidth={1.3}
                />
                {isSigned && -threshold >= lo && (
                  <line
                    x1={padL}
                    y1={yAt(-threshold)}
                    x2={vbW - padR}
                    y2={yAt(-threshold)}
                    stroke="var(--nerv-alert)"
                    strokeDasharray="5 3"
                    strokeWidth={1.3}
                  />
                )}
              </g>
            )}

            {/* Hover crosshair */}
            {hoverIdx !== null && (
              <line
                x1={xAt(hoverIdx)}
                y1={padT}
                x2={xAt(hoverIdx)}
                y2={padT + plotH}
                stroke="var(--nerv-accent)"
                strokeOpacity={0.75}
                strokeDasharray="3 2"
                strokeWidth={1.1}
              />
            )}

            {/* Multi-series dual-stroke phosphor traces & boxed alarm callouts */}
            {series.map((s, si) => {
              const t = s.tone ?? DEFAULT_SERIES_TONES[si % DEFAULT_SERIES_TONES.length] ?? "accent";
              const stroke = TONE_VAR[t];
              const pts = s.values.map((v, i) => `${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}`).join(" ");

              return (
                <g key={s.id}>
                  {/* Soft phosphor bloom under-stroke on emissive themes */}
                  {theme !== "blueprint" && theme !== "mono" && (
                    <polyline
                      points={pts}
                      fill="none"
                      stroke={stroke}
                      strokeOpacity={isOriginal ? 0.28 : 0.18}
                      strokeWidth={isOriginal ? 5.5 : 4}
                      strokeLinejoin="miter"
                    />
                  )}
                  <polyline
                    points={pts}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={isOriginal ? 2.1 : 1.85}
                    strokeDasharray={theme === "mono" && si % 2 === 1 ? "5 3" : undefined}
                    strokeLinejoin="miter"
                  />

                  {s.values.map((v, i) => {
                    const cxPos = xAt(i);
                    const cyPos = yAt(v);
                    const breached = breachPredicate(v);
                    const focused = hoverIdx === i;

                    return (
                      <g key={i}>
                        {/* Iconic double-framed red alarm target box on limit breach */}
                        {breached && (
                          <g data-bloom="box">
                            <rect
                              x={cxPos - 10}
                              y={cyPos - 10}
                              width={20}
                              height={20}
                              fill="var(--nerv-alert-soft)"
                              stroke="var(--nerv-alert)"
                              strokeWidth={1.5}
                            />
                            <rect
                              x={cxPos - 13}
                              y={cyPos - 13}
                              width={26}
                              height={26}
                              fill="none"
                              stroke="var(--nerv-alert)"
                              strokeOpacity="0.45"
                              strokeDasharray="4 2"
                              strokeWidth={1}
                            />
                            {/* Inline red value pill above/below box */}
                            <rect
                              x={cxPos - 16}
                              y={cyPos < padT + 26 ? cyPos + 13 : cyPos - 25}
                              width={32}
                              height={11}
                              fill="var(--nerv-alert)"
                            />
                            <text
                              x={cxPos}
                              y={cyPos < padT + 26 ? cyPos + 21 : cyPos - 17}
                              textAnchor="middle"
                              fill="var(--nerv-alert-ink)"
                              fontSize="7.5"
                              fontWeight="700"
                              fontFamily="var(--nerv-font-mono)"
                            >
                              {v > 0 && isSigned ? `+${v}` : v}
                            </text>
                          </g>
                        )}

                        {/* Ringed focus dot or center breach pip */}
                        {focused && !breached && (
                          <g>
                            <circle cx={cxPos} cy={cyPos} r={5} fill="var(--nerv-bg)" stroke={stroke} strokeWidth={1.8} />
                            <circle cx={cxPos} cy={cyPos} r={2} fill={stroke} />
                          </g>
                        )}
                        {breached && (
                          <rect
                            x={cxPos - 2.5}
                            y={cyPos - 2.5}
                            width={5}
                            height={5}
                            fill="var(--nerv-alert)"
                          />
                        )}
                      </g>
                    );
                  })}
                </g>
              );
            })}

            {/* Interactive hit columns & X labels */}
            {labels.map((lbl, i) => {
              const x = xAt(i);
              const colW = plotW / count;
              const showLabel =
                labels.length <= 10 || i % Math.ceil(labels.length / 8) === 0 || i === labels.length - 1;
              return (
                <g key={`${lbl}-${i}`}>
                  <rect
                    x={x - colW / 2}
                    y={padT}
                    width={colW}
                    height={plotH}
                    fill="transparent"
                    style={{ cursor: "crosshair" }}
                    onMouseEnter={() => setHoverIdx(i)}
                  />
                  {showLabel && (
                    <text
                      x={x}
                      y={vbH - 9}
                      textAnchor="middle"
                      fill={hoverIdx === i ? "var(--nerv-accent)" : "var(--nerv-ink-muted)"}
                      fontSize="9"
                      fontWeight={hoverIdx === i ? "700" : "400"}
                      fontFamily="var(--nerv-font-mono)"
                    >
                      {lbl}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="nerv-chart-legend">
        {series.map((s, si) => {
          const t = s.tone ?? DEFAULT_SERIES_TONES[si % DEFAULT_SERIES_TONES.length] ?? "accent";
          const peak = Math.max(...s.values.map((v) => Math.abs(v)));
          return (
            <span key={s.id} className="nerv-legend-item">
              <span className="nerv-legend-swatch" style={{ background: TONE_VAR[t] }} />
              <span>{s.label}</span>
              <span style={{ opacity: 0.65 }}>MAX {peak}{unit}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
});

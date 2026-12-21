import { forwardRef, useId, useState, type HTMLAttributes } from "react";
import { useNervTheme, type NervTone } from "../theme";
import { SegmentedControl } from "../components/SegmentedControl";
import { cx } from "../utils/cx";

export interface AreaSeries {
  id: string;
  label: string;
  values: number[];
  tone?: NervTone;
}

export interface AreaRangeOption {
  value: string;
  label: string;
  /** Number of trailing points to slice when active. */
  points: number;
}

export interface AreaChartProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  jpLabel?: string;
  subtitle?: string;
  labels: string[];
  series: AreaSeries[];
  curve?: "linear" | "smooth";
  stacked?: boolean;
  ranges?: AreaRangeOption[];
  unit?: string;
  height?: number;
}

const SERIES_TONES: NervTone[] = ["accent", "info", "nominal", "harmonic"];

const TONE_VAR: Record<NervTone, string> = {
  accent: "var(--nerv-accent)",
  nominal: "var(--nerv-nominal)",
  warning: "var(--nerv-warning)",
  alert: "var(--nerv-alert)",
  info: "var(--nerv-info)",
  harmonic: "var(--nerv-harmonic)",
  neutral: "var(--nerv-ink)",
};

function buildCurvePath(points: Array<{ x: number; y: number }>, smooth: boolean): string {
  if (points.length === 0) return "";
  if (!smooth || points.length < 3) {
    return points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  }
  let d = `M ${points[0]!.x.toFixed(1)} ${points[0]!.y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[Math.min(points.length - 1, i + 2)]!;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export const AreaChart = forwardRef<HTMLDivElement, AreaChartProps>(function AreaChart(
  {
    title,
    jpLabel,
    subtitle,
    labels,
    series,
    curve: initialCurve = "smooth",
    stacked = false,
    ranges,
    unit = "",
    height = 230,
    className,
    ...rest
  },
  ref
) {
  const uid = useId().replace(/:/g, "");
  const theme = useNervTheme();
  const isOriginal = theme === "original";
  const [rangeKey, setRangeKey] = useState(ranges?.[0]?.value ?? "");
  const [curveMode, setCurveMode] = useState<"linear" | "smooth">(initialCurve);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const activeRange = ranges?.find((r) => r.value === rangeKey);
  const sliceCount = activeRange ? Math.min(labels.length, activeRange.points) : labels.length;
  const startOffset = Math.max(0, labels.length - sliceCount);

  const visLabels = labels.slice(startOffset);
  const visSeries = series.map((s) => ({
    ...s,
    values: s.values.slice(startOffset),
  }));

  const count = Math.max(2, visLabels.length);
  const stackedTotals = visSeries.reduce<number[][]>((acc, s, si) => {
    const prev = si > 0 ? acc[si - 1]! : new Array<number>(count).fill(0);
    const next = s.values.map((v, i) => (stacked ? (prev[i] ?? 0) + v : v));
    acc.push(next);
    return acc;
  }, []);

  const rawMax = Math.max(1, ...stackedTotals.flat());
  const maxVal = Math.ceil((rawMax * 1.1) / 10) * 10;

  const vbW = 580;
  const vbH = height;
  const padL = 42;
  const padR = 18;
  const padT = 20;
  const padB = 28;
  const plotW = vbW - padL - padR;
  const plotH = vbH - padT - padB;
  const baseY = padT + plotH;

  const xAt = (i: number) => padL + (i / (count - 1)) * plotW;
  const yAt = (v: number) => padT + plotH * (1 - v / maxVal);

  const hoverTotal =
    hoverIdx !== null
      ? visSeries.reduce((sum, s) => sum + (s.values[hoverIdx] ?? 0), 0)
      : null;

  return (
    <div ref={ref} className={cx("nerv-chart", className)} {...rest}>
      {(title || subtitle || ranges) && (
        <div className="nerv-chart-head">
          <div>
            <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
              {title && <span className="nerv-chart-title">{title}</span>}
              {jpLabel && <span className="nerv-chart-jp">{jpLabel}</span>}
            </div>
            {subtitle && <div className="nerv-chart-sub">{subtitle}</div>}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.45rem" }}>
            <SegmentedControl
              ariaLabel="Curve mode"
              value={curveMode}
              onValueChange={(v) => setCurveMode(v as "linear" | "smooth")}
              options={[
                { value: "smooth", label: "CURVE" },
                { value: "linear", label: "LINE" },
              ]}
            />
            {ranges && ranges.length > 0 && (
              <SegmentedControl
                ariaLabel="Time range"
                value={rangeKey}
                onValueChange={setRangeKey}
                options={ranges.map((r) => ({ value: r.value, label: r.label }))}
              />
            )}
          </div>
        </div>
      )}

      <div className="nerv-chart-body">
        {hoverIdx !== null && (
          <div className="nerv-chart-tooltip" role="status">
            <span>{visLabels[hoverIdx]}</span>
            {visSeries.map((s, si) => {
              const t = s.tone ?? SERIES_TONES[si % SERIES_TONES.length] ?? "accent";
              return (
                <span key={s.id} style={{ color: TONE_VAR[t] }}>
                  {s.label}: {s.values[hoverIdx] ?? 0}
                  {unit}
                </span>
              );
            })}
            {stacked && hoverTotal !== null && (
              <strong style={{ color: "var(--nerv-ink-strong)" }}>
                Σ {hoverTotal}
                {unit}
              </strong>
            )}
          </div>
        )}

        <div className="nerv-chart-plate" style={{ padding: "0.4rem" }}>
          <svg
            viewBox={`0 0 ${vbW} ${vbH}`}
            className="nerv-chart-svg"
            style={{ height }}
            role="img"
            aria-label={title ?? "Area chart"}
            onMouseLeave={() => setHoverIdx(null)}
          >
            <defs>
              {visSeries.map((s, si) => {
                const t = s.tone ?? SERIES_TONES[si % SERIES_TONES.length] ?? "accent";
                return (
                  <linearGradient
                    key={s.id}
                    id={`nerv-area-${uid}-${si}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={TONE_VAR[t]} stopOpacity={theme === "blueprint" ? 0.34 : 0.44} />
                    <stop offset="70%" stopColor={TONE_VAR[t]} stopOpacity={theme === "blueprint" ? 0.1 : 0.14} />
                    <stop offset="100%" stopColor={TONE_VAR[t]} stopOpacity={0.02} />
                  </linearGradient>
                );
              })}
            </defs>

            {/* Horizontal dotted rules + Y labels */}
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const y = padT + plotH * (1 - frac);
              return (
                <g key={frac}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={vbW - padR}
                    y2={y}
                    stroke={
                      frac === 0
                        ? "var(--nerv-border-strong)"
                        : isOriginal
                          ? "var(--nerv-nominal)"
                          : "var(--nerv-border-soft)"
                    }
                    strokeOpacity={frac === 0 ? 0.9 : isOriginal ? 0.25 : 0.8}
                    strokeDasharray={frac === 0 ? undefined : "2 4"}
                    strokeWidth={1}
                  />
                  <text
                    x={padL - 8}
                    y={y + 3}
                    textAnchor="end"
                    fill={isOriginal ? "var(--nerv-accent)" : "var(--nerv-ink-muted)"}
                    fontSize="9"
                    fontFamily="var(--nerv-font-mono)"
                  >
                    {Math.round(maxVal * frac)}
                  </text>
                </g>
              );
            })}

            {/* Stacked/Overlapping Areas */}
            {[...visSeries].reverse().map((s, revIdx) => {
              const si = visSeries.length - 1 - revIdx;
              const t = s.tone ?? SERIES_TONES[si % SERIES_TONES.length] ?? "accent";
              const vals = stackedTotals[si] ?? s.values;
              const pts = vals.map((v, i) => ({ x: xAt(i), y: yAt(v) }));
              const linePath = buildCurvePath(pts, curveMode === "smooth");
              const first = pts[0];
              const last = pts[pts.length - 1];
              const areaPath =
                first && last
                  ? `${linePath} L ${last.x.toFixed(1)} ${baseY.toFixed(1)} L ${first.x.toFixed(1)} ${baseY.toFixed(1)} Z`
                  : "";

              return (
                <g key={s.id}>
                  <path d={areaPath} fill={`url(#nerv-area-${uid}-${si})`} />
                  {theme !== "blueprint" && theme !== "mono" && (
                    <path d={linePath} fill="none" stroke={TONE_VAR[t]} strokeOpacity={0.22} strokeWidth={5} />
                  )}
                  <path
                    d={linePath}
                    fill="none"
                    stroke={TONE_VAR[t]}
                    strokeWidth={2}
                    strokeDasharray={theme === "mono" && si % 2 === 1 ? "5 3" : undefined}
                  />
                </g>
              );
            })}

            {/* Interactive Crosshair + Ringed Active Vertex Markers */}
            {hoverIdx !== null && (
              <g>
                <line
                  x1={xAt(hoverIdx)}
                  y1={padT}
                  x2={xAt(hoverIdx)}
                  y2={baseY}
                  stroke="var(--nerv-accent)"
                  strokeDasharray="3 2"
                  strokeWidth={1.1}
                />
                {visSeries.map((s, si) => {
                  const t = s.tone ?? SERIES_TONES[si % SERIES_TONES.length] ?? "accent";
                  const vals = stackedTotals[si] ?? s.values;
                  const val = vals[hoverIdx] ?? 0;
                  const cxPos = xAt(hoverIdx);
                  const cyPos = yAt(val);
                  return (
                    <g key={`dot-${s.id}`}>
                      <circle cx={cxPos} cy={cyPos} r={5} fill="var(--nerv-bg)" stroke={TONE_VAR[t]} strokeWidth={2} />
                      <circle cx={cxPos} cy={cyPos} r={2} fill={TONE_VAR[t]} />
                    </g>
                  );
                })}
              </g>
            )}

            {/* Hover Hit Zones + X labels */}
            {visLabels.map((lbl, i) => {
              const x = xAt(i);
              const colW = plotW / count;
              const showLabel =
                visLabels.length <= 8 || i % Math.ceil(visLabels.length / 7) === 0 || i === visLabels.length - 1;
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
        {visSeries.map((s, si) => {
          const t = s.tone ?? SERIES_TONES[si % SERIES_TONES.length] ?? "accent";
          const latest = s.values[s.values.length - 1] ?? 0;
          return (
            <span key={s.id} className="nerv-legend-item">
              <span className="nerv-legend-swatch" style={{ background: TONE_VAR[t] }} />
              <span>{s.label}</span>
              <span style={{ opacity: 0.7 }}>{latest}{unit}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
});

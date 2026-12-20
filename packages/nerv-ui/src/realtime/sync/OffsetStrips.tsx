import { forwardRef, type HTMLAttributes } from "react";
import { useOptionalSyncModel, type SyncChannelState } from "./sync-model";
import { cx } from "../../utils/cx";

export interface OffsetStripsProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  channels?: SyncChannelState[];
  limitDeg?: number;
}

const FALLBACK: SyncChannelState[] = [
  { id: "c1", label: "LINK 01", offsetDeg: 4.2, driftRateDegPerSec: 0, history: [0, 2, 5, 3, 4.2], outOfPhase: false },
  { id: "c2", label: "LINK 02", offsetDeg: -34.8, driftRateDegPerSec: 0, history: [-10, -18, -26, -31, -34.8], outOfPhase: true },
];

interface SplitSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  breach: boolean;
}

/**
 * Splits a segment between two signed degree values at ±limitDeg boundaries so
 * ink inside the corridor stays nominal while ink past the limit flips to alarm crimson.
 */
function splitByLimit(
  x1: number,
  v1: number,
  x2: number,
  v2: number,
  limit: number,
  yAt: (deg: number) => number
): SplitSegment[] {
  const cuts: number[] = [0, 1];
  const dv = v2 - v1;
  if (Math.abs(dv) > 1e-6) {
    for (const bound of [limit, -limit]) {
      const t = (bound - v1) / dv;
      if (t > 0.001 && t < 0.999) cuts.push(t);
    }
  }
  cuts.sort((a, b) => a - b);

  const out: SplitSegment[] = [];
  for (let i = 0; i < cuts.length - 1; i += 1) {
    const tA = cuts[i]!;
    const tB = cuts[i + 1]!;
    const vA = v1 + dv * tA;
    const vB = v1 + dv * tB;
    const vMid = (vA + vB) * 0.5;
    out.push({
      x1: x1 + (x2 - x1) * tA,
      y1: yAt(vA),
      x2: x1 + (x2 - x1) * tB,
      y2: yAt(vB),
      breach: Math.abs(vMid) > limit,
    });
  }
  return out;
}

export const OffsetStrips = forwardRef<HTMLDivElement, OffsetStripsProps>(
  function OffsetStrips(
    {
      title = "OFFSET HISTORY // 偏差履歴",
      channels: propChannels,
      limitDeg: propLimit,
      className,
      ...rest
    },
    ref
  ) {
    const sync = useOptionalSyncModel();
    const channels = propChannels ?? sync?.snapshot.channels ?? FALLBACK;
    const limitDeg = propLimit ?? sync?.snapshot.limitDeg ?? 30;
    const scaleMax = Math.max(limitDeg * 2, 60);

    return (
      <div ref={ref} className={cx("nerv-instrument-frame", className)} {...rest}>
        <div className="nerv-instrument-head">
          <span className="nerv-chart-title">{title}</span>
          <span className="nerv-chart-sub">BAND ±{limitDeg}°</span>
        </div>

        <div className="nerv-offset-strips">
          {channels.map((ch) => {
            const pts = ch.history.length > 1 ? ch.history : [0, ch.offsetDeg];
            const vbW = 240;
            const vbH = 28;
            const yAt = (deg: number) => {
              const clamped = Math.max(-scaleMax, Math.min(scaleMax, deg));
              return vbH / 2 - (clamped / scaleMax) * (vbH * 0.44);
            };
            const bandTop = yAt(limitDeg);
            const bandBot = yAt(-limitDeg);

            const segments: SplitSegment[] = [];
            for (let i = 0; i < pts.length - 1; i += 1) {
              const x1 = (i / (pts.length - 1)) * vbW;
              const x2 = ((i + 1) / (pts.length - 1)) * vbW;
              segments.push(...splitByLimit(x1, pts[i]!, x2, pts[i + 1]!, limitDeg, yAt));
            }

            const absOff = Math.abs(ch.offsetDeg);
            const steppedState =
              ch.outOfPhase || absOff > limitDeg
                ? { code: "OUT", glyph: "▲", tone: "alert" as const }
                : absOff > limitDeg * 0.55
                  ? { code: "DRIFT", glyph: "◆", tone: "warning" as const }
                  : { code: "LOCK", glyph: "●", tone: "nominal" as const };

            const lastVal = pts[pts.length - 1] ?? ch.offsetDeg;

            return (
              <div
                key={ch.id}
                data-alert={ch.outOfPhase ? "true" : undefined}
                className="nerv-offset-row"
              >
                <span
                  className="nerv-type-mono"
                  style={{
                    fontSize: "var(--nerv-text-2xs)",
                    color: ch.outOfPhase ? "var(--nerv-alert-text)" : "var(--nerv-ink-muted)",
                    fontWeight: ch.outOfPhase ? 700 : 400,
                  }}
                >
                  {ch.label}
                </span>

                <svg viewBox={`0 0 ${vbW} ${vbH}`} width="100%" height={vbH} aria-hidden="true">
                  {/* Tolerance corridor fill */}
                  <rect
                    x="0"
                    y={bandTop}
                    width={vbW}
                    height={bandBot - bandTop}
                    fill="var(--nerv-nominal-soft)"
                  />
                  {/* Upper & lower ±limit dashed alarm rails */}
                  <line x1="0" y1={bandTop} x2={vbW} y2={bandTop} stroke="var(--nerv-alert)" strokeOpacity="0.4" strokeWidth="0.8" strokeDasharray="3 2" />
                  <line x1="0" y1={bandBot} x2={vbW} y2={bandBot} stroke="var(--nerv-alert)" strokeOpacity="0.4" strokeWidth="0.8" strokeDasharray="3 2" />
                  {/* Zero axis */}
                  <line x1="0" y1={vbH / 2} x2={vbW} y2={vbH / 2} stroke="var(--nerv-border-soft)" strokeWidth="1" />

                  {/* Per-segment threshold-colored trace (nominal inside band, alarm crimson outside) */}
                  {segments.map((seg, idx) => (
                    <line
                      key={idx}
                      x1={seg.x1.toFixed(1)}
                      y1={seg.y1.toFixed(1)}
                      x2={seg.x2.toFixed(1)}
                      y2={seg.y2.toFixed(1)}
                      stroke={seg.breach ? "var(--nerv-alert)" : "var(--nerv-nominal)"}
                      strokeWidth={seg.breach ? "1.9" : "1.45"}
                      strokeLinecap="round"
                    />
                  ))}

                  {/* Live head marker */}
                  <circle
                    cx={vbW - 1.5}
                    cy={yAt(lastVal)}
                    r="2.4"
                    fill={ch.outOfPhase ? "var(--nerv-alert)" : "var(--nerv-nominal)"}
                  />
                </svg>

                <span
                  className="nerv-type-mono"
                  style={{
                    textAlign: "right",
                    fontSize: "var(--nerv-text-2xs)",
                    fontWeight: 700,
                    color: ch.outOfPhase ? "var(--nerv-alert-text)" : "var(--nerv-nominal)",
                  }}
                >
                  {ch.offsetDeg >= 0 ? `+${ch.offsetDeg.toFixed(1)}°` : `${ch.offsetDeg.toFixed(1)}°`}
                </span>

                <span className="nerv-offset-state-tag" data-tone={steppedState.tone}>
                  {steppedState.glyph} {steppedState.code}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
);

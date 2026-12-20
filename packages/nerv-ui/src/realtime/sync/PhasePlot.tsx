import { forwardRef, useId, type HTMLAttributes } from "react";
import { useNervTheme } from "../../theme";
import { useOptionalSyncModel, type SyncChannelState } from "./sync-model";
import { cx } from "../../utils/cx";

export interface PhasePlotProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  /** Optional standalone channels when rendered outside <SyncProvider>. */
  channels?: SyncChannelState[];
  limitDeg?: number;
  height?: number;
}

const FALLBACK_CHANNELS: SyncChannelState[] = [
  { id: "c1", label: "LINK 01", offsetDeg: -6, driftRateDegPerSec: 0, history: [], outOfPhase: false },
  { id: "c2", label: "LINK 02", offsetDeg: 11, driftRateDegPerSec: 0, history: [], outOfPhase: false },
  { id: "c3", label: "LINK 03", offsetDeg: -34, driftRateDegPerSec: 0, history: [], outOfPhase: true },
  { id: "c4", label: "LINK 04", offsetDeg: 4, driftRateDegPerSec: 0, history: [], outOfPhase: false },
];

export const PhasePlot = forwardRef<HTMLDivElement, PhasePlotProps>(function PhasePlot(
  {
    title = "PHASE CONVERGENCE // 位相収束",
    channels: propChannels,
    limitDeg: propLimit,
    height = 220,
    className,
    ...rest
  },
  ref
) {
  const uid = useId().replace(/:/g, "");
  const theme = useNervTheme();
  const sync = useOptionalSyncModel();
  const channels = propChannels ?? sync?.snapshot.channels ?? FALLBACK_CHANNELS;
  const limitDeg = propLimit ?? sync?.snapshot.limitDeg ?? 30;
  const scaleMax = Math.max(limitDeg * 2, 60);

  const outCount = channels.filter((c) => c.outOfPhase).length;
  const vbW = 380;
  const vbH = height;
  const padX = 22;
  const topY = 30;
  const botY = vbH - 30;
  const plotW = vbW - padX * 2;
  const plotH = botY - topY;

  const xForDeg = (deg: number) => {
    const clamped = Math.max(-scaleMax, Math.min(scaleMax, deg));
    return padX + ((clamped + scaleMax) / (scaleMax * 2)) * plotW;
  };

  const limitLeft = xForDeg(-limitDeg);
  const limitRight = xForDeg(limitDeg);
  const zeroX = xForDeg(0);
  const isEmissive = theme !== "blueprint" && theme !== "mono";

  return (
    <div ref={ref} className={cx("nerv-instrument-frame", className)} {...rest}>
      <div className="nerv-instrument-head">
        <span className="nerv-chart-title">{title}</span>
        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <span className="nerv-chart-sub">LIMIT ±{limitDeg}°</span>
          {outCount > 0 && (
            <span className="nerv-chart-pill" data-tone="alert">
              ▲ {outCount} OUT
            </span>
          )}
        </div>
      </div>

      <div style={{ padding: "0.35rem" }}>
        <svg
          viewBox={`0 0 ${vbW} ${vbH}`}
          className="nerv-chart-svg"
          style={{ height }}
          role="img"
          aria-label="Phase convergence plot"
        >
          <defs>
            {/* Diagonal red warning hatch for out-of-phase breach zones */}
            <pattern
              id={`nerv-breach-hatch-${uid}`}
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2="7" stroke="var(--nerv-alert)" strokeOpacity="0.24" strokeWidth="2" />
            </pattern>
          </defs>

          {/* Left & Right Hatched Breach Zones beyond ±limitDeg */}
          <rect
            x={padX}
            y={topY}
            width={Math.max(0, limitLeft - padX)}
            height={plotH}
            fill={`url(#nerv-breach-hatch-${uid})`}
          />
          <rect
            x={limitRight}
            y={topY}
            width={Math.max(0, vbW - padX - limitRight)}
            height={plotH}
            fill={`url(#nerv-breach-hatch-${uid})`}
          />

          {/* Safe Tolerance Corridor */}
          <rect
            x={limitLeft}
            y={topY}
            width={limitRight - limitLeft}
            height={plotH}
            fill="var(--nerv-nominal-soft)"
          />

          {/* Horizontal depth guide rules */}
          {[0.25, 0.5, 0.75].map((f) => (
            <line
              key={f}
              x1={padX}
              y1={topY + plotH * f}
              x2={vbW - padX}
              y2={topY + plotH * f}
              stroke="var(--nerv-border-soft)"
              strokeDasharray="2 4"
              strokeWidth="0.9"
            />
          ))}

          {/* Limit boundary vertical rails */}
          <line x1={limitLeft} y1={topY} x2={limitLeft} y2={botY} stroke="var(--nerv-alert)" strokeDasharray="4 3" strokeWidth="1.2" />
          <line x1={limitRight} y1={topY} x2={limitRight} y2={botY} stroke="var(--nerv-alert)" strokeDasharray="4 3" strokeWidth="1.2" />

          {/* ±0° Convergence Center Axis + Target Bullseye */}
          <line
            x1={zeroX}
            y1={topY - 6}
            x2={zeroX}
            y2={botY + 6}
            stroke="var(--nerv-accent)"
            strokeWidth="1.3"
            strokeOpacity="0.8"
          />
          <polygon
            points={`${zeroX},${botY - 5} ${zeroX + 5},${botY} ${zeroX},${botY + 5} ${zeroX - 5},${botY}`}
            fill="var(--nerv-bg)"
            stroke="var(--nerv-accent)"
            strokeWidth="1.3"
          />

          {/* Top & Bottom structural rails */}
          <line x1={padX} y1={topY} x2={vbW - padX} y2={topY} stroke="var(--nerv-border)" strokeWidth="1" />
          <line x1={padX} y1={botY} x2={vbW - padX} y2={botY} stroke="var(--nerv-border-strong)" strokeWidth="1.2" />

          {/* Calibrated Signed Scale Ticks */}
          {[-scaleMax, -limitDeg, -limitDeg / 2, 0, limitDeg / 2, limitDeg, scaleMax].map((deg) => {
            const tx = xForDeg(deg);
            const isMajor = deg === 0 || Math.abs(deg) === limitDeg || Math.abs(deg) === scaleMax;
            return (
              <g key={deg}>
                <line
                  x1={tx}
                  y1={botY}
                  x2={tx}
                  y2={botY + (isMajor ? 5 : 3)}
                  stroke={Math.abs(deg) === limitDeg ? "var(--nerv-alert)" : "var(--nerv-ink-muted)"}
                  strokeWidth={isMajor ? 1.2 : 0.9}
                />
                {isMajor && (
                  <text
                    x={tx}
                    y={vbH - 9}
                    textAnchor="middle"
                    fill={
                      deg === 0
                        ? "var(--nerv-accent)"
                        : Math.abs(deg) === limitDeg
                          ? "var(--nerv-alert-text)"
                          : "var(--nerv-ink-muted)"
                    }
                    fontSize="8.5"
                    fontWeight={deg === 0 || Math.abs(deg) === limitDeg ? "700" : "400"}
                    fontFamily="var(--nerv-font-mono)"
                  >
                    {deg === 0 ? "±0°" : deg > 0 ? `+${deg}°` : `${deg}°`}
                  </text>
                )}
              </g>
            );
          })}

          {/* Channel leads bending down to signed phase offsets with dual-stroke phosphor glow */}
          {channels.map((ch, idx) => {
            const tapX =
              channels.length === 1
                ? zeroX
                : padX + 12 + (idx / (channels.length - 1)) * (plotW - 24);
            const endX = xForDeg(ch.offsetDeg);
            const midY = topY + plotH * 0.52;
            const stroke = ch.outOfPhase ? "var(--nerv-alert)" : "var(--nerv-nominal)";
            const d = `M ${tapX.toFixed(1)} ${topY} C ${tapX.toFixed(1)} ${midY.toFixed(1)}, ${endX.toFixed(1)} ${midY.toFixed(1)}, ${endX.toFixed(1)} ${botY}`;

            return (
              <g key={ch.id}>
                {isEmissive && (
                  <path
                    d={d}
                    fill="none"
                    stroke={stroke}
                    strokeOpacity={ch.outOfPhase ? 0.34 : 0.2}
                    strokeWidth={ch.outOfPhase ? 5.5 : 4}
                  />
                )}
                <path d={d} fill="none" stroke={stroke} strokeWidth={ch.outOfPhase ? 2.2 : 1.5} />

                {/* Top channel terminal pin & index label */}
                <rect x={tapX - 3.5} y={topY - 3.5} width="7" height="7" fill={stroke} stroke="var(--nerv-bg)" strokeWidth="1" />
                <text
                  x={tapX}
                  y={topY - 9}
                  textAnchor="middle"
                  fill={ch.outOfPhase ? "var(--nerv-alert-text)" : "var(--nerv-ink-muted)"}
                  fontSize="8"
                  fontWeight={ch.outOfPhase ? "700" : "400"}
                  fontFamily="var(--nerv-font-mono)"
                >
                  {String(idx + 1).padStart(2, "0")}
                </text>

                {/* Out-of-phase target bracket at arrival point */}
                {ch.outOfPhase && (
                  <rect
                    x={endX - 7}
                    y={botY - 12}
                    width="14"
                    height="14"
                    fill="var(--nerv-alert-soft)"
                    stroke="var(--nerv-alert)"
                    strokeWidth="1.2"
                    data-bloom="box"
                  />
                )}
                <polygon
                  points={`${endX},${botY - 7} ${endX - 4.5},${botY} ${endX + 4.5},${botY}`}
                  fill={stroke}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
});

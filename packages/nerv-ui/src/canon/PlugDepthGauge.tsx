import { forwardRef, useEffect, useRef, type HTMLAttributes } from "react";
import { subscribeNervClock, usePrefersReducedMotion } from "../clock";
import { useNervShell, type NervTone } from "../theme";
import { cx } from "../utils/cx";

export interface PlugDepthGaugeProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  jpLabel?: string;
  /** Signed entry plug depth from +20 (safe surface) down to -180 (critical contamination). */
  depth?: number;
  /** Danger line threshold (default: -120). */
  dangerLine?: number;
  /** LCL oxygenation / purity percentage (default: 99.4). */
  lclPurity?: number;
  /** Heartbeat BPM readout; 0 triggers flatline alarm on the vertical ECG lifelines. */
  bpm?: number;
  /** Height of the biometric stage in px (default: 260). */
  height?: number;
  animated?: boolean;
}

const DEPTH_TICKS = [20, 0, -30, -60, -90, -120, -150, -180];

/**
 * Entry Plug Depth Ladder, Ego Border Integrity Visualizer, and Vertical Lifelines ECG
 * ("PLUG DEPTH // 深度計測"). Combines vertical depth instrumentation with destabilizing
 * ego-border harmonics and 3 scrolling vertical physiological lifelines.
 */
export const PlugDepthGauge = forwardRef<HTMLDivElement, PlugDepthGaugeProps>(
  function PlugDepthGauge(
    {
      title = "PLUG DEPTH & EGO BORDER",
      jpLabel = "深度計測 // 自我境界",
      depth = -42.6,
      dangerLine = -120,
      lclPurity = 99.4,
      bpm = 84,
      height = 260,
      animated = true,
      className,
      ...rest
    },
    ref
  ) {
    const { skin, theme } = useNervShell();
    const reduced = usePrefersReducedMotion();
    const egoCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const ecgCanvasRef = useRef<HTMLCanvasElement | null>(null);

    const clampedDepth = Math.max(-180, Math.min(20, depth));
    const depthFrac = (20 - clampedDepth) / 200; // 0 at +20, 1 at -180
    const dangerFrac = (20 - dangerLine) / 200;
    const isCritical = clampedDepth <= dangerLine || bpm <= 0;
    const isCaution = !isCritical && clampedDepth <= -60;
    const tone: NervTone = isCritical ? "alert" : isCaution ? "warning" : "nominal";
    const destrudoPct = Math.min(100, Math.max(0, Math.round(depthFrac * 112)));

    // Center Ego Border harmonic distortion rings Canvas
    useEffect(() => {
      const canvas = egoCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const stress = Math.max(0, Math.min(1.4, (depthFrac - 0.25) * 1.65));
      const isLight = theme === "blueprint";

      const draw = (tSec: number) => {
        const dpr = window.devicePixelRatio || 1;
        const w = canvas.clientWidth || 240;
        const h = canvas.clientHeight || height;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.fillStyle = skin.background;
        ctx.fillRect(0, 0, w, h);

        const cx0 = w * 0.5;
        const cy0 = h * 0.5;
        const maxR = Math.min(w, h) * 0.41;

        // Crosshair axes
        ctx.strokeStyle = skin.grid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, cy0); ctx.lineTo(w, cy0);
        ctx.moveTo(cx0, 0); ctx.lineTo(cx0, h);
        ctx.stroke();

        // Concentric destabilizing Ego Border rings
        const ringCount = 5;
        for (let rIdx = 1; rIdx <= ringCount; rIdx += 1) {
          const baseR = (maxR / ringCount) * rIdx;
          const ringColor =
            isCritical && rIdx >= 3
              ? skin.alert
              : isCaution && rIdx >= 4
                ? skin.warning
                : rIdx === ringCount
                  ? skin.accent
                  : skin.nominal;

          ctx.strokeStyle = ringColor;
          ctx.globalAlpha = isLight ? 0.78 : 0.35 + (rIdx / ringCount) * 0.55;
          ctx.lineWidth = rIdx === ringCount ? 1.8 : 1.15;
          ctx.beginPath();

          const steps = 72;
          for (let s = 0; s <= steps; s += 1) {
            const ang = (s / steps) * Math.PI * 2;
            const warp =
              stress > 0.05
                ? (Math.sin(ang * (3 + rIdx) + tSec * (2.6 + rIdx * 0.4)) * 0.12 +
                    Math.cos(ang * (5 + rIdx) - tSec * 3.8) * 0.07) *
                  baseR *
                  stress
                : Math.sin(ang * 2 + tSec * 1.1) * 1.4;
            const rad = Math.max(4, baseR + warp);
            const px = cx0 + Math.cos(ang) * rad;
            const py = cy0 + Math.sin(ang) * rad;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        }

        // Core pilot silhouette / ego lock square
        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = isCritical ? skin.alert : skin.accent;
        ctx.lineWidth = 1.5;
        const box = 14 + Math.sin(tSec * 3) * (isCritical ? 3 : 1);
        ctx.strokeRect(cx0 - box / 2, cy0 - box / 2, box, box);

        // Readout overlay
        ctx.fillStyle = isCritical ? skin.alert : skin.inkMuted;
        ctx.font = `700 9px ${skin.monoFont}`;
        ctx.textAlign = "center";
        ctx.fillText(
          isCritical ? "▲ EGO BORDER DISSOLVING" : isCaution ? "◆ BOUNDARY DRIFTING" : "● EGO BORDER STABLE",
          cx0,
          h - 10
        );
        ctx.restore();
      };

      draw(0);
      if (!animated || reduced) return;
      return subscribeNervClock((frame) => draw(frame.nowMs / 1000));
    }, [skin, theme, depthFrac, isCritical, isCaution, height, animated, reduced]);

    // Right Vertical Lifelines / Multi-Channel ECG Canvas (ref: vertical-life-lines.png)
    useEffect(() => {
      const canvas = ecgCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const draw = (tSec: number) => {
        const dpr = window.devicePixelRatio || 1;
        const w = canvas.clientWidth || 170;
        const h = canvas.clientHeight || height;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.fillStyle = skin.background;
        ctx.fillRect(0, 0, w, h);

        const lanes = [
          { label: "A10", freq: Math.max(0.4, bpm / 60), color: skin.nominal },
          { label: "ECG", freq: Math.max(0.4, bpm / 60) * 1.0, color: isCritical ? skin.alert : skin.accent },
          { label: "CTX", freq: 1.65, color: skin.info },
        ];

        const laneW = w / lanes.length;

        lanes.forEach((lane, li) => {
          const midX = laneW * li + laneW * 0.5;

          // Subtle lane divider & zero axis
          ctx.strokeStyle = skin.grid;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(midX, 18);
          ctx.lineTo(midX, h - 8);
          ctx.stroke();

          ctx.fillStyle = lane.color;
          ctx.font = `700 8.5px ${skin.monoFont}`;
          ctx.textAlign = "center";
          ctx.fillText(lane.label, midX, 12);

          // Scrolling vertical ECG waveform
          ctx.strokeStyle = bpm <= 0 ? skin.alert : lane.color;
          ctx.lineWidth = 1.45;
          ctx.beginPath();
          for (let y = 20; y <= h - 8; y += 2) {
            const v = (y - 20) / Math.max(1, h - 28);
            let dx = 0;
            if (bpm > 0) {
              const phase = (v * 3.4 - tSec * lane.freq * 0.65 + li * 0.25) % 1;
              const p = phase < 0 ? phase + 1 : phase;
              if (li === 1) {
                // Crisp QRS cardiac spike complex
                const q = -Math.exp(-Math.pow((p - 0.42) / 0.025, 2)) * 4;
                const r = Math.exp(-Math.pow((p - 0.46) / 0.018, 2)) * (laneW * 0.36);
                const s = -Math.exp(-Math.pow((p - 0.5) / 0.024, 2)) * 7;
                const tWave = Math.exp(-Math.pow((p - 0.66) / 0.055, 2)) * 5;
                dx = q + r + s + tWave;
              } else {
                dx =
                  Math.sin(p * Math.PI * 2 * (li === 2 ? 2 : 1)) * (laneW * 0.22) +
                  Math.sin(p * Math.PI * 6 + tSec * 3) * (isCritical ? 6 : 2.5);
              }
            }
            const px = midX + dx;
            if (y === 20) ctx.moveTo(px, y);
            else ctx.lineTo(px, y);
          }
          ctx.stroke();
        });

        ctx.restore();
      };

      draw(0);
      if (!animated || reduced) return;
      return subscribeNervClock((frame) => draw(frame.nowMs / 1000));
    }, [skin, bpm, isCritical, height, animated, reduced]);

    return (
      <div
        ref={ref}
        data-tone={tone}
        className={cx("nerv-instrument-frame nerv-plug-depth", className)}
        {...rest}
      >
        <div className="nerv-instrument-head">
          <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
            <span className="nerv-chart-title">{title}</span>
            <span className="nerv-chart-jp">{jpLabel}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
            <span className="nerv-chart-sub">
              LCL {lclPurity.toFixed(1)}% · DESTRUDO {destrudoPct}% · {bpm > 0 ? `${bpm} BPM` : "FLATLINE"}
            </span>
            <span className="nerv-chart-pill" data-tone={tone}>
              {clampedDepth <= -178 ? "DEPTH -∞" : `${clampedDepth > 0 ? "+" : ""}${clampedDepth.toFixed(1)} M`}
            </span>
          </div>
        </div>

        <div className="nerv-plug-grid" style={{ minHeight: height }}>
          {/* Column 1: Graduated Vertical Plug Depth Ladder */}
          <div className="nerv-plug-ladder" aria-label={`Entry plug depth ${clampedDepth.toFixed(1)} meters`}>
            <div className="nerv-plug-ladder-track">
              {/* Hatched contamination danger zone below dangerLine */}
              <div
                className="nerv-plug-danger-zone"
                style={{ top: `${(dangerFrac * 100).toFixed(1)}%` }}
              >
                <span>CONTAMINATION</span>
              </div>

              {/* Calibrated numeric depth ticks */}
              {DEPTH_TICKS.map((tick) => {
                const topPct = ((20 - tick) / 200) * 100;
                const isDanger = tick <= dangerLine;
                return (
                  <div
                    key={tick}
                    className="nerv-plug-tick"
                    data-danger={isDanger ? "true" : undefined}
                    style={{ top: `${topPct}%` }}
                  >
                    <span className="nerv-plug-tick-mark" />
                    <span className="nerv-plug-tick-val">
                      {tick === -180 ? "-∞" : tick > 0 ? `+${tick}` : tick}
                    </span>
                  </div>
                );
              })}

              {/* Live Entry Plug Depth Carriage */}
              <div
                className="nerv-plug-carriage"
                data-tone={tone}
                style={{ top: `${(depthFrac * 100).toFixed(1)}%` }}
              >
                <span className="nerv-plug-carriage-arrow">▶</span>
                <span className="nerv-plug-carriage-readout">
                  {clampedDepth <= -178 ? "-∞" : clampedDepth.toFixed(1)}
                </span>
              </div>
            </div>
          </div>

          {/* Column 2: Ego Border Stability Visualizer */}
          <div className="nerv-plug-pane">
            <canvas
              ref={egoCanvasRef}
              data-bloom="box"
              className="nerv-instrument-canvas"
              style={{ height }}
              aria-label="Ego border stability monitor"
            />
          </div>

          {/* Column 3: Vertical Scrolling Biometric Lifelines / ECG */}
          <div className="nerv-plug-pane">
            <canvas
              ref={ecgCanvasRef}
              className="nerv-instrument-canvas"
              style={{ height }}
              aria-label="Vertical pilot lifelines ECG"
            />
          </div>
        </div>
      </div>
    );
  }
);

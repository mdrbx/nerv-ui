import { forwardRef, useEffect, useRef, type HTMLAttributes } from "react";
import { subscribeNervClock } from "../../clock";
import { useNervShell } from "../../theme";
import { useOptionalSyncModel } from "./sync-model";
import { cx } from "../../utils/cx";

export interface ScopeProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  height?: number;
  /** Cycles shown across the graticule width (default: 2). */
  cycles?: number;
}

/**
 * Reference-triggered 60 fps oscilloscope driven directly by SyncModel:
 * - Calibrated Tektronix/NERV graticule with center-axis sub-ticks
 * - Locked channels stand cleanly atop the triggered reference; drifting channels slide sideways;
 *   lost / out-of-phase channels visibly tangle with harmonic turbulence & ghost splitting
 * - Automatic inline broadcast `OUT OF PHASE // 位相逸脱` alarm plate while any channel exceeds limit
 */
export const Scope = forwardRef<HTMLDivElement, ScopeProps>(function Scope(
  { title = "REFERENCE SCOPE // 基準波形", height = 220, cycles = 2, className, ...rest },
  ref
) {
  const { skin, fx, theme } = useNervShell();
  const sync = useOptionalSyncModel();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const hasBreach = sync ? sync.snapshot.outOfPhaseCount > 0 : false;
  const outCount = sync ? sync.snapshot.outOfPhaseCount : 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isLight = theme === "blueprint";
    const isMono = theme === "mono";

    const renderFrame = (timeSec: number) => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || 460;
      const h = canvas.clientHeight || height;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = skin.background;
      ctx.fillRect(0, 0, w, h);

      const cols = 8;
      const rows = 4;
      const midY = h / 2;
      const midX = w / 2;

      // Major graticule lines
      ctx.strokeStyle = skin.grid;
      ctx.lineWidth = 1;
      for (let c = 1; c < cols; c += 1) {
        const x = (w / cols) * c;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let r = 1; r < rows; r += 1) {
        const y = (h / rows) * r;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Emphasized center X & Y axes + calibrated 5-per-division sub-ticks
      ctx.strokeStyle = skin.axis;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.moveTo(midX, 0);
      ctx.lineTo(midX, h);
      ctx.stroke();

      for (let i = 1; i < cols * 5; i += 1) {
        const x = (w / (cols * 5)) * i;
        const th = i % 5 === 0 ? 5 : 2.5;
        ctx.beginPath();
        ctx.moveTo(x, midY - th);
        ctx.lineTo(x, midY + th);
        ctx.stroke();
      }
      for (let i = 1; i < rows * 5; i += 1) {
        const y = (h / (rows * 5)) * i;
        const tw = i % 5 === 0 ? 5 : 2.5;
        ctx.beginPath();
        ctx.moveTo(midX - tw, y);
        ctx.lineTo(midX + tw, y);
        ctx.stroke();
      }

      const amp = h * 0.35;
      const drawTrace = (
        evalY: (u: number) => number,
        color: string,
        lineWidth: number,
        dashed = false,
        alphaScale = 1
      ) => {
        const trace = () => {
          ctx.beginPath();
          for (let x = 0; x <= w; x += 2.2) {
            const y = evalY(x / Math.max(1, w));
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        };

        ctx.save();
        if (dashed) ctx.setLineDash([6, 4]);

        // Pass 1: Soft phosphor halo
        if (!isLight && !isMono && fx !== "off") {
          ctx.strokeStyle = color;
          ctx.globalAlpha = 0.24 * alphaScale;
          ctx.lineWidth = lineWidth * 3;
          trace();
        }

        // Pass 2: Sharp luminous core
        ctx.globalAlpha = alphaScale;
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        if (!isLight && fx !== "off" && skin.glowBlur > 0) {
          ctx.shadowColor = color;
          ctx.shadowBlur = skin.glowBlur * 0.65;
        }
        trace();
        ctx.restore();
      };

      const snapshot = sync?.engine.getSnapshot();
      const channels = snapshot
        ? snapshot.channels
        : [
            { id: "c1", label: "LINK 01", offsetDeg: Math.sin(timeSec) * 14, driftRateDegPerSec: 0, history: [], outOfPhase: false },
            { id: "c2", label: "LINK 02", offsetDeg: Math.cos(timeSec * 0.7) * 38, driftRateDegPerSec: 0, history: [], outOfPhase: true },
          ];
      const limitDeg = snapshot?.limitDeg ?? 30;
      const isBerserk = snapshot?.scenario === "berserk";

      // Channel waves: locked stands still, drifting slides sideways, lost/breached tangles harmonically
      channels.forEach((ch, idx) => {
        const phaseRad = (ch.offsetDeg * Math.PI) / 180;
        const absOff = Math.abs(ch.offsetDeg);
        const tangle = ch.outOfPhase
          ? Math.min(1.4, 0.35 + ((absOff - limitDeg) / 45) * 0.85 + (isBerserk ? 0.35 : 0))
          : 0;
        const color = ch.outOfPhase ? skin.alert : skin.nominal;

        const evalMain = (u: number) => {
          const theta = u * Math.PI * 2 * cycles + phaseRad;
          if (tangle <= 0.01) {
            return midY - Math.sin(theta) * amp;
          }
          // Harmonic distortion + phase-slip tangling for lost channels
          const h2 = Math.sin(theta * 2.65 + timeSec * (4.2 + idx * 0.7) + idx * 1.4) * 0.28 * tangle;
          const h3 = Math.cos(theta * 5.1 - timeSec * (6.8 + idx * 0.9)) * 0.14 * tangle;
          const jitter = Math.sin(u * 29 + timeSec * 11 + idx * 2.1) * 0.06 * tangle;
          const val = Math.max(-1.18, Math.min(1.18, Math.sin(theta) + h2 + h3 + jitter));
          return midY - val * amp;
        };

        // Secondary ghost filament splitting off tangled/lost channels
        if (tangle > 0.2) {
          drawTrace(
            (u) => {
              const theta = u * Math.PI * 2 * cycles + phaseRad * 1.18 + Math.sin(timeSec * 3.1 + idx) * 0.35;
              const split = Math.sin(theta * 1.85 - timeSec * 5.4) * 0.32 * tangle;
              return midY - Math.max(-1.15, Math.min(1.15, Math.sin(theta) - split)) * amp;
            },
            skin.alert,
            1,
            true,
            0.48
          );
        }

        drawTrace(
          evalMain,
          color,
          ch.outOfPhase ? skin.strokeWidth + 0.55 : skin.strokeWidth * 0.9,
          isMono && ch.outOfPhase,
          1
        );
      });

      // Stationary triggered reference wave drawn last on top so phase lock is unambiguous
      drawTrace(
        (u) => midY - Math.sin(u * Math.PI * 2 * cycles) * amp,
        skin.accent,
        skin.strokeWidth + 0.7,
        true
      );

      // Trigger corner HUD + trigger origin pip at (0, midY)
      ctx.fillStyle = skin.accent;
      ctx.fillRect(0, midY - 4, 4, 8);
      ctx.font = `700 9.5px ${skin.monoFont}`;
      ctx.fillText(`TRIG: REF ±0.0° · ${channels.length} CH`, 10, 16);

      ctx.fillStyle = skin.inkMuted;
      ctx.font = `9px ${skin.monoFont}`;
      ctx.fillText(`${cycles} CYCLES / DIV`, 10, h - 8);

      ctx.restore();
    };

    renderFrame(0);
    return subscribeNervClock((frame) => {
      renderFrame(frame.nowMs / 1000);
    });
  }, [skin, fx, theme, sync, height, cycles]);

  return (
    <div ref={ref} className={cx("nerv-instrument-frame", className)} {...rest}>
      <div className="nerv-instrument-head">
        <span className="nerv-chart-title">{title}</span>
        <span className="nerv-chart-sub">
          REF {sync ? sync.snapshot.refHz.toFixed(2) : "1.00"} Hz · TRIGGERED
        </span>
      </div>
      <div style={{ position: "relative" }}>
        <canvas
          ref={canvasRef}
          data-bloom="box"
          className="nerv-instrument-canvas"
          style={{ height }}
          aria-label="Reference-triggered phase oscilloscope"
        />
        {hasBreach && (
          <div className="nerv-scope-alarm-plate" role="status" data-bloom="box text">
            <span className="nerv-type-display" style={{ fontSize: "1.05rem", letterSpacing: "0.1em" }}>
              ▲ OUT OF PHASE ({outCount})
            </span>
            <span className="nerv-type-title" style={{ fontSize: "0.7rem" }}>
              位相逸脱
            </span>
          </div>
        )}
      </div>
    </div>
  );
});

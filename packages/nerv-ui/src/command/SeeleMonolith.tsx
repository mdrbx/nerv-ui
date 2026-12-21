import { forwardRef, useEffect, useRef, type HTMLAttributes } from "react";
import { subscribeNervClock, usePrefersReducedMotion } from "../clock";
import { useNervShell } from "../theme";
import { cx } from "../utils/cx";

export interface SeeleMonolithProps extends HTMLAttributes<HTMLDivElement> {
  number: string | number;
  label?: string;
  subtitle?: string;
  speaking?: boolean;
}

/**
 * Iconic SOUND ONLY council monolith with smooth 60 fps voice-cadence acoustic
 * equalizer rendered on Canvas (zero React re-renders per frame).
 */
export const SeeleMonolith = forwardRef<HTMLDivElement, SeeleMonolithProps>(
  function SeeleMonolith(
    { number, label = "SEELE", subtitle = "SOUND ONLY", speaking = false, className, ...rest },
    ref
  ) {
    const { skin, theme } = useNervShell();
    const reduced = usePrefersReducedMotion();
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const numStr = String(number).padStart(2, "0");
    const seed = Number(number) || 1;

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const bars = 11;
      const w = 96;
      const h = 30;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);

      const draw = (tSec: number) => {
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, w, h);

        const gap = 3;
        const barW = (w - gap * (bars - 1)) / bars;
        const midY = h * 0.5;
        const isLight = theme === "blueprint";

        // Baseline acoustic floor line
        ctx.fillStyle = speaking ? skin.alert : skin.grid;
        ctx.globalAlpha = speaking ? 0.35 : 0.7;
        ctx.fillRect(0, midY - 0.5, w, 1);

        // Syllabic speech cadence envelope (pauses and bursts realistically when speaking)
        const syllableEnv = speaking
          ? Math.max(
              0.15,
              0.55 +
                0.45 * Math.sin(tSec * (3.8 + (seed % 4) * 0.55) + seed * 1.3) *
                Math.cos(tSec * 1.9 + seed)
            )
          : 0;

        for (let i = 0; i < bars; i += 1) {
          const distFromCenter = Math.abs(i - (bars - 1) / 2) / ((bars - 1) / 2);
          const bell = 1 - distFromCenter * 0.65;
          let barH = 3;
          if (speaking) {
            if (reduced) {
              barH = 6 + bell * 14;
            } else {
              const wave =
                0.5 +
                0.5 * Math.sin(tSec * (11.5 + i * 1.35) + seed * 2.1 + i * 0.9) *
                Math.cos(tSec * (5.2 + (i % 3) * 1.7) + seed);
              barH = 3 + bell * syllableEnv * (6 + wave * 18);
            }
          }
          const x = i * (barW + gap);
          const y = midY - barH * 0.5;

          ctx.globalAlpha = speaking ? (isLight ? 0.92 : 0.95) : 0.35;
          ctx.fillStyle = speaking ? skin.alert : skin.inkMuted;
          ctx.fillRect(x, y, barW, barH);
        }
        ctx.restore();
      };

      draw(0);
      if (!speaking || reduced) return;
      return subscribeNervClock((frame) => draw(frame.nowMs / 1000));
    }, [speaking, reduced, skin, theme, seed]);

    return (
      <div
        ref={ref}
        data-speaking={speaking ? "true" : "false"}
        data-bloom={speaking ? "box" : undefined}
        className={cx("nerv-monolith", className)}
        {...rest}
      >
        <div className="nerv-monolith-head">
          <span className="nerv-monolith-label">{label}</span>
          <span className="nerv-monolith-rule" aria-hidden="true" />
        </div>

        <div className="nerv-monolith-core">
          <div className="nerv-monolith-num">{numStr}</div>
          <div className="nerv-monolith-sub">{subtitle}</div>
        </div>

        <canvas
          ref={canvasRef}
          className="nerv-monolith-eq-canvas"
          style={{ width: 96, height: 30 }}
          aria-hidden="true"
        />
      </div>
    );
  }
);

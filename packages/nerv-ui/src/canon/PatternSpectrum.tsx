import { forwardRef, useEffect, useRef, useState, type HTMLAttributes } from "react";
import { subscribeNervClock, usePrefersReducedMotion } from "../clock";
import { useNervShell, type NervTone } from "../theme";
import { cx } from "../utils/cx";

export type BloodTypePattern = "blue" | "orange" | "red" | "green";

export interface PatternSpectrumProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  jpLabel?: string;
  /** Detected blood-type spectral pattern classification. */
  pattern?: BloodTypePattern;
  /** Entity or target designation displayed on the classification plate. */
  designation?: string;
  /** Spectral correlation match percentage (0..100). */
  matchPct?: number;
  /** Show v1-style LIVE optical camera plaque header & -5..+5 wavelength ruler. */
  cameraPlaque?: boolean;
  /** Number of discrete spectral frequency bands (default: 28). */
  bands?: number;
  height?: number;
  animated?: boolean;
  onPatternChange?: (next: BloodTypePattern) => void;
}

const PATTERN_META: Record<
  BloodTypePattern,
  { code: string; jp: string; tone: NervTone; peakBand: number; spread: number; verdict: string }
> = {
  blue: {
    code: "PATTERN: BLUE",
    jp: "パターン青 // 使徒認定",
    tone: "info",
    peakBand: 0.24,
    spread: 0.14,
    verdict: "HOSTILE ANGEL SIGNATURE",
  },
  orange: {
    code: "PATTERN: ORANGE",
    jp: "パターン橙 // 識別保留",
    tone: "warning",
    peakBand: 0.56,
    spread: 0.22,
    verdict: "AMBIGUOUS WAVELENGTH",
  },
  red: {
    code: "PATTERN: RED",
    jp: "パターン赤 // 侵食危険",
    tone: "alert",
    peakBand: 0.78,
    spread: 0.18,
    verdict: "CORE CONTAMINATION ALERT",
  },
  green: {
    code: "PATTERN: GREEN",
    jp: "パターン緑 // 正常人類",
    tone: "nominal",
    peakBand: 0.44,
    spread: 0.26,
    verdict: "BASELINE HUMAN NOMINAL",
  },
};

/**
 * Iconic NERV Blood-Type Spectral Wavelength Analyzer ("BLOOD TYPE: BLUE // 血型解析").
 * Compares live harmonic spectral bars against the human baseline envelope,
 * includes optional LIVE camera overlay plaque, and adapts across all 5 themes.
 */
export const PatternSpectrum = forwardRef<HTMLDivElement, PatternSpectrumProps>(
  function PatternSpectrum(
    {
      title = "BLOOD TYPE ANALYSIS",
      jpLabel = "血型解析",
      pattern = "blue",
      designation = "TARGET // ENTITY-05",
      matchPct = 99.84,
      cameraPlaque = true,
      bands = 28,
      height = 240,
      animated = true,
      onPatternChange,
      className,
      ...rest
    },
    ref
  ) {
    const { skin, fx, theme, playSfx } = useNervShell();
    const reduced = usePrefersReducedMotion();
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [activeBand, setActiveBand] = useState<number | null>(null);
    const activeBandRef = useRef<number | null>(null);
    activeBandRef.current = activeBand;

    const meta = PATTERN_META[pattern];
    const bandCount = Math.max(12, Math.min(48, Math.round(bands)));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const isLight = theme === "blueprint";
      const isMono = theme === "mono";

      const patternColor =
        pattern === "blue"
          ? skin.info
          : pattern === "orange"
            ? skin.warning
            : pattern === "red"
              ? skin.alert
              : skin.nominal;

      const draw = (tSec: number) => {
        const dpr = window.devicePixelRatio || 1;
        const w = canvas.clientWidth || 520;
        const h = canvas.clientHeight || height;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.fillStyle = skin.background;
        ctx.fillRect(0, 0, w, h);

        const padL = 36;
        const padR = 14;
        const padT = 20;
        const padB = 26;
        const plotW = Math.max(40, w - padL - padR);
        const plotH = Math.max(40, h - padT - padB);

        // Background spectral graticule
        ctx.strokeStyle = skin.grid;
        ctx.lineWidth = 1;
        for (let r = 0; r <= 4; r += 1) {
          const y = padT + (plotH / 4) * r;
          ctx.beginPath();
          ctx.moveTo(padL, y);
          ctx.lineTo(padL + plotW, y);
          ctx.stroke();
        }
        for (let c = 0; c <= 10; c += 1) {
          const x = padL + (plotW / 10) * c;
          ctx.beginPath();
          ctx.moveTo(x, padT);
          ctx.lineTo(x, padT + plotH);
          ctx.stroke();
        }

        // Y-axis percentage labels
        ctx.fillStyle = skin.inkMuted;
        ctx.font = `9px ${skin.monoFont}`;
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        for (let r = 0; r <= 4; r += 1) {
          ctx.fillText(`${100 - r * 25}%`, padL - 6, padT + (plotH / 4) * r);
        }

        // Compute segmented spectral bars + human baseline envelope
        const gap = 3;
        const barW = Math.max(3, (plotW - gap * (bandCount - 1)) / bandCount);
        const segH = 5;
        const segGap = 2;
        const hoverIdx = activeBandRef.current;

        const baselinePts: Array<{ x: number; y: number }> = [];

        for (let i = 0; i < bandCount; i += 1) {
          const u = i / Math.max(1, bandCount - 1);
          const x = padL + i * (barW + gap);

          // Gaussian peak around pattern signature wavelength + harmonic side lobes
          const dPeak = (u - meta.peakBand) / meta.spread;
          const primaryPeak = Math.exp(-dPeak * dPeak * 1.4);
          const sideLobe = 0.34 * Math.exp(-Math.pow((u - (1 - meta.peakBand)) / 0.16, 2));
          const liveRipple =
            0.09 * Math.sin(tSec * 4.4 + i * 0.65) +
            0.05 * Math.cos(tSec * 7.2 - i * 1.15);
          const amp = Math.max(0.08, Math.min(0.98, primaryPeak * 0.86 + sideLobe + liveRipple));

          // Human baseline reference curve
          const baseVal =
            0.44 * Math.exp(-Math.pow((u - 0.48) / 0.28, 2)) +
            0.12 * Math.sin(u * Math.PI * 3 + 0.5);
          baselinePts.push({
            x: x + barW * 0.5,
            y: padT + plotH * (1 - Math.max(0.06, baseVal)),
          });

          const totalBarH = amp * plotH;
          const segCount = Math.max(1, Math.floor(totalBarH / (segH + segGap)));
          const isHot = hoverIdx === i;

          for (let s = 0; s < segCount; s += 1) {
            const sy = padT + plotH - (s + 1) * (segH + segGap) + segGap;
            if (sy < padT) break;
            const frac = s / Math.max(1, Math.floor(plotH / (segH + segGap)));
            const isPeakCap = s === segCount - 1;

            ctx.fillStyle = isHot
              ? skin.accent
              : isPeakCap
                ? skin.ink
                : frac > 0.72 && pattern !== "green"
                  ? skin.alert
                  : patternColor;
            ctx.globalAlpha = isHot ? 1 : isPeakCap ? 0.95 : isLight ? 0.84 : 0.45 + frac * 0.52;
            ctx.fillRect(x, sy, barW, segH);
          }

          // Top peak-hold tick
          const holdY = Math.max(padT + 2, padT + plotH - totalBarH - 4);
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = isHot ? skin.accent : patternColor;
          ctx.fillRect(x, holdY, barW, 1.8);
        }

        // Human baseline reference dashed trace
        ctx.save();
        ctx.globalAlpha = isLight ? 0.68 : 0.72;
        ctx.strokeStyle = isMono ? skin.ink : skin.accent;
        ctx.lineWidth = 1.35;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        baselinePts.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
        ctx.restore();

        // Crisp -5..+5 wavelength calibration bottom rail
        ctx.globalAlpha = 1;
        ctx.fillStyle = skin.axis;
        ctx.fillRect(padL, padT + plotH, plotW, 1.8);
        ctx.fillStyle = skin.inkMuted;
        ctx.font = `700 8.5px ${skin.monoFont}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        for (let k = -5; k <= 5; k += 1) {
          const tx = padL + ((k + 5) / 10) * plotW;
          ctx.fillRect(tx - 0.5, padT + plotH + 1.5, 1, k === 0 ? 6 : 3.5);
          ctx.fillText(k > 0 ? `+${k}` : `${k}`, tx, padT + plotH + 9);
        }

        // Scanning optical wavelength cursor
        if (!reduced && animated) {
          const sweepX = padL + ((tSec * 0.22) % 1) * plotW;
          ctx.strokeStyle = patternColor;
          ctx.globalAlpha = !isLight && fx !== "off" ? 0.48 : 0.28;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(sweepX, padT);
          ctx.lineTo(sweepX, padT + plotH);
          ctx.stroke();
        }

        ctx.restore();
      };

      draw(0);
      if (!animated || reduced) return;
      return subscribeNervClock((frame) => draw(frame.nowMs / 1000));
    }, [skin, fx, theme, pattern, meta, bandCount, height, animated, reduced]);

    return (
      <div
        ref={ref}
        data-tone={meta.tone}
        data-pattern={pattern}
        className={cx("nerv-instrument-frame nerv-pattern-spectrum", className)}
        {...rest}
      >
        <div className="nerv-instrument-head">
          <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
            {cameraPlaque && (
              <span className="nerv-canon-live-pill">
                <span className="nerv-blink" aria-hidden="true">●</span> LIVE
              </span>
            )}
            <span className="nerv-chart-title">{title}</span>
            <span className="nerv-chart-jp">{jpLabel}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
            <span className="nerv-chart-sub">{designation}</span>
            <span className="nerv-chart-pill" data-tone={meta.tone}>
              {meta.code}
            </span>
          </div>
        </div>

        <div className="nerv-pattern-body">
          <div className="nerv-pattern-stage">
            <canvas
              ref={canvasRef}
              data-bloom="box"
              className="nerv-instrument-canvas"
              style={{ height, cursor: "crosshair" }}
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const u = (e.clientX - rect.left - 36) / Math.max(1, rect.width - 50);
                const idx = Math.floor(u * bandCount);
                setActiveBand(idx >= 0 && idx < bandCount ? idx : null);
              }}
              onPointerLeave={() => setActiveBand(null)}
              onClick={() => playSfx(pattern === "green" ? "confirm" : "lockOn")}
              aria-label={`${title}: ${meta.code} (${matchPct}% match)`}
            />
          </div>

          {/* Iconic Broadcast Verdict & Correlation Sidebar */}
          <div className="nerv-pattern-plate" data-tone={meta.tone} data-bloom="box text">
            <div className="nerv-pattern-plate-kicker">{meta.jp}</div>
            <div className="nerv-pattern-plate-code">{meta.code}</div>
            <div className="nerv-pattern-plate-match">
              <span>CORRELATION</span>
              <strong>{matchPct.toFixed(2)}%</strong>
            </div>
            <div className="nerv-pattern-plate-verdict">{meta.verdict}</div>
            {activeBand !== null && (
              <div className="nerv-pattern-plate-band">
                BAND #{String(activeBand + 1).padStart(2, "0")} · λ {Math.round(380 + (activeBand / (bandCount - 1)) * 380)}nm
              </div>
            )}
            {onPatternChange && (
              <div className="nerv-pattern-switches">
                {(["blue", "orange", "red", "green"] as BloodTypePattern[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    data-active={pattern === p}
                    className="nerv-pattern-switch-btn"
                    onClick={() => {
                      playSfx(p === "red" || p === "blue" ? "alert" : "select");
                      onPatternChange(p);
                    }}
                  >
                    {p.toUpperCase()}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
);

import { forwardRef, useEffect, useRef, type HTMLAttributes } from "react";
import { subscribeNervClock, usePrefersReducedMotion } from "../clock";
import { useNervShell, type NervTone } from "../theme";
import { cx } from "../utils/cx";

export type SealingGlyphVariant = "strip" | "pillar" | "ring";

export interface SealingGlyphsProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  jpLabel?: string;
  /** Visual geometry: "strip" (warding tape), "pillar" (Angel-Sealing Hex Pillars), or "ring" (DSS Choker prism). */
  variant?: SealingGlyphVariant;
  /** Whether the red containment warding surge is energized (default: true). */
  sealed?: boolean;
  /** Number of monolithic pillars rendered in "pillar" variant (default: 4). */
  pillarCount?: number;
  tone?: NervTone;
  height?: number;
  animated?: boolean;
}

/**
 * Deterministic labyrinthine calligraphic seal glyph renderer inspired by Hideaki Anno's
 * Angel-Sealing Hex Glyphs (使徒封印用呪詛文様) in Rebuild 2.22 / 3.33 / 3.0+1.01.
 */
function drawSealingGlyphCell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  seed: number,
  strokeColor: string,
  alpha: number,
  lineWidth: number
) {
  const pad = size * 0.14;
  const inner = size - pad * 2;
  const step = inner / 3;
  const x0 = x + pad;
  const y0 = y + pad;

  ctx.save();
  ctx.strokeStyle = strokeColor;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "square";
  ctx.lineJoin = "miter";

  // Outer broken square frame with labyrinthine openings determined by seed
  const mask = (seed * 73 + 19) % 16;
  ctx.beginPath();
  // Top edge
  if ((mask & 1) === 0) {
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + inner, y0);
  } else {
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + step, y0);
    ctx.moveTo(x0 + step * 2, y0);
    ctx.lineTo(x0 + inner, y0);
  }
  // Right edge
  if ((mask & 2) === 0) {
    ctx.moveTo(x0 + inner, y0);
    ctx.lineTo(x0 + inner, y0 + inner);
  } else {
    ctx.moveTo(x0 + inner, y0);
    ctx.lineTo(x0 + inner, y0 + step * 2);
  }
  // Bottom edge
  if ((mask & 4) === 0) {
    ctx.moveTo(x0, y0 + inner);
    ctx.lineTo(x0 + inner, y0 + inner);
  } else {
    ctx.moveTo(x0 + step, y0 + inner);
    ctx.lineTo(x0 + inner, y0 + inner);
  }
  // Left edge
  if ((mask & 8) === 0) {
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0, y0 + inner);
  } else {
    ctx.moveTo(x0, y0 + step);
    ctx.lineTo(x0, y0 + inner);
  }

  // Inner labyrinthine spiral / hook strokes (6 distinct calligraphic motifs)
  const motif = seed % 6;
  if (motif === 0) {
    ctx.moveTo(x0 + step, y0);
    ctx.lineTo(x0 + step, y0 + step * 2);
    ctx.lineTo(x0 + step * 2, y0 + step * 2);
    ctx.lineTo(x0 + step * 2, y0 + step);
  } else if (motif === 1) {
    ctx.moveTo(x0, y0 + step);
    ctx.lineTo(x0 + step * 2, y0 + step);
    ctx.lineTo(x0 + step * 2, y0 + step * 2);
    ctx.moveTo(x0 + step, y0 + step * 2);
    ctx.lineTo(x0 + step, y0 + inner);
  } else if (motif === 2) {
    ctx.moveTo(x0 + step, y0 + step);
    ctx.lineTo(x0 + step * 2, y0 + step);
    ctx.lineTo(x0 + step * 2, y0 + inner);
    ctx.moveTo(x0 + step, y0 + step);
    ctx.lineTo(x0 + step, y0 + step * 2);
  } else if (motif === 3) {
    ctx.moveTo(x0 + step * 2, y0);
    ctx.lineTo(x0 + step * 2, y0 + step);
    ctx.lineTo(x0 + step, y0 + step);
    ctx.lineTo(x0 + step, y0 + step * 2);
    ctx.lineTo(x0 + inner, y0 + step * 2);
  } else if (motif === 4) {
    ctx.moveTo(x0 + step, y0 + step);
    ctx.lineTo(x0 + inner, y0 + step);
    ctx.moveTo(x0, y0 + step * 2);
    ctx.lineTo(x0 + step * 2, y0 + step * 2);
    ctx.moveTo(x0 + step, y0 + step);
    ctx.lineTo(x0 + step, y0 + step * 2);
  } else {
    ctx.moveTo(x0 + step, y0);
    ctx.lineTo(x0 + step, y0 + step);
    ctx.lineTo(x0 + step * 2, y0 + step);
    ctx.moveTo(x0 + step, y0 + step * 2);
    ctx.lineTo(x0 + step * 2, y0 + step * 2);
    ctx.lineTo(x0 + step * 2, y0 + inner);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Rebuild of Evangelion Angel-Sealing Hex Glyphs (使徒封印用呪詛文様),
 * Monolithic Hex Pillars (呪詛柱), and Holographic DSS Choker Sealing Ring.
 */
export const SealingGlyphs = forwardRef<HTMLDivElement, SealingGlyphsProps>(
  function SealingGlyphs(
    {
      title = "ANGEL-SEALING HEX GLYPHS",
      jpLabel = "使徒封印用呪詛文様",
      variant = "pillar",
      sealed = true,
      pillarCount = 4,
      tone = "alert",
      height,
      animated = true,
      className,
      ...rest
    },
    ref
  ) {
    const { skin, theme } = useNervShell();
    const reduced = usePrefersReducedMotion();
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const resolvedHeight = height ?? (variant === "strip" ? 86 : 250);
    const activeTone: NervTone = sealed ? tone : "nominal";

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const isLight = theme === "blueprint";
      const glowColor =
        activeTone === "alert"
          ? skin.alert
          : activeTone === "info"
            ? skin.info
            : activeTone === "nominal"
              ? skin.nominal
              : skin.accent;
      const baseGlyphColor = isLight ? skin.inkMuted : skin.axis;

      const draw = (tSec: number) => {
        const dpr = window.devicePixelRatio || 1;
        const w = canvas.clientWidth || 520;
        const h = canvas.clientHeight || resolvedHeight;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.fillStyle = skin.background;
        ctx.fillRect(0, 0, w, h);

        if (variant === "strip") {
          // Horizontal containment seal strip with travelling crimson pulse wave
          const cellSize = Math.max(24, Math.min(34, h * 0.42));
          const rows = Math.max(1, Math.floor((h - 14) / cellSize));
          const cols = Math.ceil(w / cellSize) + 1;
          const startY = (h - rows * cellSize) * 0.5;
          const wavePos = ((tSec * 4.5) % (cols + 6)) - 3;

          // Framing containment hairlines
          ctx.strokeStyle = glowColor;
          ctx.globalAlpha = 0.55;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, 5); ctx.lineTo(w, 5);
          ctx.moveTo(0, h - 5); ctx.lineTo(w, h - 5);
          ctx.stroke();

          for (let r = 0; r < rows; r += 1) {
            for (let c = 0; c < cols; c += 1) {
              const gx = c * cellSize;
              const gy = startY + r * cellSize;
              const dist = Math.abs(c - wavePos);
              const energy = sealed ? Math.max(0, 1 - dist / 3.2) : 0;
              const col = energy > 0.15 ? glowColor : baseGlyphColor;
              const alpha = energy > 0.15 ? 0.35 + energy * 0.65 : isLight ? 0.36 : 0.42;
              drawSealingGlyphCell(ctx, gx, gy, cellSize, c * 7 + r * 13 + 3, col, alpha, 1.3 + energy * 0.8);
            }
          }
        } else if (variant === "pillar") {
          // Monolithic Angel-Sealing Hex Pillars with ascending glowing energy rings
          const count = Math.max(2, Math.min(6, Math.round(pillarCount)));
          const marginX = 28;
          const gap = 18;
          const pillarW = Math.min(92, (w - marginX * 2 - gap * (count - 1)) / count);
          const totalW = count * pillarW + (count - 1) * gap;
          const startX = (w - totalW) * 0.5;
          const cellSize = Math.max(16, Math.floor((pillarW - 10) / 3));
          const glyphCols = Math.max(2, Math.floor((pillarW - 8) / cellSize));
          const glyphRows = Math.max(4, Math.floor((h - 32) / cellSize));

          // Floor ley-line axis
          ctx.strokeStyle = glowColor;
          ctx.globalAlpha = 0.35;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(12, h - 14);
          ctx.lineTo(w - 12, h - 14);
          ctx.stroke();

          for (let p = 0; p < count; p += 1) {
            const px = startX + p * (pillarW + gap);
            const py = 12;
            const ph = h - 28;

            // Monolithic dark column body
            ctx.fillStyle = isLight ? "rgba(14, 34, 64, 0.08)" : "rgba(16, 12, 14, 0.92)";
            ctx.fillRect(px, py, pillarW, ph);
            ctx.strokeStyle = sealed ? glowColor : skin.axis;
            ctx.globalAlpha = sealed ? 0.72 : 0.4;
            ctx.lineWidth = 1.4;
            ctx.strokeRect(px + 0.5, py + 0.5, pillarW - 1, ph - 1);

            // Ascending ring scan position along this pillar
            const ringRow = glyphRows - ((tSec * 2.8 + p * 1.4) % (glyphRows + 2));

            const innerStartX = px + (pillarW - glyphCols * cellSize) * 0.5;
            const innerStartY = py + (ph - glyphRows * cellSize) * 0.5;

            for (let r = 0; r < glyphRows; r += 1) {
              const dist = Math.abs(r - ringRow);
              const surge = sealed ? Math.max(0, 1 - dist / 1.9) : 0;
              for (let c = 0; c < glyphCols; c += 1) {
                const gx = innerStartX + c * cellSize;
                const gy = innerStartY + r * cellSize;
                const col = surge > 0.12 ? glowColor : baseGlyphColor;
                const alpha = surge > 0.12 ? 0.38 + surge * 0.62 : isLight ? 0.32 : 0.38;
                drawSealingGlyphCell(ctx, gx, gy, cellSize, p * 31 + r * 11 + c * 5, col, alpha, 1.15 + surge * 0.85);
              }
            }

            // Pillar index code at base
            ctx.globalAlpha = 0.85;
            ctx.fillStyle = sealed ? glowColor : skin.inkMuted;
            ctx.font = `700 8.5px ${skin.monoFont}`;
            ctx.textAlign = "center";
            ctx.fillText(`PILLAR-0${p + 1}`, px + pillarW * 0.5, h - 4);
          }
        } else {
          // Rotating Holographic DSS Choker Sealing Ring
          const cx0 = w * 0.5;
          const cy0 = h * 0.5;
          const outerR = Math.min(w, h) * 0.41;
          const innerR = outerR * 0.62;
          const spin = tSec * (sealed ? 0.45 : 0.12);

          // Concentric holographic containment tracks
          ctx.strokeStyle = glowColor;
          ctx.globalAlpha = 0.5;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(cx0, cy0, outerR, 0, Math.PI * 2);
          ctx.stroke();

          ctx.globalAlpha = 0.32;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.arc(cx0, cy0, innerR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // 16 rotating calligraphic glyph tablets around the perimeter
          const ringGlyphs = 16;
          const glyphR = (outerR + innerR) * 0.5;
          const glyphSize = Math.max(14, Math.min(24, (outerR - innerR) * 0.82));

          for (let i = 0; i < ringGlyphs; i += 1) {
            const ang = (i / ringGlyphs) * Math.PI * 2 + spin;
            const gx = cx0 + Math.cos(ang) * glyphR;
            const gy = cy0 + Math.sin(ang) * glyphR;
            const pulse = sealed ? 0.5 + 0.5 * Math.sin(tSec * 4.2 - i * 0.65) : 0;

            ctx.save();
            ctx.translate(gx, gy);
            ctx.rotate(ang + Math.PI * 0.5);
            drawSealingGlyphCell(
              ctx,
              -glyphSize * 0.5,
              -glyphSize * 0.5,
              glyphSize,
              i * 17 + 5,
              pulse > 0.35 ? glowColor : baseGlyphColor,
              pulse > 0.35 ? 0.45 + pulse * 0.55 : 0.4,
              1.25
            );
            ctx.restore();
          }

          // Center DSS Choker hexagonal prism readout
          ctx.strokeStyle = glowColor;
          ctx.globalAlpha = 0.85;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          for (let i = 0; i < 6; i += 1) {
            const a = (Math.PI / 3) * i - Math.PI / 6 - spin * 1.4;
            const vx = cx0 + Math.cos(a) * (innerR * 0.58);
            const vy = cy0 + Math.sin(a) * (innerR * 0.58);
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
          ctx.stroke();

          ctx.fillStyle = glowColor;
          ctx.globalAlpha = 0.95;
          ctx.font = `700 10px ${skin.monoFont}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(sealed ? "DSS // ARMED" : "DSS // SAFE", cx0, cy0 - 5);
          ctx.fillStyle = skin.inkMuted;
          ctx.font = `8px ${skin.monoFont}`;
          ctx.fillText(sealed ? "SUPPRESSION ON" : "STANDBY", cx0, cy0 + 8);
        }

        ctx.restore();
      };

      draw(0);
      if (!animated || reduced) return;
      return subscribeNervClock((frame) => draw(frame.nowMs / 1000));
    }, [skin, theme, variant, sealed, pillarCount, activeTone, resolvedHeight, animated, reduced]);

    return (
      <div
        ref={ref}
        data-tone={activeTone}
        data-variant={variant}
        className={cx("nerv-instrument-frame nerv-sealing-frame", className)}
        {...rest}
      >
        <div className="nerv-instrument-head">
          <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
            <span className="nerv-chart-title">{title}</span>
            <span className="nerv-chart-jp">{jpLabel}</span>
          </div>
          <span className="nerv-chart-pill" data-tone={activeTone}>
            {sealed ? "▲ WARD SEALED" : "● SEAL DISENGAGED"}
          </span>
        </div>

        <canvas
          ref={canvasRef}
          data-bloom="box"
          className="nerv-instrument-canvas"
          style={{ height: resolvedHeight }}
          aria-label={`${title} (${variant}, ${sealed ? "sealed" : "disengaged"})`}
        />
      </div>
    );
  }
);

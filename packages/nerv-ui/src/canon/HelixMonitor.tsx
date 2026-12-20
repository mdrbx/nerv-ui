import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { subscribeNervClock, usePrefersReducedMotion } from "../clock";
import { useNervShell } from "../theme";
import { cx } from "../utils/cx";

export interface HelixMonitorProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  jpLabel?: string;
  /** Genetic/neural synchronization match ratio (0..100). */
  syncRatio?: number;
  /** Contamination ratio (0..1) turning affected base-pair rungs alert crimson. */
  contamination?: number;
  /** Number of rendered base-pair rungs along the helix (default: 26). */
  basePairs?: number;
  height?: number;
  animated?: boolean;
}

const CODON_PAIRS = ["A-T", "G-C", "C-G", "T-A"];

/**
 * 3D Perspective-Projected Rotating A10 Nerve / DNA Double Helix Monitor
 * ("A10 NERVE // DNA HELIX"). Depth-sorted z-shaded backbones and base-pair
 * rungs respond dynamically to syncRatio and contamination level.
 */
export const HelixMonitor = forwardRef<HTMLDivElement, HelixMonitorProps>(
  function HelixMonitor(
    {
      title = "A10 NERVE // DNA HELIX",
      jpLabel = "神経螺旋解析",
      syncRatio = 94.2,
      contamination = 0.08,
      basePairs = 26,
      height = 240,
      animated = true,
      className,
      ...rest
    },
    ref
  ) {
    const { skin, theme } = useNervShell();
    const reduced = usePrefersReducedMotion();
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [hoveredPair, setHoveredPair] = useState<number | null>(null);
    const hoveredRef = useRef<number | null>(null);
    hoveredRef.current = hoveredPair;

    const pairCount = Math.max(12, Math.min(40, Math.round(basePairs)));
    const tone =
      contamination > 0.35 || syncRatio < 50
        ? "alert"
        : contamination > 0.12 || syncRatio < 75
          ? "warning"
          : "nominal";

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const isLight = theme === "blueprint";

      const draw = (tSec: number) => {
        const dpr = window.devicePixelRatio || 1;
        const w = canvas.clientWidth || 540;
        const h = canvas.clientHeight || height;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.fillStyle = skin.background;
        ctx.fillRect(0, 0, w, h);

        const padX = 28;
        const spanW = Math.max(40, w - padX * 2);
        const midY = h * 0.5;
        const ampY = h * 0.34;

        // Precision optical graticule + center reference rail
        ctx.strokeStyle = skin.grid;
        ctx.lineWidth = 1;
        for (let r = 1; r < 4; r += 1) {
          const y = (h / 4) * r;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
        ctx.strokeStyle = skin.axis;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.moveTo(padX, midY);
        ctx.lineTo(w - padX, midY);
        ctx.stroke();
        ctx.globalAlpha = 1;

        const spin = tSec * 1.35;
        const cycles = 2.15;
        const hotIdx = hoveredRef.current;

        interface PairNode {
          idx: number;
          x: number;
          yA: number;
          yB: number;
          zA: number;
          zB: number;
          contaminated: boolean;
        }

        const pairs: PairNode[] = [];
        for (let i = 0; i < pairCount; i += 1) {
          const u = i / (pairCount - 1);
          const x = padX + u * spanW;
          const theta = u * Math.PI * 2 * cycles + spin;
          const yA = midY + Math.sin(theta) * ampY;
          const zA = Math.cos(theta); // -1..+1
          const yB = midY + Math.sin(theta + Math.PI) * ampY;
          const zB = Math.cos(theta + Math.PI);
          const hash = ((Math.sin(i * 91.7 + 1.3) * 43758.5453) % 1 + 1) % 1;
          pairs.push({
            idx: i,
            x,
            yA,
            yB,
            zA,
            zB,
            contaminated: hash < contamination,
          });
        }

        // Draw back-to-front sorted base-pair rungs so 3D depth occlusion reads cleanly
        const sortedRungs = [...pairs].sort((a, b) => Math.abs(b.zA) - Math.abs(a.zA));
        for (const p of sortedRungs) {
          const depthFactor = 0.4 + (1 - Math.abs(p.zA)) * 0.6;
          const isHot = hotIdx === p.idx;
          const rungCol = isHot
            ? skin.accent
            : p.contaminated
              ? skin.alert
              : skin.nominal;

          ctx.save();
          ctx.strokeStyle = rungCol;
          ctx.globalAlpha = isHot ? 1 : (isLight ? 0.65 : 0.48) * depthFactor + 0.25;
          ctx.lineWidth = isHot ? 2.4 : p.contaminated ? 1.8 : 1.25;
          ctx.beginPath();
          ctx.moveTo(p.x, p.yA);
          ctx.lineTo(p.x, p.yB);
          ctx.stroke();

          // Center hydrogen bond pip
          ctx.fillStyle = rungCol;
          ctx.fillRect(p.x - 1.5, (p.yA + p.yB) * 0.5 - 1.5, 3, 3);
          ctx.restore();
        }

        // Draw twin perspective-shaded sugar-phosphate backbones
        const drawBackbone = (strand: "A" | "B", color: string) => {
          for (let i = 0; i < pairs.length - 1; i += 1) {
            const p0 = pairs[i]!;
            const p1 = pairs[i + 1]!;
            const y0 = strand === "A" ? p0.yA : p0.yB;
            const y1 = strand === "A" ? p1.yA : p1.yB;
            const zMid = ((strand === "A" ? p0.zA + p1.zA : p0.zB + p1.zB) * 0.5 + 1) * 0.5; // 0=back, 1=front

            ctx.save();
            ctx.strokeStyle = color;
            ctx.globalAlpha = isLight ? 0.35 + zMid * 0.62 : 0.24 + zMid * 0.74;
            ctx.lineWidth = 1.2 + zMid * 1.9;
            ctx.beginPath();
            ctx.moveTo(p0.x, y0);
            ctx.lineTo(p1.x, y1);
            ctx.stroke();
            ctx.restore();
          }

          // Nucleotide bead markers on each rung terminus
          for (const p of pairs) {
            const y = strand === "A" ? p.yA : p.yB;
            const z = ((strand === "A" ? p.zA : p.zB) + 1) * 0.5;
            ctx.save();
            ctx.fillStyle = p.contaminated ? skin.alert : color;
            ctx.globalAlpha = 0.35 + z * 0.65;
            ctx.beginPath();
            ctx.arc(p.x, y, 2 + z * 2.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        };

        drawBackbone("A", skin.info);
        drawBackbone("B", skin.accent);

        // Hover codon inspection badge
        if (hotIdx !== null && pairs[hotIdx]) {
          const p = pairs[hotIdx]!;
          const codon = CODON_PAIRS[hotIdx % CODON_PAIRS.length]!;
          const tag = `LOCUS A10-${String(hotIdx + 1).padStart(3, "0")} · ${codon} · ${p.contaminated ? "ANOMALY" : "LOCKED"}`;
          ctx.font = `700 9.5px ${skin.monoFont}`;
          const tw = ctx.measureText(tag).width + 12;
          const bx = Math.min(w - tw - 8, Math.max(8, p.x - tw / 2));
          ctx.fillStyle = skin.background;
          ctx.fillRect(bx, 8, tw, 17);
          ctx.strokeStyle = p.contaminated ? skin.alert : skin.accent;
          ctx.lineWidth = 1;
          ctx.strokeRect(bx + 0.5, 8.5, tw - 1, 16);
          ctx.fillStyle = p.contaminated ? skin.alert : skin.accent;
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(tag, bx + 6, 17);
        }

        ctx.restore();
      };

      draw(0);
      if (!animated || reduced) return;
      return subscribeNervClock((frame) => draw(frame.nowMs / 1000));
    }, [skin, theme, contamination, pairCount, height, animated, reduced]);

    const handleMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const u = (e.clientX - rect.left - 28) / Math.max(1, rect.width - 56);
      const idx = Math.round(u * (pairCount - 1));
      setHoveredPair(idx >= 0 && idx < pairCount ? idx : null);
    };

    return (
      <div ref={ref} data-tone={tone} className={cx("nerv-instrument-frame", className)} {...rest}>
        <div className="nerv-instrument-head">
          <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
            <span className="nerv-chart-title">{title}</span>
            <span className="nerv-chart-jp">{jpLabel}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <span className="nerv-chart-sub">
              SYNC {syncRatio.toFixed(1)}% · MUTATION {Math.round(contamination * 100)}%
            </span>
            <span className="nerv-chart-pill" data-tone={tone}>
              {contamination > 0.25 ? "▲ ANOMALY" : "● SEQUENCE OK"}
            </span>
          </div>
        </div>

        <canvas
          ref={canvasRef}
          data-bloom="box"
          className="nerv-instrument-canvas"
          style={{ height, cursor: "crosshair" }}
          onPointerMove={handleMove}
          onPointerLeave={() => setHoveredPair(null)}
          aria-label={`${title} (${syncRatio.toFixed(1)}% sync)`}
        />
      </div>
    );
  }
);

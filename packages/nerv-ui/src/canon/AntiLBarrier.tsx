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
import { Button } from "../components/Button";
import { cx } from "../utils/cx";

export interface AntiLBarrierProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  jpLabel?: string;
  sectorLabel?: string;
  /** Controlled purification progress 0..100 (omit for interactive animated progression). */
  progress?: number;
  /** Operational window duration in seconds (default: 720 = Rebuild 3.0+1.0 Paris Op). */
  windowSeconds?: number;
  height?: number;
  interactive?: boolean;
}

interface PillarNode {
  nx: number;
  ny: number;
  bornProgress: number;
}

function drawMiniHex(ctx: CanvasRenderingContext2D, cx0: number, cy0: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    const x = cx0 + r * Math.cos(a);
    const y = cy0 + r * Math.sin(a);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/**
 * Rebuild 3.0+1.01 Paris Operation Anti-L System Purification Radar ("ANTI-L SYSTEM // 封印柱").
 * Visualizes an expanding hexagonal purification wave reclaiming crimson Core-ized terrain
 * into WILLE cyan/emerald safe space with click-to-deploy auxiliary sealing pillars.
 */
export const AntiLBarrier = forwardRef<HTMLDivElement, AntiLBarrierProps>(
  function AntiLBarrier(
    {
      title = "ANTI-L SYSTEM // RESTORATION",
      jpLabel = "封印柱展開",
      sectorLabel = "EURO-NERV PARIS // 720s WINDOW",
      progress: controlledProgress,
      windowSeconds = 720,
      height = 290,
      interactive = true,
      className,
      ...rest
    },
    ref
  ) {
    const { skin, theme, playSfx } = useNervShell();
    const reduced = usePrefersReducedMotion();
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [running, setRunning] = useState(true);
    const [internalProgress, setInternalProgress] = useState(54);
    const progressRef = useRef(controlledProgress ?? 54);
    const pillarsRef = useRef<PillarNode[]>([{ nx: 0.5, ny: 0.5, bornProgress: 0 }]);

    const effProgress = Math.max(0, Math.min(100, controlledProgress ?? internalProgress));
    progressRef.current = effProgress;

    const remainingSec = Math.max(0, Math.round(windowSeconds * (1 - effProgress / 100)));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const isLight = theme === "blueprint";
      let lastReactSync = 0;

      const draw = (tSec: number, dtMs: number) => {
        if (controlledProgress === undefined && running && !reduced) {
          const next = progressRef.current >= 100 ? 100 : Math.min(100, progressRef.current + (dtMs / 1000) * 5.2);
          progressRef.current = next;
          if (tSec * 1000 - lastReactSync >= 120) {
            lastReactSync = tSec * 1000;
            setInternalProgress(Math.round(next));
          }
        }

        const dpr = window.devicePixelRatio || 1;
        const w = canvas.clientWidth || 560;
        const h = canvas.clientHeight || height;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.fillStyle = skin.background;
        ctx.fillRect(0, 0, w, h);

        const pNorm = progressRef.current / 100;
        const maxRadius = Math.hypot(w * 0.55, h * 0.55);
        const r = 13;
        const hexW = Math.sqrt(3) * r;
        const hexH = 1.5 * r;
        const cols = Math.ceil(w / hexW) + 2;
        const rows = Math.ceil(h / hexH) + 2;

        const pillars = pillarsRef.current;

        // Hexagonal terrain field: crimson Core-ized outer zones vs purified cyan/emerald WILLE interior
        for (let row = -1; row < rows; row += 1) {
          for (let col = -1; col < cols; col += 1) {
            const cx0 = col * hexW + (row % 2 === 0 ? 0 : hexW * 0.5);
            const cy0 = row * hexH;

            let purified = false;
            let onWaveFront = false;

            for (const pil of pillars) {
              const px = pil.nx * w;
              const py = pil.ny * h;
              const dist = Math.hypot(cx0 - px, cy0 - py);
              const waveR = Math.max(0, (pNorm - pil.bornProgress * 0.4) * maxRadius);
              if (dist <= waveR) {
                purified = true;
              }
              if (Math.abs(dist - waveR) < 16) {
                onWaveFront = true;
              }
            }

            drawMiniHex(ctx, cx0, cy0, r - 1);
            if (onWaveFront) {
              ctx.fillStyle = skin.info;
              ctx.globalAlpha = isLight ? 0.36 : 0.44;
              ctx.fill();
              ctx.strokeStyle = skin.nominal;
              ctx.globalAlpha = 0.95;
              ctx.lineWidth = 1.4;
              ctx.stroke();
            } else if (purified) {
              ctx.fillStyle = skin.nominal;
              ctx.globalAlpha = isLight ? 0.08 : 0.1;
              ctx.fill();
              ctx.strokeStyle = skin.info;
              ctx.globalAlpha = isLight ? 0.32 : 0.34;
              ctx.lineWidth = 0.85;
              ctx.stroke();
            } else {
              // Core-ized red L-field terrain
              const jitter = 0.5 + 0.5 * Math.sin(col * 3.1 + row * 2.7 + tSec * 1.4);
              ctx.fillStyle = skin.alert;
              ctx.globalAlpha = isLight ? 0.12 + jitter * 0.08 : 0.14 + jitter * 0.14;
              ctx.fill();
              ctx.strokeStyle = skin.alert;
              ctx.globalAlpha = isLight ? 0.28 : 0.36;
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          }
        }

        // Concentric range rings & sealing pillar beacons
        ctx.globalAlpha = 1;
        for (const pil of pillars) {
          const px = pil.nx * w;
          const py = pil.ny * h;
          const waveR = Math.max(0, (pNorm - pil.bornProgress * 0.4) * maxRadius);

          ctx.strokeStyle = skin.info;
          ctx.globalAlpha = 0.78;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(px, py, waveR, 0, Math.PI * 2);
          ctx.stroke();

          // Pillar core icon
          ctx.globalAlpha = 1;
          ctx.fillStyle = skin.nominal;
          ctx.fillRect(px - 4, py - 4, 8, 8);
          ctx.strokeStyle = skin.info;
          ctx.lineWidth = 1.4;
          ctx.strokeRect(px - 8, py - 8, 16, 16);
        }

        // Rotating primary sweep arm
        const mainX = w * 0.5;
        const mainY = h * 0.5;
        const sweepAng = tSec * 0.9;
        ctx.strokeStyle = skin.info;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(mainX, mainY);
        ctx.lineTo(mainX + Math.cos(sweepAng) * maxRadius * 0.75, mainY + Math.sin(sweepAng) * maxRadius * 0.75);
        ctx.stroke();

        // Corner calibration labels
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = skin.ink;
        ctx.font = `700 9.5px ${skin.monoFont}`;
        ctx.fillText(`PURIFIED ${Math.round(progressRef.current)}% · PILLARS: ${pillars.length}`, 12, 18);
        ctx.fillStyle = skin.alert;
        ctx.fillText(`L-FIELD DENSITY ${Math.max(0, 100 - Math.round(progressRef.current))}%`, 12, h - 10);

        ctx.restore();
      };

      draw(0, 0);
      if (reduced) return;
      return subscribeNervClock((frame) => draw(frame.nowMs / 1000, frame.deltaMs));
    }, [skin, theme, controlledProgress, running, height, reduced]);

    const handleDeployPillar = (e: ReactPointerEvent<HTMLCanvasElement>) => {
      if (!interactive) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
      pillarsRef.current = [
        ...pillarsRef.current.slice(-4),
        { nx, ny, bornProgress: Math.max(0, progressRef.current / 100 - 0.18) },
      ];
      playSfx("lockOn");
    };

    const handleReset = () => {
      pillarsRef.current = [{ nx: 0.5, ny: 0.5, bornProgress: 0 }];
      progressRef.current = 12;
      setInternalProgress(12);
      setRunning(true);
      playSfx("confirm");
    };

    return (
      <div ref={ref} className={cx("nerv-instrument-frame nerv-antil-frame", className)} {...rest}>
        <div className="nerv-instrument-head">
          <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
            <span className="nerv-chart-title">{title}</span>
            <span className="nerv-chart-jp">{jpLabel}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
            <span className="nerv-chart-sub">{sectorLabel}</span>
            <span className="nerv-chart-pill" data-tone={effProgress >= 95 ? "nominal" : "info"}>
              T-{String(remainingSec).padStart(3, "0")}s · {effProgress}%
            </span>
          </div>
        </div>

        <canvas
          ref={canvasRef}
          data-bloom="box"
          className="nerv-instrument-canvas"
          style={{ height, cursor: interactive ? "crosshair" : undefined }}
          onPointerDown={handleDeployPillar}
          aria-label={`${title}: ${effProgress}% purified`}
        />

        {interactive && controlledProgress === undefined && (
          <div className="nerv-countdown-controls">
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
              <Button size="sm" variant="primary" onClick={() => setRunning((r) => !r)}>
                {running ? "HOLD WAVE" : "RESUME PURIFICATION"}
              </Button>
              <Button size="sm" variant="ghost" onClick={handleReset}>
                RESET L-FIELD
              </Button>
            </div>
            <span className="nerv-type-mono" style={{ fontSize: "0.625rem", color: "var(--nerv-ink-muted)" }}>
              CLICK MAP TO DEPLOY SEALING PILLAR
            </span>
          </div>
        )}
      </div>
    );
  }
);

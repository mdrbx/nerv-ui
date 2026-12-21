import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { subscribeNervClock, useNervBeat, usePrefersReducedMotion } from "../clock";
import { useNervShell } from "../theme";
import { cx } from "../utils/cx";

export type HexFieldMode = "holding" | "neutralizing" | "breaching" | "spreading" | "background";

export interface HexFieldSectorCallout {
  code: string;
  label: string;
}

export interface HexFieldProps extends HTMLAttributes<HTMLDivElement> {
  mode?: HexFieldMode;
  /** Override hexagon circumradius in px (defaults to 11 in spreading, 19 in holding/neutralizing/breaching). */
  hexRadius?: number;
  height?: number;
  /** Allow cursor hover wake trails and click-to-inject shockwaves / contamination nuclei. */
  interactive?: boolean;
  /** Show top/bottom amber hazard chevron framing bars with centered Kanji banner (auto-hidden in background). */
  showFrame?: boolean;
  /** Optional tactical HUD overlay placards (automatically hidden in "background" mode). */
  showHud?: boolean;
  unitLabel?: string;
  statusLabel?: string;
  subStatusLabel?: string;
  /** Centered Kanji plate inside the top hazard framing bar (default "差し迫った脅威"). */
  jpBanner?: string;
  jpLabel?: string;
  /** Sector callouts displayed on the left side during spreading / breaching modes. */
  sectors?: HexFieldSectorCallout[];
  /** Right-side warning header & word during spreading / breaching modes. */
  alertHeader?: string;
  alertWord?: string;
  /** Strength percentage readout (0..100). */
  strength?: number;
}

interface Ripple {
  x: number;
  y: number;
  bornSec: number;
  kind: "impact" | "breach";
}

interface ContaminationNucleus {
  nx: number;
  ny: number;
  bornSec: number;
}

type RGB = [number, number, number];

function hexToRgb(hex: string, fallback: RGB): RGB {
  const clean = hex.trim();
  if (!clean.startsWith("#")) return fallback;
  const raw = clean.slice(1);
  if (raw.length === 3) {
    const r = parseInt(raw[0]! + raw[0]!, 16);
    const g = parseInt(raw[1]! + raw[1]!, 16);
    const b = parseInt(raw[2]! + raw[2]!, 16);
    return Number.isNaN(r) ? fallback : [r, g, b];
  }
  if (raw.length >= 6) {
    const r = parseInt(raw.slice(0, 2), 16);
    const g = parseInt(raw.slice(2, 4), 16);
    const b = parseInt(raw.slice(4, 6), 16);
    return Number.isNaN(r) ? fallback : [r, g, b];
  }
  return fallback;
}

function lerpRgb(a: RGB, b: RGB, t: number): RGB {
  const k = Math.max(0, Math.min(1, t));
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k),
  ];
}

function rgbaStr(c: RGB, alpha: number): string {
  return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

/** Deterministic pseudo-noise hash in [0, 1) for organic cellular pockets and contours. */
function cellHash(col: number, row: number): number {
  const v = Math.sin(col * 127.1 + row * 311.7) * 43758.5453123;
  return v - Math.floor(v);
}

/** Smooth multi-octave organic distortion field for realistic spreading contamination shapes. */
function organicBlobNoise(nx: number, ny: number, t: number): number {
  const a = Math.sin(nx * 7.2 + ny * 4.3 + t * 0.45) * 0.42;
  const b = Math.cos(nx * 13.5 - ny * 9.8 - t * 0.35) * 0.28;
  const c = Math.sin((nx * 5.1 - ny * 11.4) * 1.3 + t * 0.28) * 0.2;
  const d = Math.cos((nx + ny) * 19.0 + t * 0.6) * 0.1;
  return a + b + c + d;
}

/** Pointy-top hexagon matching authentic NERV A.T. Field honeycomb geometry. */
function drawPointyHex(
  ctx: CanvasRenderingContext2D,
  cx0: number,
  cy0: number,
  r: number
) {
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    const x = cx0 + r * Math.cos(angle);
    const y = cy0 + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

const DEFAULT_SECTORS: HexFieldSectorCallout[] = [
  { code: "SECTOR K4-17", label: "OUTER HULL PLATING" },
  { code: "SECTOR K4-18", label: "PRIMARY COOLANT LOOP" },
];

/**
 * Interactive high-DPI Canvas 2D A.T. Field Monitor ("絶対領域"):
 * - Top & bottom amber hazard chevron bars with centered Kanji cartouche (差し迫った脅威)
 * - Progressive vertical & radial spectral gradient (electric blue -> void -> emerald) with calibrated side rulers
 * - Differentiated per-cell phosphor hover wake with smooth decay trails
 * - Organic cellular-automaton spreading / berserk contamination mass with hollow pitted cores & click-seeded nuclei
 * - Mode-specific tactical HUD placards adapting across all 5 NERV-UI themes
 */
export const HexField = forwardRef<HTMLDivElement, HexFieldProps>(function HexField(
  {
    mode = "holding",
    hexRadius,
    height = 310,
    interactive = true,
    showFrame = true,
    showHud = true,
    unitLabel = "KESTREL-04",
    statusLabel,
    subStatusLabel,
    jpBanner = "差し迫った脅威",
    jpLabel = "絶対領域",
    sectors = DEFAULT_SECTORS,
    alertHeader = "CONTAMINATED AREA",
    alertWord = "ALERT",
    strength = 78,
    className,
    style,
    ...rest
  },
  ref
) {
  const { skin, fx, theme, playSfx } = useNervShell();
  const reduced = usePrefersReducedMotion();
  const { beatHigh } = useNervBeat(!reduced && (mode === "spreading" || mode === "breaching"));

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  // Persistent per-cell hover heat trail for differentiated smooth phosphor decay
  const hoverTrailRef = useRef<Map<string, number>>(new Map());
  const ripplesRef = useRef<Ripple[]>([]);
  const nucleiRef = useRef<ContaminationNucleus[]>([]);
  const clockSecRef = useRef(0);
  const modeStartSecRef = useRef(0);
  const [pulseCount, setPulseCount] = useState(0);

  const isBackground = mode === "background";
  const isCrisisSpread = mode === "spreading" || mode === "breaching";
  const effectiveRadius = hexRadius ?? (isCrisisSpread ? 11 : 19);

  // Reset organic growth timer & seeded nuclei cleanly whenever mode changes
  useEffect(() => {
    modeStartSecRef.current = clockSecRef.current;
    nucleiRef.current = [];
  }, [mode]);

  const resolvedStatus =
    statusLabel ??
    (mode === "neutralizing"
      ? "COUNTER-FIELD NEUTRALIZING"
      : mode === "breaching"
        ? "FIELD BREACH DETECTED"
        : mode === "spreading"
          ? "CONTAMINATION SPREADING"
          : "FIELD IN OPERATION");

  const resolvedSubStatus =
    subStatusLabel ??
    (mode === "neutralizing"
      ? `NEUTRALIZATION LOCK · ${strength}%`
      : "FIELD STRENGTH AT ABSOLUTE LIMIT");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isLight = theme === "blueprint";
    const isMono = theme === "mono";

    // Parse active theme palette for progressive smooth spectral interpolation
    const rgbBg = hexToRgb(skin.background, [6, 4, 5]);
    const rgbTopBlue: RGB = isMono
      ? [165, 165, 165]
      : theme === "original"
        ? [52, 108, 255]
        : hexToRgb(skin.info, [76, 150, 255]);
    const rgbBotGreen: RGB = isMono
      ? [210, 210, 210]
      : theme === "original"
        ? [42, 232, 138]
        : hexToRgb(skin.nominal, [94, 227, 155]);
    const rgbAccent = hexToRgb(skin.accent, [240, 135, 36]);
    const rgbWarmCore: RGB = isMono
      ? [235, 235, 235]
      : theme === "original"
        ? [216, 86, 36]
        : rgbAccent;
    const rgbAlert = hexToRgb(skin.alert, [227, 28, 24]);
    const rgbAlertDeep: RGB = isLight
      ? [155, 38, 28]
      : isMono
        ? [110, 110, 110]
        : [118, 18, 16];
    const rgbSteelGrid: RGB = isLight
      ? [45, 76, 118]
      : isMono
        ? [155, 155, 155]
        : [132, 168, 212];

    const r = Math.max(8, effectiveRadius);
    const hexW = Math.sqrt(3) * r;
    const rowStep = 1.5 * r;

    let lastSec = 0;

    const renderFrame = (tSec: number) => {
      const dt = Math.min(0.1, Math.max(0.008, tSec - lastSec));
      lastSec = tSec;
      clockSecRef.current = tSec;

      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || 620;
      const h = canvas.clientHeight || height;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      // Prune expired ripples & old user nuclei
      ripplesRef.current = ripplesRef.current.filter((rp) => tSec - rp.bornSec < 2.8);
      if (nucleiRef.current.length > 6) {
        nucleiRef.current = nucleiRef.current.slice(-6);
      }

      // Decay persistent hover wake map smoothly
      const trail = hoverTrailRef.current;
      const decayRate = isCrisisSpread ? 1.05 : 2.15;
      const decayFactor = Math.exp(-dt * decayRate);
      for (const [k, val] of trail.entries()) {
        const next = val * decayFactor;
        if (next < 0.015) trail.delete(k);
        else trail.set(k, next);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Base backdrop
      ctx.fillStyle = skin.background;
      ctx.fillRect(0, 0, w, h);

      // Progressive atmospheric ambient wash in holding / neutralizing modes
      if (!isBackground && !isCrisisSpread && !isLight) {
        const topGlow = ctx.createLinearGradient(0, 0, 0, h);
        topGlow.addColorStop(0, rgbaStr(rgbTopBlue, 0.16));
        topGlow.addColorStop(0.45, rgbaStr(rgbBg, 0));
        topGlow.addColorStop(0.58, rgbaStr(rgbBg, 0));
        topGlow.addColorStop(1, rgbaStr(rgbBotGreen, 0.14));
        ctx.fillStyle = topGlow;
        ctx.fillRect(0, 0, w, h);

        // Warm central focal phosphor aura behind the active orange hex cluster
        const focusX = pointerRef.current.active ? pointerRef.current.x : w * 0.5;
        const focusY = pointerRef.current.active ? pointerRef.current.y : h * 0.36;
        const aura = ctx.createRadialGradient(focusX, focusY, r * 0.5, focusX, focusY, r * 5.2);
        aura.addColorStop(0, rgbaStr(rgbWarmCore, 0.24));
        aura.addColorStop(0.55, rgbaStr(rgbWarmCore, 0.07));
        aura.addColorStop(1, rgbaStr(rgbWarmCore, 0));
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, w, h);
      }

      const cols = Math.ceil(w / hexW) + 2;
      const rows = Math.ceil(h / rowStep) + 2;
      const centerX = w * 0.5;
      const centerY = h * 0.5;
      const maxDist = Math.hypot(centerX, centerY) || 1;

      // Mode elapsed time for organic spreading expansion (reaches rich mid-spread on initial static frame)
      const modeAge = Math.max(0, tSec - modeStartSecRef.current);
      const spreadGrowth = reduced
        ? 0.62
        : mode === "spreading"
          ? 0.38 + 0.34 * (0.5 - 0.5 * Math.cos(modeAge * 0.42))
          : 0.48 + 0.22 * (0.5 + 0.5 * Math.sin(modeAge * 1.15));

      const focalX = w * 0.5 + Math.sin(tSec * 0.55) * r * 0.65;
      const focalY = h * 0.36 + Math.cos(tSec * 0.42) * r * 0.35;

      for (let row = -1; row < rows; row += 1) {
        const yOffset = row * rowStep;
        const xShift = row % 2 === 0 ? 0 : hexW * 0.5;

        for (let col = -1; col < cols; col += 1) {
          const hx = col * hexW + xShift;
          const hy = yOffset;
          const nx = hx / Math.max(1, w);
          const ny = hy / Math.max(1, h);
          const cellKey = `${col},${row}`;

          // Update differentiated hover trail wake under pointer
          let hoverHeat = trail.get(cellKey) ?? 0;
          if (interactive && !isBackground && pointerRef.current.active) {
            const pd = Math.hypot(hx - pointerRef.current.x, hy - pointerRef.current.y);
            const hoverRadius = isCrisisSpread ? r * 4.4 : r * 3.4;
            if (pd < hoverRadius) {
              const direct = Math.pow(1 - pd / hoverRadius, 1.45);
              if (direct > hoverHeat) {
                hoverHeat = direct;
                trail.set(cellKey, direct);
              }
            }
          }

          let strokeColor: RGB = rgbAccent;
          let strokeAlpha = 0.25;
          let fillColor: RGB = rgbAccent;
          let fillAlpha = 0;
          let lineWidth = isCrisisSpread ? 0.95 : 1.15;

          if (mode === "background") {
            const wave = Math.sin((Math.hypot(hx - centerX, hy - centerY) / maxDist) * 5 - tSec * 0.8) * 0.5 + 0.5;
            strokeColor = lerpRgb(rgbTopBlue, rgbBotGreen, ny);
            strokeAlpha = 0.12 + wave * 0.16;
          } else if (mode === "holding" || mode === "neutralizing") {
            // 1. Progressive vertical spectral gradient: Electric Blue (top) -> dark center -> Emerald Green (bottom)
            const edgeFlank = Math.pow(Math.abs(nx - 0.5) * 2, 1.5);
            const topBand = Math.max(0, 1 - ny / 0.56);
            const botBand = Math.max(0, (ny - 0.42) / 0.58);
            const wave =
              mode === "neutralizing"
                ? Math.sin((Math.hypot(hx - centerX, hy - centerY) / maxDist) * 11 + tSec * 3.2) * 0.5 + 0.5
                : Math.sin((Math.hypot(hx - centerX, hy - centerY) / maxDist) * 6 - tSec * 1.4) * 0.5 + 0.5;

            if (ny < 0.49) {
              strokeColor = rgbTopBlue;
              strokeAlpha = 0.18 + topBand * 0.48 + edgeFlank * 0.22 + wave * 0.08;
            } else {
              strokeColor = rgbBotGreen;
              strokeAlpha = 0.16 + botBand * 0.52 + edgeFlank * 0.22 + wave * 0.08;
            }

            // Subtle ambient translucent fill along top/bottom spectral fringes
            if (botBand > 0.45) {
              fillColor = rgbBotGreen;
              fillAlpha = (botBand - 0.45) * (isLight ? 0.08 : 0.1);
            } else if (topBand > 0.55) {
              fillColor = rgbTopBlue;
              fillAlpha = (topBand - 0.55) * (isLight ? 0.07 : 0.08);
            }

            // 2. Central autonomous warm burnt-orange/vermilion cluster (just above central placard, matching Image #1!)
            const dFocalX = (hx - focalX) / (r * 3.1);
            const dFocalY = (hy - focalY) / (r * 2.15);
            const focalDist = Math.hypot(dFocalX, dFocalY) + (cellHash(col, row) - 0.5) * 0.26;
            const breathe = 0.92 + 0.12 * Math.sin(tSec * 2.4 + col * 0.4);
            if (focalDist < 1.15 * breathe) {
              const intensity = Math.max(0, 1 - focalDist / (1.15 * breathe));
              const cellVar = 0.78 + cellHash(col, row) * 0.28;
              const heat = Math.min(1, intensity * cellVar * (mode === "neutralizing" ? 0.85 : 1.08));
              fillColor = mode === "neutralizing"
                ? lerpRgb(rgbBotGreen, rgbAccent, 0.35)
                : lerpRgb(rgbAlertDeep, rgbWarmCore, Math.min(1, heat * 1.15));
              fillAlpha = Math.max(fillAlpha, 0.18 + heat * (isLight ? 0.55 : 0.78));
              strokeColor = lerpRgb(strokeColor, rgbAccent, heat);
              strokeAlpha = Math.max(strokeAlpha, 0.45 + heat * 0.5);
              lineWidth = 1.3;
            }

            // 3. Differentiated pointer hover wake (smooth progressive amber/vermilion phosphor cluster)
            if (hoverHeat > 0.02) {
              const targetFill = mode === "neutralizing" ? rgbBotGreen : rgbWarmCore;
              fillColor = lerpRgb(fillColor, targetFill, Math.min(1, hoverHeat * 1.25));
              fillAlpha = Math.max(fillAlpha, hoverHeat * (isLight ? 0.5 : 0.82));
              strokeColor = lerpRgb(strokeColor, rgbAccent, hoverHeat);
              strokeAlpha = Math.max(strokeAlpha, 0.35 + hoverHeat * 0.65);
              lineWidth = Math.max(lineWidth, 1.15 + hoverHeat * 0.55);
            }
          } else {
            // ── SPREADING / BREACHING (Berserk 400% Organic Cellular Contamination — Image #2!) ──
            strokeColor = rgbSteelGrid;
            strokeAlpha = isLight ? 0.34 : 0.4;

            // Compute organic distance from primary central contamination core (elliptical horizontal bias)
            const ox = (nx - 0.52) / (0.36 * spreadGrowth + 0.08);
            const oy = (ny - 0.5) / (0.44 * spreadGrowth + 0.08);
            const noise = organicBlobNoise(nx, ny, tSec);
            let fieldScore = 1.0 - Math.hypot(ox, oy) + noise * 0.55;

            // Add user-clicked expanding secondary contamination nuclei
            for (const nuc of nucleiRef.current) {
              const age = Math.min(3.5, Math.max(0.15, tSec - nuc.bornSec));
              const nr = 0.09 + age * 0.065;
              const dNuc = Math.hypot((nx - nuc.nx) / nr, (ny - nuc.ny) / (nr * 1.15));
              const nucScore = 1.0 - dNuc + noise * 0.38;
              if (nucScore > fieldScore) fieldScore = nucScore;
            }

            // Differentiated hover seeds active crimson tendrils right under the cursor
            if (hoverHeat > 0.04) {
              fieldScore = Math.max(fieldScore, hoverHeat * 0.92 + noise * 0.2);
            }

            if (fieldScore > 0.05) {
              const hRand = cellHash(col, row);
              // Organic dark hollow pitted cells scattered inside the red mass (signature texture!)
              const isHollowPocket = fieldScore > 0.32 && fieldScore < 0.88 && hRand > 0.82;
              const flicker = 0.88 + 0.14 * Math.sin(tSec * 4.8 + hRand * 18);

              if (isHollowPocket) {
                fillColor = rgbAlertDeep;
                fillAlpha = isLight ? 0.15 : 0.2;
                strokeColor = rgbAlert;
                strokeAlpha = 0.42;
              } else {
                const intensity = Math.max(0, Math.min(1, fieldScore * flicker));
                if (intensity < 0.35) {
                  // Outer advancing dark burgundy edge halo
                  const k = intensity / 0.35;
                  fillColor = rgbAlertDeep;
                  fillAlpha = 0.18 + k * 0.42;
                  strokeColor = lerpRgb(rgbSteelGrid, rgbAlert, k * 0.65);
                  strokeAlpha = 0.42 + k * 0.25;
                } else if (intensity < 0.78) {
                  // Active vivid crimson contamination mass
                  const k = (intensity - 0.35) / 0.43;
                  fillColor = lerpRgb(rgbAlertDeep, rgbAlert, 0.38 + k * 0.62);
                  fillAlpha = 0.62 + k * 0.28;
                  strokeColor = rgbAlert;
                  strokeAlpha = 0.65 + k * 0.25;
                } else {
                  // Bright incandescent core / active tendril hotspot
                  const k = (intensity - 0.78) / 0.22;
                  fillColor = lerpRgb(rgbAlert, rgbWarmCore, k * 0.42);
                  fillAlpha = 0.88 + k * 0.1;
                  strokeColor = lerpRgb(rgbAlert, rgbAccent, k * 0.5);
                  strokeAlpha = 0.92;
                  lineWidth = 1.25;
                }
              }
            }
          }

          // Click shockwave ripples across all interactive modes
          if (interactive && !isBackground && ripplesRef.current.length > 0) {
            for (const rp of ripplesRef.current) {
              const age = tSec - rp.bornSec;
              const ringR = age * 240;
              const d = Math.abs(Math.hypot(hx - rp.x, hy - rp.y) - ringR);
              if (d < r * 2.1) {
                const ringStrength = (1 - d / (r * 2.1)) * Math.max(0, 1 - age / 2.6);
                const rCol = rp.kind === "breach" ? rgbAlert : rgbBotGreen;
                fillColor = lerpRgb(fillColor, rCol, ringStrength);
                fillAlpha = Math.max(fillAlpha, ringStrength * 0.62);
                strokeColor = lerpRgb(strokeColor, rCol, ringStrength);
                strokeAlpha = Math.max(strokeAlpha, 0.45 + ringStrength * 0.55);
                lineWidth = Math.max(lineWidth, 1.45);
              }
            }
          }

          // Draw pointy-top cell
          drawPointyHex(ctx, hx, hy, r - 0.85);
          if (fillAlpha > 0.008) {
            ctx.fillStyle = rgbaStr(fillColor, fillAlpha);
            ctx.fill();
          }
          ctx.strokeStyle = rgbaStr(strokeColor, Math.max(0.08, Math.min(1, strokeAlpha)));
          ctx.lineWidth = lineWidth;
          ctx.stroke();
        }
      }

      // Calibrated vertical left & right spectral tick-rulers (signature Image #1 detail!)
      if (!isBackground && !isCrisisSpread) {
        const railGrad = ctx.createLinearGradient(0, 0, 0, h);
        railGrad.addColorStop(0, rgbaStr(rgbTopBlue, 0.85));
        railGrad.addColorStop(0.48, rgbaStr(rgbTopBlue, 0.28));
        railGrad.addColorStop(0.55, rgbaStr(rgbBotGreen, 0.32));
        railGrad.addColorStop(1, rgbaStr(rgbBotGreen, 0.9));

        ctx.save();
        ctx.strokeStyle = railGrad;
        ctx.lineWidth = 1.25;
        const leftX = 14;
        const rightX = w - 14;

        ctx.beginPath();
        ctx.moveTo(leftX, 6);
        ctx.lineTo(leftX, h - 6);
        ctx.moveTo(rightX, 6);
        ctx.lineTo(rightX, h - 6);

        const tickCount = Math.max(16, Math.round(h / 10));
        for (let i = 0; i <= tickCount; i += 1) {
          const ty = 6 + ((h - 12) / tickCount) * i;
          const isMajor = i % 5 === 0;
          const len = isMajor ? 8 : 4;
          // Left ruler ticks point inward (right)
          ctx.moveTo(leftX, ty);
          ctx.lineTo(leftX + len, ty);
          // Right ruler ticks point inward (left)
          ctx.moveTo(rightX, ty);
          ctx.lineTo(rightX - len, ty);
        }
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    };

    renderFrame(0);
    if (reduced) return;
    return subscribeNervClock((frame) => renderFrame(frame.nowMs / 1000));
  }, [skin, fx, theme, mode, effectiveRadius, height, interactive, isBackground, isCrisisSpread, reduced]);

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactive || isBackground) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    pointerRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactive || isBackground) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ripplesRef.current.push({
      x,
      y,
      bornSec: clockSecRef.current,
      kind: isCrisisSpread ? "breach" : "impact",
    });

    if (isCrisisSpread) {
      nucleiRef.current.push({
        nx: x / Math.max(1, rect.width),
        ny: y / Math.max(1, rect.height),
        bornSec: clockSecRef.current,
      });
    }

    setPulseCount((c) => c + 1);
    playSfx(isCrisisSpread ? "breach" : "lockOn");
  };

  return (
    <div
      ref={ref}
      data-mode={mode}
      data-bloom={isBackground ? undefined : "box"}
      className={cx("nerv-hex-field", className)}
      style={isBackground ? style : style}
      {...rest}
    >
      {/* Top Amber Hazard Chevron Bar + Centered Kanji Cartouche (差し迫った脅威) */}
      {showFrame && !isBackground && (
        <div className="nerv-hex-frame-bar" aria-hidden="true">
          <div className="nerv-hex-chevron-strip" />
          <div className="nerv-hex-kanji-plate">
            <span>{jpBanner}</span>
          </div>
          <div className="nerv-hex-chevron-strip" />
        </div>
      )}

      {/* Interactive Hex Lattice Stage */}
      <div
        className="nerv-hex-stage"
        style={isBackground ? undefined : { height, cursor: interactive ? "crosshair" : undefined }}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          pointerRef.current.active = false;
        }}
        onPointerDown={handlePointerDown}
      >
        <canvas
          ref={canvasRef}
          className="nerv-hex-canvas"
          aria-label={`A.T. Field monitor (${mode})`}
        />

        {/* Mode-Differentiated Authentic Tactical HUD Overlays */}
        {showHud && !isBackground && !isCrisisSpread && (
          <div className="nerv-hex-placard-wrap">
            <div className="nerv-hex-placard" data-bloom="box text">
              <div className="nerv-hex-placard-inner">
                <div className="nerv-hex-placard-unit">{unitLabel}</div>
                <div className="nerv-hex-placard-status">{resolvedStatus}</div>
                <div className="nerv-hex-placard-rule" />
                <div className="nerv-hex-placard-sub">
                  {resolvedSubStatus}
                  {pulseCount > 0 ? ` · IMPULSE #${pulseCount}` : ""}
                </div>
              </div>
            </div>
          </div>
        )}

        {showHud && !isBackground && isCrisisSpread && (
          <div className="nerv-hex-crisis-hud">
            <div className="nerv-hex-sector-stack">
              {sectors.map((sec) => (
                <div key={sec.code} className="nerv-hex-sector-plate">
                  <span className="nerv-hex-sector-code">{sec.code}</span>
                  <strong className="nerv-hex-sector-label">{sec.label}</strong>
                </div>
              ))}
            </div>

            <div
              className="nerv-hex-alert-plate"
              data-pulse={beatHigh ? "on" : "off"}
              data-bloom="box text"
            >
              <span className="nerv-hex-alert-head">{alertHeader}</span>
              <strong className="nerv-hex-alert-word">{alertWord}</strong>
              <span className="nerv-hex-alert-meta">
                {jpLabel} · {strength}%
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Amber Hazard Chevron Bar */}
      {showFrame && !isBackground && (
        <div className="nerv-hex-frame-bar nerv-hex-frame-bottom" aria-hidden="true">
          <div className="nerv-hex-chevron-strip" />
        </div>
      )}
    </div>
  );
});

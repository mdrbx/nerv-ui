import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { subscribeNervClock, usePrefersReducedMotion } from "../../clock";
import { useNervShell, type NervTheme } from "../../theme";
import { cx } from "../../utils/cx";

export interface WaveformProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  jpLabel?: string;
  /** Number of primary wave cycles across the viewport (default: 1.32). */
  frequencyA?: number;
  /** Number of counter-phase echo cycles across the viewport (defaults to frequencyA). */
  frequencyB?: number;
  /** Primary harmonic amplitude multiplier 0.4..1.1 (default: 0.92). */
  amplitudeA?: number;
  /** Counter-phase echo amplitude multiplier 0.4..1.1 (default: 0.92). */
  amplitudeB?: number;
  /** Phase offset Δφ in degrees driving ribbon spread and echo separation (default: 18). */
  phaseOffsetDeg?: number;
  /** Animation speed multiplier (default: 1). */
  speed?: number;
  /** Number of spectral strands in the primary harmonic ribbon (default: 8). */
  strands?: number;
  /** Number of crimson/echo strands in the background counter-phase bundle (default: 7). */
  echoStrands?: number;
  /** Draw the vertical 3D cross-section ellipses linking leading & trailing strands (default: true). */
  showEllipses?: boolean;
  /** Show the background counter-phase echo bundle (default: true). */
  showHarmonicSum?: boolean;
  /** Show top/bottom calibration rails, -5..+5 axis ticks, and 3x4 '+' fiducials (default: true). */
  showAxis?: boolean;
  /** Show top instrument title bar (default: true). */
  showHeader?: boolean;
  /** Show optional legend footer below the oscilloscope (default: false). */
  showLegend?: boolean;
  /** Enable pointer hover phase perturbation + precision inspection reticle + click impulse (default: true). */
  interactive?: boolean;
  height?: number;
  animated?: boolean;
}

type RGB = [number, number, number];

interface HarmonicPalette {
  bg: string;
  rail: string;
  tickText: string;
  crosshair: string;
  /** 4-stop gradient across the primary multi-strand ribbon (k = 0 .. N-1). */
  stops: [RGB, RGB, RGB, RGB];
  /** Vertical 3D cross-section ellipse highlight color. */
  ellipseMid: RGB;
  /** Counter-phase background echo strand color range (outer -> inner). */
  echoOuter: RGB;
  echoInner: RGB;
  /** Hover reticle & click impulse highlight. */
  reticle: string;
  impulse: RGB;
}

interface Impulse {
  u: number;
  bornSec: number;
}

function lerpRgb(a: RGB, b: RGB, t: number): RGB {
  const k = Math.max(0, Math.min(1, t));
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k),
  ];
}

function sample4Stop(stops: [RGB, RGB, RGB, RGB], f: number): RGB {
  const t = Math.max(0, Math.min(1, f));
  if (t <= 0.34) return lerpRgb(stops[0], stops[1], t / 0.34);
  if (t <= 0.68) return lerpRgb(stops[1], stops[2], (t - 0.34) / 0.34);
  return lerpRgb(stops[2], stops[3], (t - 0.68) / 0.32);
}

function rgbaStr(c: RGB, alpha: number): string {
  return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

function getHarmonicPalette(theme: NervTheme): HarmonicPalette {
  switch (theme) {
    case "modern":
      return {
        bg: "#050507",
        rail: "#f2f2f5",
        tickText: "rgba(232, 234, 240, 0.88)",
        crosshair: "rgba(210, 214, 224, 0.45)",
        stops: [
          [82, 140, 255],
          [164, 96, 246],
          [242, 146, 52],
          [224, 52, 42],
        ],
        ellipseMid: [192, 96, 244],
        echoOuter: [168, 28, 26],
        echoInner: [232, 54, 40],
        reticle: "rgba(244, 198, 72, 0.85)",
        impulse: [250, 214, 112],
      };
    case "mono":
      return {
        bg: "#040404",
        rail: "#f4f4f6",
        tickText: "rgba(234, 234, 238, 0.88)",
        crosshair: "rgba(200, 200, 208, 0.42)",
        stops: [
          [246, 246, 250],
          [190, 190, 198],
          [134, 134, 144],
          [88, 88, 96],
        ],
        ellipseMid: [212, 212, 220],
        echoOuter: [72, 72, 78],
        echoInner: [140, 140, 148],
        reticle: "rgba(245, 245, 248, 0.85)",
        impulse: [255, 255, 255],
      };
    case "wille":
      return {
        bg: "#030816",
        rail: "#eef6ff",
        tickText: "rgba(220, 236, 255, 0.88)",
        crosshair: "rgba(168, 204, 248, 0.45)",
        stops: [
          [56, 198, 255],
          [124, 108, 255],
          [232, 76, 178],
          [255, 62, 104],
        ],
        ellipseMid: [188, 104, 255],
        echoOuter: [158, 24, 96],
        echoInner: [248, 56, 136],
        reticle: "rgba(56, 212, 255, 0.9)",
        impulse: [148, 236, 255],
      };
    case "blueprint":
      return {
        bg: "#f5f1e6",
        rail: "#0e2240",
        tickText: "rgba(14, 34, 64, 0.86)",
        crosshair: "rgba(18, 44, 82, 0.36)",
        stops: [
          [20, 74, 176],
          [98, 52, 168],
          [198, 88, 24],
          [184, 34, 28],
        ],
        ellipseMid: [132, 58, 174],
        echoOuter: [186, 56, 42],
        echoInner: [148, 28, 24],
        reticle: "rgba(14, 34, 64, 0.78)",
        impulse: [20, 74, 176],
      };
    case "original":
    default:
      return {
        bg: "#030305",
        rail: "#f5f5f7",
        tickText: "rgba(240, 240, 244, 0.92)",
        crosshair: "rgba(206, 212, 224, 0.5)",
        stops: [
          [78, 132, 255],
          [160, 82, 242],
          [242, 118, 42],
          [222, 42, 32],
        ],
        ellipseMid: [198, 86, 242],
        echoOuter: [156, 20, 18],
        echoInner: [228, 44, 32],
        reticle: "rgba(255, 162, 56, 0.88)",
        impulse: [120, 186, 255],
      };
  }
}

/**
 * Iconic multi-strand 3D harmonic ribbon oscilloscope ("Phase Harmonics // 同調波形"):
 * - Clean obsidian CRT viewport framed by crisp white top/bottom calibration rails
 * - 3x4 optical '+' crosshair fiducials + calibrated -5..+5 horizontal axis ticks
 * - Layered counter-phase crimson harmonic echo bundle responding dynamically to Δφ
 * - Multi-strand electric blue → violet → amber → vermilion chromatic phase ribbon
 * - Phase-locked vertical cross-section ellipses forming a 3D helical tube optical illusion
 * - Interactive pointer hover perturbation, live coordinate caliper, and click resonance impulse
 */
export const Waveform = forwardRef<HTMLDivElement, WaveformProps>(function Waveform(
  {
    title = "PHASE HARMONICS",
    jpLabel = "同調波形",
    frequencyA = 1.32,
    frequencyB,
    amplitudeA = 0.92,
    amplitudeB = 0.92,
    phaseOffsetDeg = 18,
    speed = 1,
    strands = 8,
    echoStrands = 7,
    showEllipses = true,
    showHarmonicSum = true,
    showAxis = true,
    showHeader = true,
    showLegend = false,
    interactive = true,
    height = 290,
    animated = true,
    className,
    ...rest
  },
  ref
) {
  const { skin, fx, theme, playSfx } = useNervShell();
  const reduced = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ u: number; x: number; y: number; active: boolean }>({
    u: 0.5,
    x: 0,
    y: 0,
    active: false,
  });
  const impulsesRef = useRef<Impulse[]>([]);
  const clockSecRef = useRef(0);
  const [impulseCount, setImpulseCount] = useState(0);

  const effFreqB = frequencyB ?? frequencyA;
  const strandCount = Math.max(3, Math.min(14, Math.round(strands)));
  const echoCount = Math.max(0, Math.min(12, Math.round(echoStrands)));
  const absDeg = Math.abs(phaseOffsetDeg);
  const convergencePct = Math.round(
    Math.max(0, Math.cos((phaseOffsetDeg * Math.PI) / 180)) * 100
  );
  const lockState =
    absDeg <= 15
      ? { label: "IN PHASE", jp: "同期", tone: "nominal" }
      : absDeg <= 45
        ? { label: "DRIFTING", jp: "偏差", tone: "warning" }
        : { label: "DESYNC", jp: "逸脱", tone: "alert" };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pal = getHarmonicPalette(theme);
    const isLight = theme === "blueprint";
    const isMono = theme === "mono";
    const phaseRad = (phaseOffsetDeg * Math.PI) / 180;

    // Keep visual sweep monumental even if legacy callers pass higher frequencies (>2.2)
    const visualCyclesA = frequencyA > 2.2 ? frequencyA * 0.54 : frequencyA;
    const visualCyclesB = effFreqB > 2.2 ? effFreqB * 0.54 : effFreqB;
    const ampScaleA = Math.max(0.45, Math.min(1.08, amplitudeA));
    const ampScaleB = Math.max(0.45, Math.min(1.08, amplitudeB));

    // Bundle phase spread (radians) creates the iconic 3D ribbon thickness; widens cleanly on drift
    const bundleSpreadRad = 0.88 + Math.min(0.72, Math.abs(phaseRad) * 0.38);
    // Echo bundle phase spread is slightly airier so individual red traces sweep across the background
    const echoSpreadRad = 1.28 + Math.min(0.65, Math.abs(phaseRad) * 0.32);

    const draw = (tSec: number) => {
      clockSecRef.current = tSec;
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || 640;
      const h = canvas.clientHeight || height;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Pitch-black CRT aperture / archival drafting paper
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      const topBarY = showAxis ? 14 : 6;
      const botBarY = showAxis ? h - 28 : h - 6;
      const plotH = Math.max(40, botBarY - topBarY);
      const midY = topBarY + plotH * 0.5;
      const waveAmpA = plotH * 0.355 * ampScaleA;
      const waveAmpB = plotH * 0.355 * ampScaleB;
      const axisMarginX = Math.max(22, w * 0.058);

      // Expire finished click impulses (> 2.4 s)
      const impulses = impulsesRef.current;
      for (let i = impulses.length - 1; i >= 0; i -= 1) {
        if (tSec - impulses[i]!.bornSec > 2.4) {
          impulses.splice(i, 1);
        }
      }

      // 2. 3x4 crisp '+' optical fiducial crosshairs in the negative space
      if (showAxis) {
        const topCrossY = (topBarY + (midY - waveAmpA)) * 0.5;
        const botCrossY = (midY + waveAmpA + botBarY) * 0.5;
        const crossRows = [topCrossY, midY, botCrossY];
        const crossCols = [0.2, 0.4, 0.6, 0.8];
        const arm = 5;

        ctx.save();
        ctx.strokeStyle = pal.crosshair;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (const ry of crossRows) {
          const yPx = Math.round(ry) + 0.5;
          for (const colFrac of crossCols) {
            const xPx = Math.round(w * colFrac) + 0.5;
            ctx.moveTo(xPx - arm, yPx);
            ctx.lineTo(xPx + arm, yPx);
            ctx.moveTo(xPx, yPx - arm);
            ctx.lineTo(xPx, yPx + arm);
          }
        }
        ctx.stroke();
        ctx.restore();
      }

      // Traveling phase clock
      const travel = tSec * speed * 0.72;
      const ptr = pointerRef.current;
      const hoverActive = interactive && ptr.active;

      // Subtle localized phase & resonance modulation from pointer + click impulses
      const evalDistortion = (u: number): { phaseShift: number; impulseGlow: number } => {
        let phaseShift = 0;
        let impulseGlow = 0;

        if (hoverActive) {
          const du = u - ptr.u;
          const gauss = Math.exp(-(du * du) / 0.014);
          // Slight graceful warp around pointer X so the 3D ribbon responds organically
          const normPtrY = (ptr.y - midY) / Math.max(1, waveAmpA);
          phaseShift += gauss * Math.max(-0.42, Math.min(0.42, normPtrY * 0.32));
        }

        for (let i = 0; i < impulses.length; i += 1) {
          const imp = impulses[i]!;
          const age = Math.max(0, tSec - imp.bornSec);
          const front = age * 0.55;
          const dist = Math.abs(u - imp.u);
          const ringDelta = dist - front;
          const ringEnv = Math.exp(-(ringDelta * ringDelta) / 0.0028) * Math.max(0, 1 - age / 2.4);
          phaseShift += Math.sin(ringDelta * 36) * ringEnv * 0.16;
          impulseGlow = Math.max(impulseGlow, ringEnv);
        }

        return { phaseShift, impulseGlow };
      };

      // High-desync turbulence (kicks in gently above 45° so Critical / Berserk feel volatile)
      const desyncStress = Math.max(0, (absDeg - 38) / 52);

      // Core wave evaluators (using exact horizontal envelope bounds)
      const evalPrimaryStrand = (u: number, k: number, extraPhase: number): number => {
        const f = strandCount > 1 ? k / (strandCount - 1) : 0;
        // Reverse k order visually so leading edge (k=0, blue) leads and trailing edge (red) follows
        const baseTheta =
          u * Math.PI * 2 * visualCyclesA -
          travel +
          0.95 +
          f * bundleSpreadRad +
          extraPhase;
        const primary = Math.sin(baseTheta);
        const harmonic =
          desyncStress > 0.01
            ? Math.sin(baseTheta * 3 + tSec * 2.4 + f * 1.6) * 0.065 * desyncStress
            : 0;
        const clamped = Math.max(-1, Math.min(1, primary + harmonic));
        return midY - clamped * waveAmpA;
      };

      const evalEchoStrand = (u: number, j: number, extraPhase: number): number => {
        const f = echoCount > 1 ? j / (echoCount - 1) : 0;
        // Counter-phase offset driven by phaseOffsetDeg so echo strands shear across the dark valleys
        const echoOffset = Math.PI * 0.78 + phaseRad * 1.18 + travel * 0.38;
        const theta =
          u * Math.PI * 2 * visualCyclesB -
          travel * 0.58 +
          echoOffset +
          f * echoSpreadRad +
          extraPhase * 0.55;
        return midY - Math.sin(theta) * waveAmpB;
      };

      const stepPx = 2.5;
      const sampleCount = Math.ceil(w / stepPx) + 1;
      const uSamples = new Float32Array(sampleCount);
      const xSamples = new Float32Array(sampleCount);
      const phaseShifts = new Float32Array(sampleCount);
      const impulseGlows = new Float32Array(sampleCount);

      for (let i = 0; i < sampleCount; i += 1) {
        const x = Math.min(w, i * stepPx);
        const u = x / Math.max(1, w);
        uSamples[i] = u;
        xSamples[i] = x;
        const d = evalDistortion(u);
        phaseShifts[i] = d.phaseShift;
        impulseGlows[i] = d.impulseGlow;
      }

      // 3. LAYER 1 (Background): Counter-Phase Crimson Echo Bundle
      if (showHarmonicSum && echoCount > 0) {
        ctx.save();
        for (let j = 0; j < echoCount; j += 1) {
          const f = echoCount > 1 ? j / (echoCount - 1) : 0.5;
          const color = lerpRgb(pal.echoOuter, pal.echoInner, f);
          // Progressive depth fade across echo bundle; slightly stronger under desync
          const alphaBase = isLight ? 0.2 + f * 0.28 : 0.22 + f * 0.44 + desyncStress * 0.12;
          ctx.strokeStyle = rgbaStr(color, Math.min(0.82, alphaBase));
          ctx.lineWidth = 1.05 + f * 0.25;
          ctx.beginPath();
          for (let i = 0; i < sampleCount; i += 1) {
            const y = evalEchoStrand(uSamples[i]!, j, phaseShifts[i]!);
            if (i === 0) ctx.moveTo(xSamples[i]!, y);
            else ctx.lineTo(xSamples[i]!, y);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. LAYER 2 (3D Tube Ribs): Phase-Locked Vertical Cross-Section Ellipses
      if (showEllipses && strandCount >= 2) {
        ctx.save();
        const ringPhaseSpacing = Math.PI / 7.0; // ~18-19 crisp vertical cross-section ellipses across viewport
        const centerOffset = 0.95 - travel + bundleSpreadRad * 0.5;
        const kSpan = Math.PI * 2 * visualCyclesA;

        const mStart = Math.floor(centerOffset / ringPhaseSpacing) - 1;
        const mEnd = Math.ceil((kSpan + centerOffset) / ringPhaseSpacing) + 1;

        for (let m = mStart; m <= mEnd; m += 1) {
          const targetTheta = m * ringPhaseSpacing;
          const u = (targetTheta - centerOffset) / kSpan;
          if (u < -0.02 || u > 1.02) continue;

          const x = u * w;
          const dist = evalDistortion(u);
          const yLead = evalPrimaryStrand(u, 0, dist.phaseShift);
          const yTrail = evalPrimaryStrand(u, strandCount - 1, dist.phaseShift);

          const cy = (yLead + yTrail) * 0.5;
          const ry = Math.abs(yLead - yTrail) * 0.5;

          // Skip degenerate ellipses right at the zero-thickness braiding crossover
          if (ry < 3.2) continue;

          // Narrow sculpted horizontal radius giving the unmistakable vertical 3D hoop silhouette
          const rx = Math.min(8.6, Math.max(2.4, 2.3 + Math.sqrt(ry) * 0.52));

          const yTop = Math.min(yLead, yTrail);
          const yBot = Math.max(yLead, yTrail);
          const leadOnTop = yLead <= yTrail;

          const grad = ctx.createLinearGradient(x, yTop, x, yBot);
          const topCol = leadOnTop ? pal.stops[0] : pal.stops[3];
          const botCol = leadOnTop ? pal.stops[3] : pal.stops[0];
          const boost = dist.impulseGlow * 0.28;
          const ringAlpha = Math.min(0.92, (isLight ? 0.56 : 0.68) + boost);

          grad.addColorStop(0, rgbaStr(lerpRgb(topCol, pal.ellipseMid, 0.45), ringAlpha));
          grad.addColorStop(0.5, rgbaStr(pal.ellipseMid, Math.min(0.95, ringAlpha + 0.1)));
          grad.addColorStop(1, rgbaStr(lerpRgb(botCol, pal.ellipseMid, 0.45), ringAlpha));

          // Soft phosphor halo for tall rings on dark themes
          if (!isLight && !isMono && fx !== "off" && ry > 14) {
            ctx.strokeStyle = rgbaStr(pal.ellipseMid, 0.16 + boost * 0.25);
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.ellipse(x, cy, rx, ry, 0, 0, Math.PI * 2);
            ctx.stroke();
          }

          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.15 + dist.impulseGlow * 0.65;
          ctx.beginPath();
          ctx.ellipse(x, cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 5. LAYER 3 (Foreground): Multi-Strand Spectral Chromatic Ribbon (Red -> Orange -> Violet -> Blue)
      // Draw from trailing crimson (k = N-1) to leading electric blue (k = 0) so the luminous blue edge sits crisply on top
      ctx.save();
      for (let k = strandCount - 1; k >= 0; k -= 1) {
        const f = strandCount > 1 ? k / (strandCount - 1) : 0;
        const baseColor = sample4Stop(pal.stops, f);
        const isEdge = k === 0 || k === strandCount - 1;
        const coreWidth = isEdge ? 1.48 : 1.18;

        const traceStrand = () => {
          ctx.beginPath();
          for (let i = 0; i < sampleCount; i += 1) {
            const y = evalPrimaryStrand(uSamples[i]!, k, phaseShifts[i]!);
            if (i === 0) ctx.moveTo(xSamples[i]!, y);
            else ctx.lineTo(xSamples[i]!, y);
          }
          ctx.stroke();
        };

        // Pass 1: Delicate outer phosphor bloom halo on dark themes
        if (!isLight && !isMono && fx !== "off") {
          ctx.strokeStyle = rgbaStr(baseColor, isEdge ? 0.24 : 0.14);
          ctx.lineWidth = coreWidth * 3.1;
          traceStrand();
        }

        // Pass 2: Razor-sharp chromatic filament
        const filamentAlpha = isLight ? 0.92 : isEdge ? 0.96 : 0.84;
        ctx.strokeStyle = rgbaStr(baseColor, filamentAlpha);
        ctx.lineWidth = coreWidth;
        if (!isLight && !isMono && fx !== "off" && isEdge && skin.glowBlur > 0) {
          ctx.shadowColor = rgbaStr(baseColor, 0.72);
          ctx.shadowBlur = Math.min(8, skin.glowBlur * 0.5);
        } else {
          ctx.shadowBlur = 0;
        }
        traceStrand();
      }
      ctx.shadowBlur = 0;

      // Highlight traveling click impulse wave crest along the leading ribbon edge
      if (impulses.length > 0) {
        for (let i = 1; i < sampleCount; i += 1) {
          const g = impulseGlows[i]!;
          if (g < 0.08) continue;
          const y0 = evalPrimaryStrand(uSamples[i - 1]!, 0, phaseShifts[i - 1]!);
          const y1 = evalPrimaryStrand(uSamples[i]!, 0, phaseShifts[i]!);
          ctx.strokeStyle = rgbaStr(pal.impulse, Math.min(0.95, g * 0.95));
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(xSamples[i - 1]!, y0);
          ctx.lineTo(xSamples[i]!, y1);
          ctx.stroke();
        }
      }
      ctx.restore();

      // 6. Interactive Hover Precision Caliper (only visible while hovering)
      if (hoverActive && ptr.x >= 0 && ptr.x <= w) {
        const u = Math.max(0, Math.min(1, ptr.u));
        const dist = evalDistortion(u);
        const yLead = evalPrimaryStrand(u, 0, dist.phaseShift);
        const yTrail = evalPrimaryStrand(u, strandCount - 1, dist.phaseShift);
        const axisVal = ((ptr.x - axisMarginX) / Math.max(1, w - axisMarginX * 2)) * 10 - 5;
        const clampedAxis = Math.max(-5.5, Math.min(5.5, axisVal));
        const spanPct = Math.round((Math.abs(yLead - yTrail) / Math.max(1, waveAmpA * 2)) * 100);

        ctx.save();
        const xSnap = Math.round(ptr.x) + 0.5;
        ctx.strokeStyle = pal.reticle;
        ctx.globalAlpha = 0.42;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(xSnap, topBarY + 2);
        ctx.lineTo(xSnap, botBarY - 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Solid vertical caliper span between leading blue & trailing red edge
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(xSnap, yLead);
        ctx.lineTo(xSnap, yTrail);
        ctx.stroke();

        // Intersection pips on outer strands
        const drawPip = (py: number, col: RGB) => {
          ctx.fillStyle = rgbaStr(col, 1);
          ctx.beginPath();
          ctx.arc(ptr.x, py, 3.2, 0, Math.PI * 2);
          ctx.fill();
        };
        drawPip(yLead, pal.stops[0]);
        drawPip(yTrail, pal.stops[3]);

        // Sleek floating readout badge near top-right of cursor
        const readout = `X ${clampedAxis >= 0 ? `+${clampedAxis.toFixed(2)}` : clampedAxis.toFixed(2)} · ΔY ${spanPct}% · Δφ ${phaseOffsetDeg >= 0 ? `+${phaseOffsetDeg}°` : `${phaseOffsetDeg}°`}`;
        ctx.font = `700 9.5px ${skin.monoFont}`;
        const tw = ctx.measureText(readout).width + 12;
        const bx = ptr.x + 12 + tw > w - 8 ? ptr.x - tw - 12 : ptr.x + 12;
        const by = topBarY + 8;

        ctx.globalAlpha = 0.92;
        ctx.fillStyle = pal.bg;
        ctx.fillRect(bx, by, tw, 17);
        ctx.strokeStyle = pal.reticle;
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, by + 0.5, tw - 1, 16);
        ctx.fillStyle = pal.reticle;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(readout, bx + 6, by + 9);
        ctx.restore();
      }

      // 7. Crisp Top & Bottom Calibration Rails + Calibrated -5..+5 Axis Ticks
      if (showAxis) {
        ctx.save();
        ctx.fillStyle = pal.rail;
        // Full-width crisp top white rule
        ctx.fillRect(0, topBarY, w, 2.2);
        // Full-width crisp bottom white axis rule
        ctx.fillRect(0, botBarY, w, 2.2);

        // Downward calibration ticks & signed integer labels (-5 .. +5)
        ctx.strokeStyle = pal.rail;
        ctx.fillStyle = pal.tickText;
        ctx.font = `700 9.5px ${skin.monoFont}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";

        const spanX = w - axisMarginX * 2;
        for (let idx = -5; idx <= 5; idx += 1) {
          const frac = (idx + 5) / 10;
          const tx = Math.round(axisMarginX + frac * spanX) + 0.5;
          const isZero = idx === 0;
          const tickLen = isZero ? 7.5 : 4.5;

          ctx.lineWidth = isZero ? 1.8 : 1.25;
          ctx.beginPath();
          ctx.moveTo(tx, botBarY + 2);
          ctx.lineTo(tx, botBarY + 2 + tickLen);
          ctx.stroke();

          const label = idx > 0 ? `+${idx}` : `${idx}`;
          ctx.fillText(label, tx, botBarY + 11.5);
        }
        ctx.restore();
      }

      ctx.restore();
    };

    draw(0);
    if (!animated || reduced) return;
    return subscribeNervClock((frame) => draw(frame.nowMs / 1000));
  }, [
    skin,
    fx,
    theme,
    frequencyA,
    effFreqB,
    amplitudeA,
    amplitudeB,
    phaseOffsetDeg,
    absDeg,
    speed,
    strandCount,
    echoCount,
    showEllipses,
    showHarmonicSum,
    showAxis,
    interactive,
    height,
    animated,
    reduced,
  ]);

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    pointerRef.current = {
      u: x / Math.max(1, rect.width),
      x,
      y,
      active: true,
    };
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const u = (e.clientX - rect.left) / Math.max(1, rect.width);
    impulsesRef.current.push({ u, bornSec: clockSecRef.current });
    setImpulseCount((c) => c + 1);
    playSfx("lockOn");
  };

  return (
    <div ref={ref} className={cx("nerv-instrument-frame nerv-waveform-frame", className)} {...rest}>
      {showHeader && (
        <div className="nerv-instrument-head nerv-waveform-head">
          <div className="nerv-waveform-title-group">
            <span className="nerv-chart-title">{title}</span>
            {jpLabel && (
              <>
                <span className="nerv-waveform-sep" aria-hidden="true">
                  //
                </span>
                <span className="nerv-chart-jp">{jpLabel}</span>
              </>
            )}
          </div>
          <div className="nerv-waveform-meta">
            <span className="nerv-chart-sub">
              Δφ {phaseOffsetDeg >= 0 ? `+${phaseOffsetDeg}°` : `${phaseOffsetDeg}°`} · COS {convergencePct}%
              {impulseCount > 0 ? ` · PULSE #${impulseCount}` : ""}
            </span>
            <span className="nerv-chart-pill" data-tone={lockState.tone}>
              {lockState.label} · {lockState.jp}
            </span>
          </div>
        </div>
      )}

      <canvas
        ref={canvasRef}
        data-bloom="box"
        className="nerv-instrument-canvas nerv-waveform-canvas"
        style={{ height, cursor: interactive ? "crosshair" : undefined }}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          pointerRef.current.active = false;
        }}
        onPointerDown={handlePointerDown}
        aria-label={`${title} dual-phase waveform`}
      />

      {showLegend && (
        <div className="nerv-chart-legend" style={{ justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--nerv-space-3)" }}>
            <span className="nerv-legend-item">
              <span className="nerv-legend-swatch" style={{ background: "var(--nerv-info)" }} />
              LEADING HARMONIC ({strandCount} STRANDS)
            </span>
            <span className="nerv-legend-item">
              <span className="nerv-legend-swatch" style={{ background: "var(--nerv-harmonic)" }} />
              3D CROSS-SECTION RINGS
            </span>
            {showHarmonicSum && (
              <span className="nerv-legend-item">
                <span className="nerv-legend-swatch" style={{ background: "var(--nerv-alert)" }} />
                COUNTER-PHASE ECHO ({echoCount})
              </span>
            )}
          </div>
          <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-ink-muted)" }}>
            CONVERGENCE {convergencePct}%
          </span>
        </div>
      )}
    </div>
  );
});

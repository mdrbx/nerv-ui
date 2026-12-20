import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "../clock";
import { useNervShell } from "../theme";
import type { BloomCollectStats } from "./bloom-collector";
import { NervPostEngine, type NervPostBackend } from "./post-engine";

export interface NervPostLayerProps {
  /** Override whether the GPU layer is mounted (defaults to `useNervShell().fx === "gpu"`). */
  enabled?: boolean;
  /** Override per-theme selective bloom intensity (0 to 2). */
  bloomIntensity?: number;
  /** Override per-theme film grain intensity (0 to 0.4). */
  grainIntensity?: number;
  /** Override per-theme optical vignette intensity (0 to 1.2). */
  vignetteIntensity?: number;
  /** Override per-theme CRT scanline & chromatic fringe strength (0 to 1.2). */
  crtStrength?: number;
  /** Downscale factor for offscreen DOM bloom buffer (default 0.35). */
  bloomScale?: number;
  /** Minimum ms between DOM emitter scans (default 66 ms). */
  collectIntervalMs?: number;
  /** Backend preference cascade (default "auto": WebGPU -> WebGL2 -> Canvas2D). */
  preferBackend?: "auto" | "webgpu" | "webgl2" | "canvas2d";
  /** Optional root node to scan for [data-bloom] emitters (defaults to document). */
  scopeRoot?: ParentNode;
  /** Fired once the engine resolves its active backend (or "disabled" when inactive). */
  onBackendReady?: (backend: NervPostBackend) => void;
  /** Optional diagnostic callback receiving emitter/occluder/cover counts. */
  onStats?: (stats: BloomCollectStats) => void;
  className?: string;
}

/**
 * Full-viewport selective GPU post-processing layer (`@mdrbx/nerv-ui/post`).
 *
 * Automatically cascades WebGPU (WGSL) -> WebGL2 (GLSL ES 3.00) -> Canvas 2D
 * with zero external dependencies and zero bundler/Turbopack shader plugins.
 * Mounts only when `fx === "gpu"` (or `enabled={true}`) and adapts its optical
 * profile live across all 5 NERV-UI themes.
 */
export function NervPostLayer({
  enabled,
  bloomIntensity,
  grainIntensity,
  vignetteIntensity,
  crtStrength,
  bloomScale = 0.35,
  collectIntervalMs = 66,
  preferBackend = "auto",
  scopeRoot,
  onBackendReady,
  onStats,
  className,
}: NervPostLayerProps) {
  const { theme, fx, skin } = useNervShell();
  const reducedMotion = usePrefersReducedMotion();
  const active = enabled ?? fx === "gpu";

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<NervPostEngine | null>(null);
  const onBackendReadyRef = useRef(onBackendReady);
  const onStatsRef = useRef(onStats);
  onBackendReadyRef.current = onBackendReady;
  onStatsRef.current = onStats;

  // Mount & dispose engine only when activation or backend preference changes
  useEffect(() => {
    if (!active) {
      onBackendReadyRef.current?.("disabled");
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new NervPostEngine(canvas, {
      theme,
      fallbackAccent: skin.accent,
      bloomIntensity,
      grainIntensity,
      vignetteIntensity,
      crtStrength,
      bloomScale,
      collectIntervalMs,
      preferBackend,
      reducedMotion,
      root: scopeRoot,
      onBackendReady: (b) => onBackendReadyRef.current?.(b),
      onStats: (s) => onStatsRef.current?.(s),
    });
    engineRef.current = engine;
    void engine.start();

    return () => {
      engine.dispose();
      if (engineRef.current === engine) {
        engineRef.current = null;
      }
    };
    // Live visual parameters are pushed via updateOptions below without recreating GPU context.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, preferBackend]);

  // Push live theme & parameter updates without tearing down GPU pipelines
  useEffect(() => {
    engineRef.current?.updateOptions({
      theme,
      fallbackAccent: skin.accent,
      bloomIntensity,
      grainIntensity,
      vignetteIntensity,
      crtStrength,
      bloomScale,
      collectIntervalMs,
      reducedMotion,
      root: scopeRoot,
    });
  }, [
    theme,
    skin.accent,
    bloomIntensity,
    grainIntensity,
    vignetteIntensity,
    crtStrength,
    bloomScale,
    collectIntervalMs,
    reducedMotion,
    scopeRoot,
  ]);

  if (!active) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      className={["nerv-post-canvas", className].filter(Boolean).join(" ")}
      data-nerv-post=""
      data-theme={theme}
      aria-hidden="true"
    />
  );
}

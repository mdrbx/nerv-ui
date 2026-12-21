import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { subscribeNervClock, usePrefersReducedMotion } from "../clock";
import { NervPortalScope } from "../shell";
import { useNervSfx, type NervTone } from "../theme";
import { Button } from "../components/Button";
import { EmergencyHex } from "./EmergencyHex";
import { cx } from "../utils/cx";

export type EmergencyTakeoverPattern = "scatter" | "radial" | "diagonal";

export interface EmergencyTakeoverProps {
  open: boolean;
  onDismiss?: () => void;
  label?: string;
  jpLabel?: string;
  code?: string;
  subtitle?: string;
  tone?: Extract<NervTone, "alert" | "warning">;
  /** Ignition propagation pattern across the honeycomb wall (default: "scatter"). */
  pattern?: EmergencyTakeoverPattern;
  /** Optional deterministic seed for scatter ignition (random per open when omitted). */
  seed?: number;
  /** Show the central command banner & hazard bars over the honeycomb wall (default: true). */
  showBanner?: boolean;
  /** Play synthesized Web Audio breach cue when opened (if SFX is enabled). */
  sound?: boolean;
  /** Render inside its parent box instead of taking over the full viewport (useful for demos). */
  contained?: boolean;
  rows?: number;
  cols?: number;
  dismissLabel?: string;
  className?: string;
  style?: CSSProperties;
}

function hash01(a: number, b: number, seed: number): number {
  let h = (a * 374761393 + b * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Full-screen (or contained) mathematically tessellated flat-top honeycomb takeover:
 * tiles pop on in organic anime scatter bursts (or radial / diagonal sweeps) with
 * CRT phosphor ignition flashes and irregular WCAG-safe (<= 2 Hz) cluster inversion.
 */
export function EmergencyTakeover({
  open,
  onDismiss,
  label = "EMERGENCY",
  jpLabel = "非常事態",
  code = "CODE: 601 // PRIORITY AAA",
  subtitle = "ALL PERSONNEL TO LEVEL-1 BATTLE STATIONS",
  tone = "alert",
  pattern = "scatter",
  seed,
  showBanner = true,
  sound = true,
  contained = false,
  rows,
  cols,
  dismissLabel = "ACKNOWLEDGE & STAND DOWN",
  className,
  style,
}: EmergencyTakeoverProps) {
  const reduced = usePrefersReducedMotion();
  const { play } = useNervSfx();

  const hexSize = contained ? 104 : 148;
  const hexHeight = Math.round(hexSize * 0.8660254);
  const gap = contained ? 4 : 6;
  const colStep = Math.round(hexSize * 0.75 + gap);
  const rowStep = Math.round(hexHeight + gap);

  // Fill wide desktop viewports completely edge-to-edge by default
  const effectiveRows = rows ?? (contained ? 5 : 10);
  const effectiveCols = cols ?? (contained ? 9 : 18);

  const [elapsedMs, setElapsedMs] = useState(0);
  const [beatIndex, setBeatIndex] = useState(0);
  const [runSeed, setRunSeed] = useState(() => seed ?? Math.floor(Math.random() * 100000));

  useEffect(() => {
    if (!open) {
      setElapsedMs(0);
      setBeatIndex(0);
      return;
    }
    setRunSeed(seed ?? Math.floor(Math.random() * 100000));
    if (sound) {
      play("breach");
    }
    if (reduced) {
      setElapsedMs(5000);
      return;
    }

    let elapsed = 0;
    let lastTickMs = -999;
    let lastBeat = -1;
    return subscribeNervClock((frame) => {
      elapsed += frame.deltaMs;
      // Quantize state updates to ~40ms steps (25 Hz) during burst ignition, then beat-locked
      if (elapsed < 1500 && elapsed - lastTickMs >= 40) {
        lastTickMs = elapsed;
        setElapsedMs(elapsed);
      } else if (elapsed >= 1500 && lastTickMs < 1500) {
        lastTickMs = 1500;
        setElapsedMs(1500);
      }
      if (frame.beatIndex !== lastBeat) {
        lastBeat = frame.beatIndex;
        setBeatIndex(frame.beatIndex);
      }
    });
  }, [open, sound, reduced, seed, play]);

  useEffect(() => {
    if (!open || contained || !onDismiss || typeof window === "undefined") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onDismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, contained, onDismiss]);

  const activeSeed = seed ?? runSeed;

  const cells = useMemo(() => {
    const centerR = (effectiveRows - 1) * 0.5;
    const centerC = (effectiveCols - 1) * 0.5;
    const maxDist = Math.hypot(centerR, centerC) || 1;
    const maxDiag = Math.max(1, effectiveRows + effectiveCols - 2);

    // 4 organic focal nuclei for authentic anime scatter cluster propagation
    const nuclei = [
      { r: effectiveRows * (0.2 + hash01(1, 2, activeSeed) * 0.25), c: effectiveCols * (0.15 + hash01(3, 4, activeSeed) * 0.25) },
      { r: effectiveRows * (0.55 + hash01(5, 6, activeSeed) * 0.25), c: effectiveCols * (0.6 + hash01(7, 8, activeSeed) * 0.25) },
      { r: effectiveRows * (0.25 + hash01(9, 10, activeSeed) * 0.5), c: effectiveCols * (0.4 + hash01(11, 12, activeSeed) * 0.2) },
      { r: effectiveRows * (0.65 + hash01(13, 14, activeSeed) * 0.2), c: effectiveCols * (0.2 + hash01(15, 16, activeSeed) * 0.25) },
    ];

    const list: Array<{
      key: string;
      r: number;
      c: number;
      left: number;
      top: number;
      igniteAtMs: number;
      groupHash: number;
      checker: boolean;
    }> = [];

    for (let c = 0; c < effectiveCols; c += 1) {
      const yOffset = c % 2 === 1 ? rowStep * 0.5 : 0;
      for (let r = 0; r < effectiveRows; r += 1) {
        const rnd = hash01(r + 11, c + 37, activeSeed);
        let igniteAtMs: number;

        if (pattern === "diagonal") {
          igniteAtMs = ((r + c) / maxDiag) * 950;
        } else if (pattern === "radial") {
          const d = Math.hypot(r - centerR, c - centerC) / maxDist;
          igniteAtMs = Math.max(0, d * 860 + (rnd - 0.5) * 160);
        } else {
          // Organic Evangelion scatter bursts: early rogue pops + multi-nucleus cluster spread
          let minNucleusDist = Infinity;
          for (const n of nuclei) {
            const nd = Math.hypot((r - n.r) / Math.max(1, effectiveRows), (c - n.c) / Math.max(1, effectiveCols));
            if (nd < minNucleusDist) minNucleusDist = nd;
          }
          const clusterBias = Math.min(1, minNucleusDist * 1.65);
          // 65% pure scatter chaos + 35% organic cluster contagion -> non-deterministic anime wall
          const raw = rnd * 0.65 + clusterBias * 0.35;
          // Non-linear ease so a few stark hexes pop immediately, then flood rapidly
          igniteAtMs = Math.pow(raw, 1.35) * 1050;
        }

        list.push({
          key: `${r}-${c}`,
          r,
          c,
          left: c * colStep,
          top: r * rowStep + yOffset,
          igniteAtMs,
          groupHash: hash01(r * 7 + 3, c * 13 + 5, activeSeed + 99),
          checker: (r + c) % 2 === 0,
        });
      }
    }
    return list;
  }, [effectiveRows, effectiveCols, colStep, rowStep, pattern, activeSeed]);

  if (!open) return null;

  const gridW = (effectiveCols - 1) * colStep + hexSize;
  const gridH = (effectiveRows - 1) * rowStep + hexHeight + rowStep * 0.5;
  const litCount = cells.filter((cell) => elapsedMs >= cell.igniteAtMs).length;
  const wallPct = Math.min(100, Math.round((litCount / Math.max(1, cells.length)) * 100));
  const tapeTone = tone === "warning" ? "warning" : undefined;

  const content = (
    <div
      role="alertdialog"
      aria-modal={contained ? undefined : true}
      aria-label={label}
      data-tone={tone}
      data-pattern={pattern}
      data-contained={contained ? "true" : undefined}
      data-bloom-cover={contained ? undefined : ""}
      className={cx("nerv-emergency-takeover", className)}
      style={style}
    >
      {/* True interlocking flat-top honeycomb lattice centered & oversized to bleed off all edges */}
      <div className="nerv-emergency-honeycomb" aria-hidden="true">
        <div
          className="nerv-emergency-lattice"
          style={{ width: gridW, height: gridH }}
        >
          {cells.map((cell) => {
            const baseLit = elapsedMs >= cell.igniteAtMs;
            const beatNoise = hash01(cell.r + beatIndex * 19, cell.c + beatIndex * 31, activeSeed);

            // Organic anime flicker once lit (clamped strictly to 2 Hz NERV clock beat)
            let lit = baseLit;
            let inverted = false;
            if (baseLit && !reduced && elapsedMs > cell.igniteAtMs + 140) {
              if (pattern === "scatter") {
                // Irregular cluster inversions + occasional brief dark dropouts
                if (wallPct >= 95 && beatNoise > 0.88) {
                  lit = false;
                } else {
                  inverted = beatNoise < 0.44;
                }
              } else {
                inverted = wallPct >= 95 && (cell.checker ? beatIndex % 2 === 0 : beatIndex % 2 === 1);
              }
            }

            return (
              <div
                key={cell.key}
                className="nerv-emergency-cell"
                style={{ left: cell.left, top: cell.top }}
              >
                <EmergencyHex
                  label={label}
                  jpLabel={jpLabel}
                  tone={tone}
                  lit={lit}
                  inverted={inverted}
                  ignite={!reduced}
                  size={hexSize}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Atmospheric radial vignette over the honeycomb so central command bar pops */}
      {showBanner && <div className="nerv-emergency-vignette" aria-hidden="true" />}

      {/* Central broadcast command banner framed by counter-scrolling hazard chevron tapes */}
      {showBanner && (
        <div className="nerv-emergency-overlay-bar" data-tone={tone} data-bloom="box text">
          <div className="nerv-hazard-tape nerv-hazard-animated" data-tone={tapeTone} aria-hidden="true" />

          <div className="nerv-emergency-bar-inner">
            <div className="nerv-emergency-bar-meta">
              <span className="nerv-type-mono">{code}</span>
              <span className="nerv-type-title" style={{ color: "var(--_tone)" }}>
                {jpLabel}
              </span>
              <span className="nerv-type-mono">WALL {wallPct}%</span>
            </div>

            <div
              className="nerv-type-display nerv-emergency-headline"
              style={{ fontSize: contained ? "clamp(1.85rem, 4vw, 2.75rem)" : "clamp(2.8rem, 6.5vw, 5.2rem)" }}
            >
              ▲ {label} ▲
            </div>

            {subtitle && (
              <p className="nerv-type-mono nerv-emergency-sub">{subtitle}</p>
            )}

            {onDismiss && (
              <div style={{ marginTop: "0.25rem" }}>
                <Button variant={tone === "alert" ? "danger" : "solid"} size="sm" onClick={onDismiss}>
                  {dismissLabel}
                </Button>
              </div>
            )}
          </div>

          <div
            className="nerv-hazard-tape nerv-hazard-animated nerv-hazard-reverse"
            data-tone={tapeTone}
            aria-hidden="true"
          />
        </div>
      )}
    </div>
  );

  if (contained || typeof document === "undefined") {
    return content;
  }

  return createPortal(<NervPortalScope>{content}</NervPortalScope>, document.body);
}

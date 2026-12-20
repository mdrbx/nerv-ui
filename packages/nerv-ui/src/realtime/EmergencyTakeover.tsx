import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { subscribeNervClock, usePrefersReducedMotion } from "../clock";
import { NervPortalScope } from "../shell";
import { useNervSfx, type NervTone } from "../theme";
import { Button } from "../components/Button";
import { EmergencyHex } from "./EmergencyHex";
import { cx } from "../utils/cx";

export interface EmergencyTakeoverProps {
  open: boolean;
  onDismiss?: () => void;
  label?: string;
  jpLabel?: string;
  code?: string;
  subtitle?: string;
  tone?: Extract<NervTone, "alert" | "warning">;
  /** Play synthesized Web Audio breach cue when opened (if SFX is enabled). */
  sound?: boolean;
  /** Render inside its parent box instead of taking over the full viewport (useful for demos). */
  contained?: boolean;
  rows?: number;
  cols?: number;
  dismissLabel?: string;
  className?: string;
}

/**
 * Full-screen (or contained) mathematically tessellated flat-top honeycomb takeover:
 * tiles sweep in diagonally wave-by-wave until the entire screen becomes an interlocking
 * broadcast alarm wall with WCAG-safe 1 Hz alternating pulse and Escape dismissal.
 */
export function EmergencyTakeover({
  open,
  onDismiss,
  label = "EMERGENCY",
  jpLabel = "非常事態",
  code = "CODE: 601 // PRIORITY AAA",
  subtitle = "ALL PERSONNEL TO LEVEL-1 BATTLE STATIONS",
  tone = "alert",
  sound = true,
  contained = false,
  rows,
  cols,
  dismissLabel = "ACKNOWLEDGE & STAND DOWN",
  className,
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
  const maxWave = effectiveRows + effectiveCols;

  const [waveStep, setWaveStep] = useState(0);
  const [beatPhase, setBeatPhase] = useState(false);

  useEffect(() => {
    if (!open) {
      setWaveStep(0);
      setBeatPhase(false);
      return;
    }
    if (sound) {
      play("breach");
    }
    if (reduced) {
      setWaveStep(maxWave);
      return;
    }

    let elapsed = 0;
    let lastBeat = -1;
    return subscribeNervClock((frame) => {
      elapsed += frame.deltaMs;
      // Crisp 65 ms wave front propagation across diagonals
      const step = Math.min(maxWave, Math.floor(elapsed / 65) + 1);
      setWaveStep((prev) => (prev === step ? prev : step));
      if (frame.beatIndex !== lastBeat) {
        lastBeat = frame.beatIndex;
        setBeatPhase(frame.beatHigh);
      }
    });
  }, [open, sound, reduced, maxWave, play]);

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

  const cells = useMemo(() => {
    const list: Array<{
      key: string;
      r: number;
      c: number;
      left: number;
      top: number;
      diag: number;
      checker: boolean;
    }> = [];
    for (let c = 0; c < effectiveCols; c += 1) {
      const yOffset = c % 2 === 1 ? rowStep * 0.5 : 0;
      for (let r = 0; r < effectiveRows; r += 1) {
        list.push({
          key: `${r}-${c}`,
          r,
          c,
          left: c * colStep,
          top: r * rowStep + yOffset,
          diag: r + c,
          checker: (r + c) % 2 === 0,
        });
      }
    }
    return list;
  }, [effectiveRows, effectiveCols, colStep, rowStep]);

  if (!open) return null;

  const gridW = (effectiveCols - 1) * colStep + hexSize;
  const gridH = (effectiveRows - 1) * rowStep + hexHeight + rowStep * 0.5;
  const wallComplete = waveStep >= maxWave;
  const tapeTone = tone === "warning" ? "warning" : undefined;

  const content = (
    <div
      role="alertdialog"
      aria-modal={contained ? undefined : true}
      aria-label={label}
      data-tone={tone}
      data-contained={contained ? "true" : undefined}
      data-bloom-cover={contained ? undefined : ""}
      className={cx("nerv-emergency-takeover", className)}
    >
      {/* True interlocking flat-top honeycomb lattice centered & oversized to bleed off all edges */}
      <div className="nerv-emergency-honeycomb" aria-hidden="true">
        <div
          className="nerv-emergency-lattice"
          style={{ width: gridW, height: gridH }}
        >
          {cells.map((cell) => {
            const lit = cell.diag < waveStep;
            const inverted = wallComplete && !reduced && (cell.checker ? beatPhase : !beatPhase);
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
                  size={hexSize}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Atmospheric radial vignette over the honeycomb so central command bar pops */}
      <div className="nerv-emergency-vignette" aria-hidden="true" />

      {/* Central broadcast command banner framed by counter-scrolling hazard chevron tapes */}
      <div className="nerv-emergency-overlay-bar" data-tone={tone} data-bloom="box text">
        <div className="nerv-hazard-tape nerv-hazard-animated" data-tone={tapeTone} aria-hidden="true" />

        <div className="nerv-emergency-bar-inner">
          <div className="nerv-emergency-bar-meta">
            <span className="nerv-type-mono">{code}</span>
            <span className="nerv-type-title" style={{ color: "var(--_tone)" }}>
              {jpLabel}
            </span>
            <span className="nerv-type-mono">
              WALL {Math.min(100, Math.round((waveStep / Math.max(1, maxWave)) * 100))}%
            </span>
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
    </div>
  );

  if (contained || typeof document === "undefined") {
    return content;
  }

  return createPortal(<NervPortalScope>{content}</NervPortalScope>, document.body);
}

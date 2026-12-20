import { forwardRef, type CSSProperties, type HTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { clampFlashHz, safeFlashPeriodMs } from "../clock";
import { NervPortalScope } from "../shell";
import type { NervTone } from "../theme";
import { Button } from "../components/Button";
import { cx } from "../utils/cx";

export type AlertFlashVariant = "emergency" | "danger" | "alert";

export interface AlertFlashProps extends HTMLAttributes<HTMLDivElement> {
  /** Giant scrolling alarm word (e.g. "EMERGENCY", "PATTERN BLUE", "REFUSED"). */
  word?: string;
  jpPlate?: string;
  code?: string;
  /** Three broadcast alarm treatments: emergency (vermilion), danger (amber hazard), alert (high-contrast frame). */
  variant?: AlertFlashVariant;
  tone?: Extract<NervTone, "alert" | "warning" | "accent">;
  /**
   * Requested strobe rate in Hz. Strictly clamped in code to WCAG 2.3.1 safe ceiling
   * (NERV_MAX_FLASH_HZ = 3 Hz). Pass 0 to disable strobing.
   */
  rateHz?: number;
  fullScreen?: boolean;
  onDismiss?: () => void;
}

const VARIANT_DEFAULTS: Record<
  AlertFlashVariant,
  { tone: Extract<NervTone, "alert" | "warning" | "accent">; jp: string; code: string; tag: string }
> = {
  emergency: {
    tone: "alert",
    jp: "非常事態",
    code: "CODE: 601 // LEVEL-1",
    tag: "PRIORITY AAA",
  },
  danger: {
    tone: "warning",
    jp: "危険警告",
    code: "HAZARD // CONTAMINATION",
    tag: "CAUTION BAND",
  },
  alert: {
    tone: "accent",
    jp: "警戒警報",
    code: "MAGI // PATTERN BLUE",
    tag: "INTERCEPT ACTIVE",
  },
};

/**
 * Kinetic broadcast alarm card with opposing counter-scrolling hazard chevron tapes,
 * blinking Kanji classification plates, and WCAG 2.3.1 hard-clamped flash frequency (<= 3 Hz).
 */
export const AlertFlash = forwardRef<HTMLDivElement, AlertFlashProps>(function AlertFlash(
  {
    word = "EMERGENCY",
    jpPlate,
    code,
    variant = "emergency",
    tone,
    rateHz = 1,
    fullScreen = false,
    onDismiss,
    className,
    style,
    ...rest
  },
  ref
) {
  const preset = VARIANT_DEFAULTS[variant];
  const resolvedTone = tone ?? preset.tone;
  const resolvedJp = jpPlate ?? preset.jp;
  const resolvedCode = code ?? preset.code;

  const safeHz = clampFlashHz(rateHz);
  const periodMs = safeFlashPeriodMs(safeHz);
  const strobeOn = safeHz > 0 && Number.isFinite(periodMs);

  const cssVars: CSSProperties = {
    ...style,
    ...(strobeOn ? ({ "--_flash-period": `${Math.round(periodMs)}ms` } as CSSProperties) : {}),
  };

  const tapeTone = resolvedTone === "warning" ? "warning" : undefined;

  const content = (
    <div
      ref={ref}
      role="alert"
      aria-live="assertive"
      data-tone={resolvedTone}
      data-variant={variant}
      data-strobe={strobeOn ? "true" : "false"}
      data-clamped-hz={safeHz}
      data-fullscreen={fullScreen ? "true" : undefined}
      data-bloom-cover={fullScreen ? "" : undefined}
      className={cx("nerv-alert-flash", className)}
      style={cssVars}
      {...rest}
    >
      {/* Top forward-scrolling hazard tape */}
      <div className="nerv-hazard-tape nerv-hazard-animated" data-tone={tapeTone} aria-hidden="true" />

      {/* Top technical classification strip */}
      <div className="nerv-alert-meta">
        <div className="nerv-alert-plates">
          <span className="nerv-alert-kanji-plate">{resolvedJp}</span>
          <span className="nerv-alert-tag">{preset.tag}</span>
        </div>

        <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-ink-muted)" }}>
          {resolvedCode} · {safeHz.toFixed(1)} HZ (WCAG ≤ 3.0 HZ)
        </span>

        {onDismiss && (
          <Button size="sm" variant="ghost" onClick={onDismiss}>
            DISMISS
          </Button>
        )}
      </div>

      {/* Main kinetic marquee band with side vertical kanji stamps */}
      <div className="nerv-alert-flash-band" data-bloom="box text">
        <div className="nerv-alert-side-stamp" aria-hidden="true">
          <span>{resolvedJp}</span>
        </div>

        <div className="nerv-alert-marquee-viewport">
          <div className="nerv-alert-marquee-track" aria-hidden="true">
            {Array.from({ length: 8 }, (_, idx) => (
              <span key={idx} className="nerv-alert-word">
                <span className="nerv-alert-tri">▲</span> {word}
              </span>
            ))}
          </div>
        </div>

        <div className="nerv-alert-side-stamp" aria-hidden="true">
          <span>{resolvedJp}</span>
        </div>

        <span
          style={{
            position: "absolute",
            width: 1,
            height: 1,
            overflow: "hidden",
            clip: "rect(0, 0, 0, 0)",
          }}
        >
          {word}
        </span>
      </div>

      {/* Bottom reverse-scrolling hazard tape */}
      <div
        className="nerv-hazard-tape nerv-hazard-animated nerv-hazard-reverse"
        data-tone={tapeTone}
        aria-hidden="true"
      />
    </div>
  );

  if (fullScreen && typeof document !== "undefined") {
    return createPortal(<NervPortalScope>{content}</NervPortalScope>, document.body);
  }

  return content;
});

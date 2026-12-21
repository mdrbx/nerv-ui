import { forwardRef, type HTMLAttributes } from "react";
import type { NervTone } from "../theme";
import { cx } from "../utils/cx";

export interface EmergencyHexProps extends HTMLAttributes<HTMLDivElement> {
  label?: string;
  jpLabel?: string;
  /** Optional micro code displayed above the bottom chevron (e.g. "01", "A-7"). */
  code?: string;
  tone?: Extract<NervTone, "alert" | "warning" | "accent" | "nominal">;
  /** Illuminated solid fill state. */
  lit?: boolean;
  /** Alternate high-contrast broadcast frame (dark core + bright inner bars & triangles). */
  inverted?: boolean;
  /** Snap incandescent CRT phosphor flash (~210 ms) when illuminated. */
  ignite?: boolean;
  /** Width in pixels (height scales to exact flat-top hexagon geometry: W * sqrt(3)/2). */
  size?: number;
}

const TONE_VAR: Record<NonNullable<EmergencyHexProps["tone"]>, string> = {
  alert: "var(--nerv-alert)",
  warning: "var(--nerv-warning)",
  accent: "var(--nerv-accent)",
  nominal: "var(--nerv-nominal)",
};

const TONE_INK: Record<NonNullable<EmergencyHexProps["tone"]>, string> = {
  alert: "var(--nerv-alert-ink)",
  warning: "var(--nerv-warning-ink)",
  accent: "var(--nerv-accent-ink)",
  nominal: "var(--nerv-nominal-ink)",
};

/**
 * Architectural flat-top hexagonal emergency warning tile:
 * double-beveled hex perimeter, top ▲ chevron, ruled high-contrast center banner
 * with English + Japanese typography, and bottom ▼ chevron.
 */
export const EmergencyHex = forwardRef<HTMLDivElement, EmergencyHexProps>(
  function EmergencyHex(
    {
      label = "EMERGENCY",
      jpLabel,
      code,
      tone = "alert",
      lit = true,
      inverted = false,
      ignite = false,
      size = 128,
      className,
      style,
      ...rest
    },
    ref
  ) {
    const height = Math.round(size * 0.8660254);
    const accent = TONE_VAR[tone];
    const ink = TONE_INK[tone];

    const solidFill = lit && !inverted;
    const bodyFill = solidFill ? accent : "var(--nerv-bg)";
    const fg = solidFill ? ink : accent;
    const bandBg = solidFill ? ink : accent;
    const bandFg = solidFill ? accent : ink;

    return (
      <div
        ref={ref}
        data-tone={tone}
        data-lit={lit ? "true" : "false"}
        data-inverted={inverted ? "true" : undefined}
        data-ignite={ignite && lit ? "true" : undefined}
        data-bloom={lit ? "box" : undefined}
        className={cx("nerv-emergency-hex", className)}
        style={{ width: size, height, ...style }}
        {...rest}
      >
        <svg viewBox="0 0 140 122" width={size} height={height} aria-hidden="true">
          {/* Outer flat-top hexagon */}
          <polygon
            points="35,2 105,2 138,61 105,120 35,120 2,61"
            fill={bodyFill}
            stroke={accent}
            strokeWidth={lit ? "2.6" : "1.6"}
            strokeLinejoin="miter"
          />

          {/* Inner chamfered border */}
          <polygon
            points="39,9 101,9 130,61 101,113 39,113 10,61"
            fill="none"
            stroke={fg}
            strokeOpacity={lit ? 0.8 : 0.35}
            strokeWidth="1.25"
          />

          {/* Top warning triangle ▲ */}
          <polygon points="70,15 59,33 81,33" fill={fg} />
          <polygon
            points="70,21 65,30 75,30"
            fill={bodyFill}
            fillOpacity={lit ? 0.35 : 0}
          />

          {/* Horizontal framing rails across the hex belly */}
          <line x1="15" y1="41" x2="125" y2="41" stroke={fg} strokeWidth="1.8" />
          <line x1="15" y1="81" x2="125" y2="81" stroke={fg} strokeWidth="1.8" />

          {/* High-contrast inner label band */}
          <polygon
            points="16,43 124,43 129,61 124,79 16,79 11,61"
            fill={lit ? bandBg : "none"}
            fillOpacity={lit ? (inverted ? 0.94 : 0.14) : 0}
          />

          {/* Primary condensed broadcast word */}
          <text
            x="70"
            y={jpLabel ? "60" : "66"}
            textAnchor="middle"
            fill={inverted && lit ? bandFg : fg}
            fontSize={label.length > 10 ? "13.5" : "16.5"}
            fontWeight="700"
            letterSpacing="1.6"
            fontFamily="var(--nerv-font-display)"
          >
            {label}
          </text>

          {/* Secondary Japanese subtitle */}
          {jpLabel && (
            <text
              x="70"
              y="74"
              textAnchor="middle"
              fill={inverted && lit ? bandFg : fg}
              fillOpacity={inverted && lit ? 0.92 : 0.88}
              fontSize="9.5"
              fontWeight="800"
              letterSpacing="1.4"
              fontFamily="var(--nerv-font-title)"
            >
              {jpLabel}
            </text>
          )}

          {/* Optional micro channel code */}
          {code && (
            <text
              x="70"
              y="91"
              textAnchor="middle"
              fill={fg}
              fillOpacity="0.78"
              fontSize="7"
              fontFamily="var(--nerv-font-mono)"
            >
              {code}
            </text>
          )}

          {/* Bottom warning triangle ▼ */}
          <polygon points="70,107 59,89 81,89" fill={fg} />
        </svg>
      </div>
    );
  }
);

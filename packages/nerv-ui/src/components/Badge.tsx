import { forwardRef, type HTMLAttributes } from "react";
import type { NervTone } from "../theme";
import { cx } from "../utils/cx";

export type BadgeVariant = "outline" | "solid" | "subtle";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: NervTone;
  variant?: BadgeVariant;
  /** Show non-color geometric signifier (critical for Mono & color-blind accessibility). */
  showGlyph?: boolean;
  /** Pulse on the shared NERV clock beat. */
  pulse?: boolean;
}

const TONE_GLYPH: Record<NervTone, string> = {
  accent: "■",
  nominal: "●",
  warning: "◆",
  alert: "▲",
  info: "◇",
  harmonic: "◈",
  neutral: "▪",
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  {
    tone = "accent",
    variant = "outline",
    showGlyph = true,
    pulse = false,
    className,
    children,
    ...rest
  },
  ref
) {
  return (
    <span
      ref={ref}
      data-tone={tone}
      data-variant={variant}
      data-bloom={variant === "solid" && tone === "alert" ? "box" : undefined}
      className={cx("nerv-badge", pulse && "nerv-pulse", className)}
      {...rest}
    >
      {showGlyph && (
        <span className="nerv-badge-glyph" aria-hidden="true">
          {TONE_GLYPH[tone]}
        </span>
      )}
      {children}
    </span>
  );
});

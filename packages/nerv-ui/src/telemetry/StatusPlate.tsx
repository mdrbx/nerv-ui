import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import type { NervTone } from "../theme";
import { cx } from "../utils/cx";

export interface StatusPlateProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  jpLabel?: string;
  tone?: NervTone;
  /** Fill the plate solid; defaults to automatic solid fill when tone is "alert". */
  filled?: boolean;
  /** ARIA live region politeness; announces telemetry state transitions without interrupting. */
  live?: "polite" | "assertive" | "off";
  /** Synchronized beat blink on critical alert states. */
  blink?: boolean;
}

const PLATE_GLYPH: Record<NervTone, string> = {
  accent: "■",
  nominal: "●",
  warning: "◆",
  alert: "▲",
  info: "◇",
  harmonic: "◈",
  neutral: "▪",
};

export const StatusPlate = forwardRef<HTMLDivElement, StatusPlateProps>(function StatusPlate(
  {
    label,
    jpLabel,
    tone = "nominal",
    filled,
    live = "polite",
    blink = false,
    className,
    ...rest
  },
  ref
) {
  const isFilled = filled ?? tone === "alert";

  return (
    <div
      ref={ref}
      role="status"
      aria-live={live}
      data-tone={tone}
      data-filled={isFilled ? "true" : "false"}
      data-bloom={isFilled ? "box" : undefined}
      className={cx("nerv-status-plate", blink && "nerv-blink", className)}
      {...rest}
    >
      <span aria-hidden="true">{PLATE_GLYPH[tone]}</span>
      <span>{label}</span>
      {jpLabel && <span className="nerv-status-plate-jp">{jpLabel}</span>}
    </div>
  );
});

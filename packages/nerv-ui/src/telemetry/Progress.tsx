import { forwardRef } from "react";
import { Progress as BaseProgress } from "@base-ui/react/progress";
import type { NervTone } from "../theme";
import { cx } from "../utils/cx";

export interface ProgressProps {
  label?: string;
  /** Value between min and max; pass null for indeterminate mode. */
  value: number | null;
  min?: number;
  max?: number;
  tone?: Extract<NervTone, "accent" | "nominal" | "warning" | "alert" | "info">;
  showValue?: boolean;
  unit?: string;
  segmented?: boolean;
  box?: boolean;
  className?: string;
}

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  {
    label,
    value,
    min = 0,
    max = 100,
    tone = "accent",
    showValue = true,
    unit = "%",
    segmented = true,
    box = false,
    className,
  },
  ref
) {
  const isIndeterminate = value === null;
  const clamped =
    value === null ? null : Math.max(min, Math.min(max, value));
  const pct =
    clamped === null
      ? 0
      : Math.round(((clamped - min) / Math.max(1, max - min)) * 100);

  return (
    <BaseProgress.Root
      ref={ref}
      value={clamped}
      min={min}
      max={max}
      data-tone={tone}
      data-segmented={segmented ? "true" : "false"}
      data-boxed={box ? "true" : "false"}
      className={cx("nerv-progress", className)}
    >
      {(label || showValue) && (
        <div className="nerv-progress-head">
          {label ? (
            <BaseProgress.Label className="nerv-progress-label">
              {label}
            </BaseProgress.Label>
          ) : (
            <span />
          )}
          {showValue && (
            <BaseProgress.Value className="nerv-progress-val">
              {() => (isIndeterminate ? "SYNCING..." : `${pct}${unit}`)}
            </BaseProgress.Value>
          )}
        </div>
      )}
      <BaseProgress.Track className="nerv-progress-track">
        <BaseProgress.Indicator className="nerv-progress-indicator" />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
});

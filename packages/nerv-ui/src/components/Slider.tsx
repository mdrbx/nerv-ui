import { forwardRef, useId, useState } from "react";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { cx } from "../utils/cx";

export interface SliderProps {
  label?: string;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  unit?: string;
  /** Optional threshold marker drawn across the track */
  threshold?: number;
  showValue?: boolean;
  disabled?: boolean;
  name?: string;
  onValueChange?: (value: number) => void;
  className?: string;
}

export const Slider = forwardRef<HTMLDivElement, SliderProps>(function Slider(
  {
    label,
    min = 0,
    max = 100,
    step = 1,
    value,
    defaultValue = 50,
    unit = "",
    threshold,
    showValue = true,
    disabled,
    name,
    onValueChange,
    className,
  },
  ref
) {
  const labelId = useId();
  const isControlled = value !== undefined;
  const [internal, setInternal] = useState(defaultValue);
  const current = isControlled ? value : internal;

  const range = Math.max(1, max - min);
  const thresholdPct =
    threshold !== undefined
      ? Math.max(0, Math.min(100, ((threshold - min) / range) * 100))
      : null;

  return (
    <BaseSlider.Root
      ref={ref}
      min={min}
      max={max}
      step={step}
      value={value}
      defaultValue={defaultValue}
      disabled={disabled}
      name={name}
      aria-labelledby={label ? labelId : undefined}
      className={cx("nerv-slider", className)}
      onValueChange={(next) => {
        const numeric = Array.isArray(next) ? (next[0] ?? min) : next;
        if (!isControlled) setInternal(numeric);
        onValueChange?.(numeric);
      }}
    >
      {(label || showValue) && (
        <div className="nerv-slider-header">
          {label ? (
            <span id={labelId} className="nerv-field-label">
              {label}
            </span>
          ) : (
            <span />
          )}
          {showValue && (
            <BaseSlider.Value className="nerv-slider-value">
              {() => `${current}${unit}`}
            </BaseSlider.Value>
          )}
        </div>
      )}

      <BaseSlider.Control className="nerv-slider-control">
        <BaseSlider.Track className="nerv-slider-track">
          <BaseSlider.Indicator className="nerv-slider-indicator" />
          {thresholdPct !== null && (
            <span
              className="nerv-slider-threshold"
              style={{ left: `${thresholdPct}%` }}
              aria-hidden="true"
            />
          )}
          <BaseSlider.Thumb
            className="nerv-slider-thumb"
            aria-label={label ?? "Value"}
          />
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
});

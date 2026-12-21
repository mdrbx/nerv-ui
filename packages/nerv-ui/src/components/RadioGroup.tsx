import { forwardRef, useId, type ReactNode } from "react";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export interface RadioOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  label?: string;
  name?: string;
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  orientation?: "vertical" | "horizontal";
  disabled?: boolean;
  onValueChange?: (value: string) => void;
  className?: string;
}

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  {
    label,
    name,
    options,
    value,
    defaultValue,
    orientation = "vertical",
    disabled,
    onValueChange,
    className,
  },
  ref
) {
  const labelId = useId();
  const { play } = useNervSfx();

  return (
    <div className={cx("nerv-field", className)}>
      {label && (
        <span id={labelId} className="nerv-field-label">
          {label}
        </span>
      )}
      <BaseRadioGroup
        ref={ref}
        name={name}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        aria-labelledby={label ? labelId : undefined}
        data-orientation={orientation}
        className="nerv-radio-group"
        onValueChange={(next) => {
          play("select");
          onValueChange?.(String(next));
        }}
      >
        {options.map((opt) => {
          const itemDisabled = Boolean(disabled || opt.disabled);
          return (
            <label
              key={opt.value}
              className="nerv-radio-row"
              data-disabled={itemDisabled ? "true" : undefined}
            >
              <BaseRadio.Root
                value={opt.value}
                disabled={itemDisabled}
                className="nerv-radio"
              >
                <BaseRadio.Indicator className="nerv-radio-indicator" />
              </BaseRadio.Root>
              <span className="nerv-check-text">
                <span className="nerv-check-label">{opt.label}</span>
                {opt.description && <span className="nerv-check-desc">{opt.description}</span>}
              </span>
            </label>
          );
        })}
      </BaseRadioGroup>
    </div>
  );
});

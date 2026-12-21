import { forwardRef, type ReactNode } from "react";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export interface ToggleGroupOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface ToggleGroupProps {
  options: ToggleGroupOption[];
  value?: string[];
  defaultValue?: string[];
  multiple?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  onValueChange?: (values: string[]) => void;
  className?: string;
}

export const ToggleGroup = forwardRef<HTMLDivElement, ToggleGroupProps>(function ToggleGroup(
  {
    options,
    value,
    defaultValue,
    multiple = true,
    fullWidth = false,
    disabled = false,
    ariaLabel,
    onValueChange,
    className,
  },
  ref
) {
  const { play } = useNervSfx();

  return (
    <BaseToggleGroup
      ref={ref}
      value={value}
      defaultValue={defaultValue}
      multiple={multiple}
      disabled={disabled}
      aria-label={ariaLabel}
      data-full-width={fullWidth ? "true" : undefined}
      className={cx("nerv-toggle-group", className)}
      onValueChange={(next) => {
        play("cut");
        onValueChange?.(next.map(String));
      }}
    >
      {options.map((opt) => (
        <BaseToggle
          key={opt.value}
          value={opt.value}
          disabled={disabled || opt.disabled}
          className="nerv-toggle-item nerv-pressable"
        >
          {opt.label}
        </BaseToggle>
      ))}
    </BaseToggleGroup>
  );
});

import { forwardRef, useState, type ReactNode } from "react";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export interface SegmentedOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps {
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  ariaLabel?: string;
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
}

export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(
  function SegmentedControl(
    {
      options,
      value,
      defaultValue,
      onValueChange,
      ariaLabel,
      fullWidth = false,
      disabled = false,
      className,
    },
    ref
  ) {
    const { play } = useNervSfx();
    const isControlled = value !== undefined;
    const fallback = defaultValue ?? options[0]?.value ?? "";
    const [internal, setInternal] = useState(fallback);
    const active = isControlled ? value : internal;

    return (
      <BaseToggleGroup
        ref={ref}
        multiple={false}
        value={active ? [active] : []}
        disabled={disabled}
        aria-label={ariaLabel}
        data-full-width={fullWidth ? "true" : undefined}
        className={cx("nerv-seg-group", className)}
        onValueChange={(nextGroup) => {
          const next = nextGroup[0];
          // Segmented controls always keep one active selection
          if (!next || next === active) return;
          play("select");
          if (!isControlled) setInternal(next);
          onValueChange?.(next);
        }}
      >
        {options.map((opt) => (
          <BaseToggle
            key={opt.value}
            value={opt.value}
            disabled={disabled || opt.disabled}
            className="nerv-seg-item nerv-pressable"
          >
            {opt.label}
          </BaseToggle>
        ))}
      </BaseToggleGroup>
    );
  }
);

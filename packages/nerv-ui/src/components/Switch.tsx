import { forwardRef, useId, useState, type ReactNode } from "react";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export interface SwitchProps {
  id?: string;
  label?: ReactNode;
  description?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  showStateText?: boolean;
  onLabel?: string;
  offLabel?: string;
  onCheckedChange?: (checked: boolean) => void;
  className?: string;
}

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  {
    id,
    label,
    description,
    checked,
    defaultChecked = false,
    disabled,
    required,
    name,
    showStateText = true,
    onLabel = "ON",
    offLabel = "OFF",
    onCheckedChange,
    className,
  },
  ref
) {
  const autoId = useId();
  const switchId = id ?? autoId;
  const { play } = useNervSfx();
  const isControlled = checked !== undefined;
  const [internal, setInternal] = useState(defaultChecked);
  const active = isControlled ? checked : internal;

  return (
    <label
      htmlFor={switchId}
      className={cx("nerv-switch-row", className)}
      data-disabled={disabled ? "true" : undefined}
    >
      <BaseSwitch.Root
        ref={ref}
        id={switchId}
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        required={required}
        name={name}
        className="nerv-switch"
        onCheckedChange={(next) => {
          play("cut");
          if (!isControlled) setInternal(next);
          onCheckedChange?.(next);
        }}
      >
        <BaseSwitch.Thumb className="nerv-switch-thumb" />
      </BaseSwitch.Root>
      {showStateText && (
        <span className="nerv-switch-state" data-checked={active ? "true" : "false"} aria-hidden="true">
          {active ? onLabel : offLabel}
        </span>
      )}
      {(label || description) && (
        <span className="nerv-check-text">
          {label && <span className="nerv-check-label">{label}</span>}
          {description && <span className="nerv-check-desc">{description}</span>}
        </span>
      )}
    </label>
  );
});

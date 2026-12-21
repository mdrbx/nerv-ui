import { forwardRef, useId, type ReactNode } from "react";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export interface CheckboxProps {
  id?: string;
  label?: ReactNode;
  description?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  value?: string;
  onCheckedChange?: (checked: boolean) => void;
  className?: string;
}

export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(function Checkbox(
  {
    id,
    label,
    description,
    checked,
    defaultChecked,
    indeterminate,
    disabled,
    required,
    name,
    value,
    onCheckedChange,
    className,
  },
  ref
) {
  const autoId = useId();
  const checkboxId = id ?? autoId;
  const { play } = useNervSfx();

  return (
    <label
      htmlFor={checkboxId}
      className={cx("nerv-check-row", className)}
      data-disabled={disabled ? "true" : undefined}
    >
      <BaseCheckbox.Root
        ref={ref}
        id={checkboxId}
        checked={checked}
        defaultChecked={defaultChecked}
        indeterminate={indeterminate}
        disabled={disabled}
        required={required}
        name={name}
        value={value}
        className="nerv-checkbox"
        onCheckedChange={(next) => {
          play("cut");
          onCheckedChange?.(next);
        }}
      >
        <BaseCheckbox.Indicator className="nerv-checkbox-indicator" keepMounted={false}>
          {indeterminate ? (
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
              <rect x="1.5" y="4.25" width="7" height="1.5" fill="currentColor" />
            </svg>
          ) : (
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path
                d="M2 6.2L4.7 9L10 3"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="square"
              />
            </svg>
          )}
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      {(label || description) && (
        <span className="nerv-check-text">
          {label && <span className="nerv-check-label">{label}</span>}
          {description && <span className="nerv-check-desc">{description}</span>}
        </span>
      )}
    </label>
  );
});

import {
  forwardRef,
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export type InputSize = "sm" | "md" | "lg";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "prefix"> {
  label?: string;
  hint?: string;
  error?: string;
  size?: InputSize;
  prefix?: ReactNode;
  suffix?: ReactNode;
  clearable?: boolean;
  onClear?: () => void;
  wrapperClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    label,
    hint,
    error,
    size = "md",
    prefix,
    suffix,
    clearable = false,
    onClear,
    value,
    defaultValue,
    onChange,
    disabled,
    className,
    wrapperClassName,
    ...rest
  },
  ref
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const descId = error || hint ? `${inputId}-desc` : undefined;
  const { play } = useNervSfx();

  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState(
    defaultValue !== undefined ? String(defaultValue) : ""
  );
  const currentValue = isControlled ? String(value ?? "") : uncontrolledValue;
  const showClear = clearable && !disabled && currentValue.length > 0;

  return (
    <div className={cx("nerv-field", wrapperClassName)}>
      {label && (
        <label htmlFor={inputId} className="nerv-field-label">
          {label}
        </label>
      )}
      <div
        className="nerv-input-frame"
        data-invalid={error ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
      >
        {prefix && <span className="nerv-input-addon">{prefix}</span>}
        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={descId}
          data-size={size}
          className={cx("nerv-input", className)}
          value={isControlled ? value : uncontrolledValue}
          onChange={(event) => {
            if (!isControlled) setUncontrolledValue(event.target.value);
            onChange?.(event);
          }}
          {...rest}
        />
        {showClear && (
          <button
            type="button"
            className="nerv-input-clear"
            aria-label={label ? `Clear ${label}` : "Clear input"}
            onClick={() => {
              play("cut");
              if (!isControlled) setUncontrolledValue("");
              onClear?.();
            }}
          >
            ✕
          </button>
        )}
        {suffix && <span className="nerv-input-addon">{suffix}</span>}
      </div>
      {error ? (
        <span id={descId} className="nerv-field-error" role="alert">
          <span aria-hidden="true">▲</span>
          {error}
        </span>
      ) : hint ? (
        <span id={descId} className="nerv-field-hint">
          {hint}
        </span>
      ) : null}
    </div>
  );
});

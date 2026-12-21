import { forwardRef, useId, useState, type TextareaHTMLAttributes } from "react";
import { cx } from "../utils/cx";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  showCount?: boolean;
  wrapperClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    id,
    label,
    hint,
    error,
    showCount = false,
    maxLength,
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
  const areaId = id ?? autoId;
  const descId = error || hint ? `${areaId}-desc` : undefined;
  const isControlled = value !== undefined;
  const [internal, setInternal] = useState(
    defaultValue !== undefined ? String(defaultValue) : ""
  );
  const currentLength = isControlled ? String(value ?? "").length : internal.length;

  return (
    <div className={cx("nerv-field", wrapperClassName)}>
      {label && (
        <label htmlFor={areaId} className="nerv-field-label">
          {label}
        </label>
      )}
      <div
        className="nerv-input-frame"
        data-invalid={error ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
      >
        <textarea
          ref={ref}
          id={areaId}
          disabled={disabled}
          maxLength={maxLength}
          aria-invalid={error ? true : undefined}
          aria-describedby={descId}
          className={cx("nerv-textarea", className)}
          value={isControlled ? value : internal}
          onChange={(event) => {
            if (!isControlled) setInternal(event.target.value);
            onChange?.(event);
          }}
          {...rest}
        />
      </div>
      {(error || hint || showCount) && (
        <div className="nerv-textarea-footer">
          {error ? (
            <span id={descId} className="nerv-field-error" role="alert">
              <span aria-hidden="true">▲</span>
              {error}
            </span>
          ) : hint ? (
            <span id={descId} className="nerv-field-hint">
              {hint}
            </span>
          ) : (
            <span />
          )}
          {showCount && (
            <span className="nerv-field-hint">
              {currentLength}
              {maxLength ? ` / ${maxLength}` : " CHARS"}
            </span>
          )}
        </div>
      )}
    </div>
  );
});

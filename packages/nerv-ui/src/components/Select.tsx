import { forwardRef, useId } from "react";
import { Select as BaseSelect } from "@base-ui/react/select";
import { NervPortalScope } from "../shell";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  id?: string;
  label?: string;
  hint?: string;
  error?: string;
  placeholder?: string;
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  wrapperClassName?: string;
}

export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  {
    id,
    label,
    hint,
    error,
    placeholder = "SELECT OPTION...",
    options,
    value,
    defaultValue,
    disabled,
    required,
    name,
    onValueChange,
    className,
    wrapperClassName,
  },
  ref
) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const labelId = `${selectId}-label`;
  const { play } = useNervSfx();

  const labelByValue = new Map(options.map((o) => [o.value, o.label]));

  return (
    <div className={cx("nerv-field", wrapperClassName)}>
      {label && (
        <span id={labelId} className="nerv-field-label">
          {label}
        </span>
      )}

      <BaseSelect.Root
        id={selectId}
        name={name}
        required={required}
        disabled={disabled}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => {
          if (next === null) return;
          play("select");
          onValueChange?.(String(next));
        }}
      >
        <BaseSelect.Trigger
          ref={ref}
          aria-labelledby={label ? labelId : undefined}
          aria-invalid={error ? true : undefined}
          className={cx("nerv-select-trigger", className)}
        >
          <BaseSelect.Value className="nerv-select-value" placeholder={placeholder}>
            {(val) => (val ? (labelByValue.get(String(val)) ?? String(val)) : placeholder)}
          </BaseSelect.Value>
          <BaseSelect.Icon className="nerv-select-icon">
            <svg width="10" height="6" viewBox="0 0 10 6" fill="currentColor" aria-hidden="true">
              <path d="M0 0L5 6L10 0H0Z" />
            </svg>
          </BaseSelect.Icon>
        </BaseSelect.Trigger>

        <BaseSelect.Portal>
          <NervPortalScope>
            <BaseSelect.Positioner sideOffset={4} className="nerv-popup-positioner">
              <BaseSelect.Popup className="nerv-listbox-popup">
                <BaseSelect.List>
                  {options.map((opt) => (
                    <BaseSelect.Item
                      key={opt.value}
                      value={opt.value}
                      disabled={opt.disabled}
                      className="nerv-listbox-item"
                    >
                      <BaseSelect.ItemText>{opt.label}</BaseSelect.ItemText>
                      <BaseSelect.ItemIndicator aria-hidden="true">
                        [✓]
                      </BaseSelect.ItemIndicator>
                    </BaseSelect.Item>
                  ))}
                </BaseSelect.List>
              </BaseSelect.Popup>
            </BaseSelect.Positioner>
          </NervPortalScope>
        </BaseSelect.Portal>
      </BaseSelect.Root>

      {error ? (
        <span className="nerv-field-error" role="alert">
          <span aria-hidden="true">▲</span>
          {error}
        </span>
      ) : hint ? (
        <span className="nerv-field-hint">{hint}</span>
      ) : null}
    </div>
  );
});

import { useId, useMemo } from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { NervPortalScope } from "../shell";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  id?: string;
  label?: string;
  hint?: string;
  error?: string;
  placeholder?: string;
  emptyText?: string;
  options: ComboboxOption[];
  multiple?: boolean;
  value?: string | string[] | null;
  defaultValue?: string | string[] | null;
  disabled?: boolean;
  name?: string;
  onValueChange?: (value: string | string[] | null) => void;
  className?: string;
  wrapperClassName?: string;
}

export function Combobox({
  id,
  label,
  hint,
  error,
  placeholder = "FILTER OR SELECT...",
  emptyText = "NO MATCHES FOUND",
  options,
  multiple = false,
  value,
  defaultValue,
  disabled,
  name,
  onValueChange,
  className,
  wrapperClassName,
}: ComboboxProps) {
  const autoId = useId();
  const comboId = id ?? autoId;
  const { play } = useNervSfx();

  const optionByValue = useMemo(
    () => new Map(options.map((o) => [o.value, o])),
    [options]
  );

  const toOption = (v: string | string[] | null | undefined) => {
    if (v === undefined) return undefined;
    if (multiple) {
      const list = Array.isArray(v) ? v : v ? [v] : [];
      return list
        .map((item) => optionByValue.get(item))
        .filter((item): item is ComboboxOption => Boolean(item));
    }
    if (typeof v === "string") {
      return optionByValue.get(v) ?? null;
    }
    return null;
  };

  if (multiple) {
    const controlled = toOption(value) as ComboboxOption[] | undefined;
    const initial = toOption(defaultValue) as ComboboxOption[] | undefined;

    return (
      <div className={cx("nerv-field", wrapperClassName)}>
        {label && (
          <label htmlFor={comboId} className="nerv-field-label">
            {label}
          </label>
        )}

        <BaseCombobox.Root<ComboboxOption, true>
          multiple
          items={options}
          value={controlled}
          defaultValue={initial}
          disabled={disabled}
          name={name}
          autoHighlight
          isItemEqualToValue={(a, b) => a.value === b.value}
          itemToStringLabel={(item) => item.label}
          itemToStringValue={(item) => item.value}
          onValueChange={(next) => {
            play("select");
            onValueChange?.(next.map((item) => item.value));
          }}
        >
          <div
            className={cx("nerv-combobox-control", className)}
            data-disabled={disabled ? "true" : undefined}
          >
            <BaseCombobox.Chips className="nerv-combobox-chips">
              <BaseCombobox.Value>
                {(selected: ComboboxOption[]) => (
                  <>
                    {selected.map((opt) => (
                      <BaseCombobox.Chip key={opt.value} className="nerv-combobox-chip">
                        <span>{opt.label}</span>
                        <BaseCombobox.ChipRemove
                          className="nerv-combobox-chip-remove"
                          aria-label={`Remove ${opt.label}`}
                        >
                          ✕
                        </BaseCombobox.ChipRemove>
                      </BaseCombobox.Chip>
                    ))}
                    <BaseCombobox.Input
                      id={comboId}
                      placeholder={selected.length === 0 ? placeholder : ""}
                      className="nerv-combobox-input"
                    />
                  </>
                )}
              </BaseCombobox.Value>
            </BaseCombobox.Chips>
            <BaseCombobox.Trigger className="nerv-combobox-trigger-btn" aria-label="Toggle options">
              <svg width="10" height="6" viewBox="0 0 10 6" fill="currentColor" aria-hidden="true">
                <path d="M0 0L5 6L10 0H0Z" />
              </svg>
            </BaseCombobox.Trigger>
          </div>

          <BaseCombobox.Portal>
            <NervPortalScope>
              <BaseCombobox.Positioner sideOffset={4} className="nerv-popup-positioner">
                <BaseCombobox.Popup className="nerv-listbox-popup">
                  <BaseCombobox.Empty className="nerv-listbox-empty">
                    {emptyText}
                  </BaseCombobox.Empty>
                  <BaseCombobox.List>
                    {(opt: ComboboxOption) => (
                      <BaseCombobox.Item
                        key={opt.value}
                        value={opt}
                        disabled={opt.disabled}
                        className="nerv-listbox-item"
                      >
                        <span>{opt.label}</span>
                        <BaseCombobox.ItemIndicator aria-hidden="true">
                          [✓]
                        </BaseCombobox.ItemIndicator>
                      </BaseCombobox.Item>
                    )}
                  </BaseCombobox.List>
                </BaseCombobox.Popup>
              </BaseCombobox.Positioner>
            </NervPortalScope>
          </BaseCombobox.Portal>
        </BaseCombobox.Root>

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
  }

  const controlled = toOption(value) as ComboboxOption | null | undefined;
  const initial = toOption(defaultValue) as ComboboxOption | null | undefined;

  return (
    <div className={cx("nerv-field", wrapperClassName)}>
      {label && (
        <label htmlFor={comboId} className="nerv-field-label">
          {label}
        </label>
      )}

      <BaseCombobox.Root<ComboboxOption, false>
        items={options}
        value={controlled}
        defaultValue={initial}
        disabled={disabled}
        name={name}
        autoHighlight
        isItemEqualToValue={(a, b) => a.value === b.value}
        itemToStringLabel={(item) => item.label}
        itemToStringValue={(item) => item.value}
        onValueChange={(next) => {
          play("select");
          onValueChange?.(next ? next.value : null);
        }}
      >
        <div
          className={cx("nerv-combobox-control", className)}
          data-disabled={disabled ? "true" : undefined}
        >
          <BaseCombobox.Input
            id={comboId}
            placeholder={placeholder}
            className="nerv-combobox-input"
          />
          <BaseCombobox.Clear className="nerv-input-clear" aria-label="Clear selection">
            ✕
          </BaseCombobox.Clear>
          <BaseCombobox.Trigger className="nerv-combobox-trigger-btn" aria-label="Toggle options">
            <svg width="10" height="6" viewBox="0 0 10 6" fill="currentColor" aria-hidden="true">
              <path d="M0 0L5 6L10 0H0Z" />
            </svg>
          </BaseCombobox.Trigger>
        </div>

        <BaseCombobox.Portal>
          <NervPortalScope>
            <BaseCombobox.Positioner sideOffset={4} className="nerv-popup-positioner">
              <BaseCombobox.Popup className="nerv-listbox-popup">
                <BaseCombobox.Empty className="nerv-listbox-empty">
                  {emptyText}
                </BaseCombobox.Empty>
                <BaseCombobox.List>
                  {(opt: ComboboxOption) => (
                    <BaseCombobox.Item
                      key={opt.value}
                      value={opt}
                      disabled={opt.disabled}
                      className="nerv-listbox-item"
                    >
                      <span>{opt.label}</span>
                      <BaseCombobox.ItemIndicator aria-hidden="true">
                        [✓]
                      </BaseCombobox.ItemIndicator>
                    </BaseCombobox.Item>
                  )}
                </BaseCombobox.List>
              </BaseCombobox.Popup>
            </BaseCombobox.Positioner>
          </NervPortalScope>
        </BaseCombobox.Portal>
      </BaseCombobox.Root>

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
}

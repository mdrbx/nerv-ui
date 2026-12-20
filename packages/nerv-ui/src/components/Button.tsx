import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export type ButtonVariant = "primary" | "solid" | "outline" | "ghost" | "danger" | "nominal";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  /** Disable Web Audio click cue for this button even when global SFX is enabled. */
  silent?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    loading = false,
    fullWidth = false,
    leadingIcon,
    trailingIcon,
    silent = false,
    disabled,
    type = "button",
    onClick,
    className,
    children,
    ...rest
  },
  ref
) {
  const { play } = useNervSfx();
  const isDisabled = Boolean(disabled || loading);

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      aria-disabled={isDisabled || undefined}
      data-variant={variant}
      data-size={size}
      data-full-width={fullWidth ? "true" : undefined}
      data-bloom={variant === "solid" || variant === "danger" ? "box" : undefined}
      className={cx("nerv-btn", className)}
      onClick={(event) => {
        if (!silent && !isDisabled) {
          play(variant === "danger" ? "alert" : "click");
        }
        onClick?.(event);
      }}
      {...rest}
    >
      {loading && (
        <span className="nerv-btn-spinner" aria-hidden="true">
          <span className="nerv-btn-spinner-dot" />
          <span className="nerv-btn-spinner-dot" />
          <span className="nerv-btn-spinner-dot" />
        </span>
      )}
      <span className="nerv-btn-content" data-hidden={loading ? "true" : undefined}>
        {leadingIcon}
        {children}
        {trailingIcon}
      </span>
    </button>
  );
});

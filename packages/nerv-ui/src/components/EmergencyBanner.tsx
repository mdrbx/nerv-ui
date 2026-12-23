import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import type { NervTone } from "../theme";
import { cx } from "../utils/cx";

export interface EmergencyBannerProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title?: string;
  subtitle?: string;
  code?: string;
  tone?: Extract<NervTone, "alert" | "warning" | "info" | "nominal">;
  hazardStripes?: boolean;
  animateStripes?: boolean;
  action?: ReactNode;
  onDismiss?: () => void;
}

const DEFAULT_CODES: Record<NonNullable<EmergencyBannerProps["tone"]>, string> = {
  alert: "▲ ALERT",
  warning: "◆ WARN",
  info: "◇ INFO",
  nominal: "● NOMINAL",
};

export const EmergencyBanner = forwardRef<HTMLDivElement, EmergencyBannerProps>(
  function EmergencyBanner(
    {
      title = "EMERGENCY",
      subtitle,
      code,
      tone = "alert",
      hazardStripes = true,
      animateStripes = true,
      action,
      onDismiss,
      className,
      children,
      ...rest
    },
    ref
  ) {
    return (
      <div
        ref={ref}
        role="alert"
        aria-live={tone === "alert" ? "assertive" : "polite"}
        data-tone={tone}
        data-bloom={tone === "alert" ? "box" : undefined}
        className={cx("nerv-emergency-banner", className)}
        {...rest}
      >
        {hazardStripes && (
          <div
            className={cx("nerv-hazard-tape", animateStripes && "nerv-hazard-animated")}
            data-tone={tone}
            aria-hidden="true"
          />
        )}

        <div className="nerv-emergency-banner-inner">
          <div className="nerv-emergency-banner-head">
            <span className="nerv-type-mono nerv-emergency-banner-code">
              {code ?? DEFAULT_CODES[tone]}
            </span>
            <div>
              <h2 className="nerv-emergency-banner-title">{title}</h2>
              {subtitle && <p className="nerv-emergency-banner-sub">{subtitle}</p>}
              {children}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "var(--nerv-space-2)" }}>
            {action}
            {onDismiss && (
              <button
                type="button"
                className="nerv-dialog-close"
                aria-label="Dismiss alert"
                onClick={onDismiss}
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {hazardStripes && (
          <div
            className={cx("nerv-hazard-tape", animateStripes && "nerv-hazard-animated nerv-hazard-reverse")}
            data-tone={tone}
            aria-hidden="true"
          />
        )}
      </div>
    );
  }
);

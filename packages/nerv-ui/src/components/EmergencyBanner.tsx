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
    const tapeTone = tone === "warning" ? "warning" : undefined;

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
            data-tone={tapeTone}
            aria-hidden="true"
          />
        )}

        <div className="nerv-emergency-banner-inner">
          <div className="nerv-emergency-banner-head">
            <span
              className={cx("nerv-type-mono", tone === "alert" && "nerv-blink")}
              style={{
                padding: "0.2rem 0.45rem",
                background: "var(--_tone)",
                color: "var(--_tone-ink)",
                fontSize: "var(--nerv-text-xs)",
                fontWeight: 700,
              }}
              aria-hidden="true"
            >
              {code ?? (tone === "alert" ? "▲ ALERT" : tone === "warning" ? "◆ WARN" : "● INFO")}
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
            className={cx("nerv-hazard-tape", animateStripes && "nerv-hazard-animated")}
            data-tone={tapeTone}
            aria-hidden="true"
          />
        )}
      </div>
    );
  }
);

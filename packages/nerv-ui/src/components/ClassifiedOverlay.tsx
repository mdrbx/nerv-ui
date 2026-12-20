import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import type { NervTone } from "../theme";
import { Button } from "./Button";
import { cx } from "../utils/cx";

export interface ClassifiedOverlayProps extends HTMLAttributes<HTMLDivElement> {
  locked: boolean;
  classification?: string;
  reason?: string;
  tone?: Extract<NervTone, "alert" | "warning" | "accent" | "neutral">;
  unlockLabel?: string;
  onUnlock?: () => void;
  children: ReactNode;
}

export const ClassifiedOverlay = forwardRef<HTMLDivElement, ClassifiedOverlayProps>(
  function ClassifiedOverlay(
    {
      locked,
      classification = "TOP SECRET // MAGI-01",
      reason = "CLEARANCE LEVEL 4 REQUIRED TO INSPECT TELEMETRY",
      tone = "alert",
      unlockLabel = "AUTHENTICATE CLEARANCE",
      onUnlock,
      className,
      children,
      ...rest
    },
    ref
  ) {
    return (
      <div
        ref={ref}
        data-tone={tone}
        className={cx("nerv-classified", className)}
        {...rest}
      >
        <div
          className="nerv-classified-content"
          data-locked={locked ? "true" : undefined}
          aria-hidden={locked || undefined}
          inert={locked || undefined}
        >
          {children}
        </div>

        {locked && (
          <div className="nerv-classified-veil" role="region" aria-label={classification}>
            <div className="nerv-classified-stamp">{classification}</div>
            {reason && (
              <p
                className="nerv-type-mono"
                style={{
                  margin: 0,
                  maxWidth: "38ch",
                  fontSize: "var(--nerv-text-xs)",
                  color: "var(--nerv-ink)",
                }}
              >
                {reason}
              </p>
            )}
            {onUnlock && (
              <Button variant={tone === "alert" ? "danger" : "primary"} size="sm" onClick={onUnlock}>
                {unlockLabel}
              </Button>
            )}
          </div>
        )}
      </div>
    );
  }
);

import { isValidElement, type ReactNode } from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { NervPortalScope } from "../shell";
import { useNervSfx, type NervTone } from "../theme";
import { cx } from "../utils/cx";

export interface DialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  code?: string;
  tone?: NervTone;
  hazardStripes?: boolean;
  showClose?: boolean;
  footer?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function Dialog({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  code = "MAGI.SYS",
  tone = "accent",
  hazardStripes = false,
  showClose = true,
  footer,
  children,
  className,
}: DialogProps) {
  const { play } = useNervSfx();

  return (
    <BaseDialog.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(next) => {
        play(next ? "select" : "cut");
        onOpenChange?.(next);
      }}
    >
      {trigger &&
        (isValidElement(trigger) ? (
          <BaseDialog.Trigger render={trigger} />
        ) : (
          <BaseDialog.Trigger className="nerv-btn">{trigger}</BaseDialog.Trigger>
        ))}

      <BaseDialog.Portal>
        <NervPortalScope>
          <BaseDialog.Backdrop className="nerv-backdrop" />
          <BaseDialog.Popup
            data-tone={tone}
            className={cx("nerv-dialog-popup", className)}
          >
            {hazardStripes && <div className="nerv-hazard-tape nerv-hazard-animated" aria-hidden="true" />}

            <div className="nerv-dialog-header">
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <BaseDialog.Title className="nerv-dialog-title">{title}</BaseDialog.Title>
                {code && (
                  <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-ink-subtle)" }}>
                    {code}
                  </span>
                )}
              </div>
              {showClose && (
                <BaseDialog.Close className="nerv-dialog-close" aria-label="Close dialog">
                  ✕
                </BaseDialog.Close>
              )}
            </div>

            <div className="nerv-dialog-body">
              {description && (
                <BaseDialog.Description className="nerv-dialog-desc">
                  {description}
                </BaseDialog.Description>
              )}
              {children}
            </div>

            {footer && <div className="nerv-dialog-footer">{footer}</div>}

            {hazardStripes && <div className="nerv-hazard-tape nerv-hazard-animated" aria-hidden="true" />}
          </BaseDialog.Popup>
        </NervPortalScope>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

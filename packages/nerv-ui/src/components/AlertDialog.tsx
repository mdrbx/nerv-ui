import { isValidElement, type ReactNode } from "react";
import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { NervPortalScope } from "../shell";
import { useNervSfx, type NervTone } from "../theme";
import { Button } from "./Button";
import { cx } from "../utils/cx";

export interface AlertDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  tone?: Extract<NervTone, "alert" | "warning" | "accent">;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  hazardStripes?: boolean;
  children?: ReactNode;
  className?: string;
}

export function AlertDialog({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  tone = "alert",
  confirmLabel = "CONFIRM OVERRIDE",
  cancelLabel = "ABORT",
  onConfirm,
  onCancel,
  hazardStripes = true,
  children,
  className,
}: AlertDialogProps) {
  const { play } = useNervSfx();

  return (
    <BaseAlertDialog.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(next) => {
        play(next ? "alert" : "cut");
        onOpenChange?.(next);
      }}
    >
      {trigger &&
        (isValidElement(trigger) ? (
          <BaseAlertDialog.Trigger render={trigger} />
        ) : (
          <BaseAlertDialog.Trigger className="nerv-btn" data-variant="danger">
            {trigger}
          </BaseAlertDialog.Trigger>
        ))}

      <BaseAlertDialog.Portal>
        <NervPortalScope>
          <BaseAlertDialog.Backdrop className="nerv-backdrop" />
          <BaseAlertDialog.Popup
            data-tone={tone}
            data-bloom={tone === "alert" ? "box" : undefined}
            className={cx("nerv-dialog-popup", className)}
          >
            {hazardStripes && (
              <div
                className="nerv-hazard-tape nerv-hazard-animated"
                data-tone={tone === "warning" ? "warning" : undefined}
                aria-hidden="true"
              />
            )}

            <div className="nerv-dialog-header">
              <BaseAlertDialog.Title className="nerv-dialog-title">
                <span aria-hidden="true" style={{ marginRight: "0.45rem" }}>
                  ▲
                </span>
                {title}
              </BaseAlertDialog.Title>
              <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-ink-subtle)" }}>
                CONFIRMATION REQUIRED
              </span>
            </div>

            <div className="nerv-dialog-body">
              {description && (
                <BaseAlertDialog.Description className="nerv-dialog-desc">
                  {description}
                </BaseAlertDialog.Description>
              )}
              {children}
            </div>

            <div className="nerv-dialog-footer">
              <BaseAlertDialog.Close
                render={
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onCancel?.()}
                  />
                }
              >
                {cancelLabel}
              </BaseAlertDialog.Close>
              <BaseAlertDialog.Close
                render={
                  <Button
                    variant={tone === "alert" ? "danger" : "solid"}
                    size="sm"
                    onClick={() => {
                      play("confirm");
                      onConfirm?.();
                    }}
                  />
                }
              >
                {confirmLabel}
              </BaseAlertDialog.Close>
            </div>

            {hazardStripes && (
              <div
                className="nerv-hazard-tape nerv-hazard-animated"
                data-tone={tone === "warning" ? "warning" : undefined}
                aria-hidden="true"
              />
            )}
          </BaseAlertDialog.Popup>
        </NervPortalScope>
      </BaseAlertDialog.Portal>
    </BaseAlertDialog.Root>
  );
}

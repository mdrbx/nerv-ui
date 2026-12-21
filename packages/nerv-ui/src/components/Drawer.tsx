import { isValidElement, type ReactNode } from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { NervPortalScope } from "../shell";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export type DrawerSide = "right" | "left" | "bottom";

export interface DrawerProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactNode;
  side?: DrawerSide;
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function Drawer({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  side = "right",
  title,
  description,
  footer,
  children,
  className,
}: DrawerProps) {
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
            data-side={side}
            className={cx("nerv-drawer-popup", className)}
          >
            <div className="nerv-dialog-header">
              <BaseDialog.Title className="nerv-dialog-title">{title}</BaseDialog.Title>
              <BaseDialog.Close className="nerv-dialog-close" aria-label="Close drawer">
                ✕
              </BaseDialog.Close>
            </div>

            <div className="nerv-drawer-body">
              {description && (
                <BaseDialog.Description className="nerv-dialog-desc">
                  {description}
                </BaseDialog.Description>
              )}
              {children}
            </div>

            {footer && <div className="nerv-dialog-footer">{footer}</div>}
          </BaseDialog.Popup>
        </NervPortalScope>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

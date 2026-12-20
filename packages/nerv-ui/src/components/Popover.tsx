import { isValidElement, type ReactNode } from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { NervPortalScope } from "../shell";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export interface PopoverProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  children: ReactNode;
  className?: string;
}

export function Popover({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  side = "bottom",
  align = "start",
  children,
  className,
}: PopoverProps) {
  const { play } = useNervSfx();

  return (
    <BasePopover.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(next) => {
        play(next ? "select" : "cut");
        onOpenChange?.(next);
      }}
    >
      {isValidElement(trigger) ? (
        <BasePopover.Trigger render={trigger} />
      ) : (
        <BasePopover.Trigger className="nerv-btn">{trigger}</BasePopover.Trigger>
      )}

      <BasePopover.Portal>
        <NervPortalScope>
          <BasePopover.Positioner
            side={side}
            align={align}
            sideOffset={6}
            className="nerv-popup-positioner"
          >
            <BasePopover.Popup className={cx("nerv-popover-popup", className)}>
              {title && (
                <div className="nerv-dialog-header" style={{ padding: "0.45rem 0.75rem" }}>
                  <BasePopover.Title className="nerv-dialog-title" style={{ fontSize: "var(--nerv-text-xs)" }}>
                    {title}
                  </BasePopover.Title>
                  <BasePopover.Close className="nerv-dialog-close" aria-label="Close popover">
                    ✕
                  </BasePopover.Close>
                </div>
              )}
              <div style={{ padding: "0.75rem" }}>
                {description && (
                  <BasePopover.Description className="nerv-dialog-desc">
                    {description}
                  </BasePopover.Description>
                )}
                {children}
              </div>
            </BasePopover.Popup>
          </BasePopover.Positioner>
        </NervPortalScope>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}

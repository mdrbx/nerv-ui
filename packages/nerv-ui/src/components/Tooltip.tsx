import { isValidElement, type ReactNode } from "react";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { NervPortalScope } from "../shell";
import { cx } from "../utils/cx";

export interface NervTooltipProviderProps {
  delay?: number;
  closeDelay?: number;
  children: ReactNode;
}

export function NervTooltipProvider({
  delay = 200,
  closeDelay = 0,
  children,
}: NervTooltipProviderProps) {
  return (
    <BaseTooltip.Provider delay={delay} closeDelay={closeDelay}>
      {children}
    </BaseTooltip.Provider>
  );
}

export interface TooltipProps {
  content: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  delay?: number;
  children: ReactNode;
  className?: string;
}

export function Tooltip({
  content,
  side = "top",
  align = "center",
  delay = 200,
  children,
  className,
}: TooltipProps) {
  return (
    <BaseTooltip.Root>
      {isValidElement(children) ? (
        <BaseTooltip.Trigger delay={delay} render={children} />
      ) : (
        <BaseTooltip.Trigger delay={delay} render={<span tabIndex={0} />}>
          {children}
        </BaseTooltip.Trigger>
      )}
      <BaseTooltip.Portal>
        <NervPortalScope>
          <BaseTooltip.Positioner
            side={side}
            align={align}
            sideOffset={6}
            className="nerv-popup-positioner"
          >
            <BaseTooltip.Popup className={cx("nerv-tooltip-popup", className)}>
              {content}
            </BaseTooltip.Popup>
          </BaseTooltip.Positioner>
        </NervPortalScope>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}

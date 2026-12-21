import { Fragment, isValidElement, type ReactNode } from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { NervPortalScope } from "../shell";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export interface DropdownMenuItem {
  id: string;
  label: ReactNode;
  shortcut?: string;
  tone?: "default" | "alert";
  disabled?: boolean;
  separatorBefore?: boolean;
  onSelect?: () => void;
}

export interface DropdownMenuProps {
  trigger: ReactNode;
  items: DropdownMenuItem[];
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  className?: string;
}

export function DropdownMenu({
  trigger,
  items,
  side = "bottom",
  align = "start",
  className,
}: DropdownMenuProps) {
  const { play } = useNervSfx();

  return (
    <BaseMenu.Root
      onOpenChange={(next) => {
        if (next) play("click");
      }}
    >
      {isValidElement(trigger) ? (
        <BaseMenu.Trigger render={trigger} />
      ) : (
        <BaseMenu.Trigger className="nerv-btn">{trigger}</BaseMenu.Trigger>
      )}

      <BaseMenu.Portal>
        <NervPortalScope>
          <BaseMenu.Positioner
            side={side}
            align={align}
            sideOffset={4}
            className="nerv-popup-positioner"
          >
            <BaseMenu.Popup className={cx("nerv-menu-popup", className)}>
              {items.map((item) => (
                <Fragment key={item.id}>
                  {item.separatorBefore && <BaseMenu.Separator className="nerv-menu-separator" />}
                  <BaseMenu.Item
                    disabled={item.disabled}
                    data-tone={item.tone === "alert" ? "alert" : undefined}
                    className="nerv-menu-item"
                    onClick={() => {
                      play(item.tone === "alert" ? "alert" : "select");
                      item.onSelect?.();
                    }}
                  >
                    <span>{item.label}</span>
                    {item.shortcut && (
                      <span className="nerv-menu-shortcut">{item.shortcut}</span>
                    )}
                  </BaseMenu.Item>
                </Fragment>
              ))}
            </BaseMenu.Popup>
          </BaseMenu.Positioner>
        </NervPortalScope>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}

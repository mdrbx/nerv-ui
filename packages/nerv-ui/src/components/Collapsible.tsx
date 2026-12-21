import { type ReactNode } from "react";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export interface CollapsibleProps {
  title: ReactNode;
  code?: string;
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
  className?: string;
}

export function Collapsible({
  title,
  code,
  open,
  defaultOpen = false,
  disabled,
  onOpenChange,
  children,
  className,
}: CollapsibleProps) {
  const { play } = useNervSfx();

  return (
    <BaseCollapsible.Root
      open={open}
      defaultOpen={defaultOpen}
      disabled={disabled}
      className={cx("nerv-collapsible", className)}
      onOpenChange={(next) => {
        play("cut");
        onOpenChange?.(next);
      }}
    >
      <BaseCollapsible.Trigger className="nerv-collapsible-trigger nerv-pressable-wide">
        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.6rem" }}>
          {code && (
            <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-ink-subtle)" }}>
              {code}
            </span>
          )}
          <span>{title}</span>
        </span>
        <span className="nerv-accordion-chevron" aria-hidden="true">
          ▸
        </span>
      </BaseCollapsible.Trigger>
      <BaseCollapsible.Panel className="nerv-collapsible-panel">
        <div className="nerv-collapsible-panel-inner">{children}</div>
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  );
}

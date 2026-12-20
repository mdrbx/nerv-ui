import { type ReactNode } from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export interface TabItem {
  value: string;
  label: ReactNode;
  badge?: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  orientation?: "horizontal" | "vertical";
  onValueChange?: (value: string) => void;
  className?: string;
}

export function Tabs({
  items,
  value,
  defaultValue,
  orientation = "horizontal",
  onValueChange,
  className,
}: TabsProps) {
  const { play } = useNervSfx();
  const initial = defaultValue ?? items[0]?.value;

  return (
    <BaseTabs.Root
      value={value}
      defaultValue={value === undefined ? initial : undefined}
      orientation={orientation}
      className={cx("nerv-tabs", className)}
      onValueChange={(next) => {
        play("select");
        onValueChange?.(String(next));
      }}
    >
      <BaseTabs.List className="nerv-tabs-list">
        {items.map((item) => (
          <BaseTabs.Tab
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            className="nerv-tab"
          >
            <span>{item.label}</span>
            {item.badge}
          </BaseTabs.Tab>
        ))}
        <BaseTabs.Indicator className="nerv-tabs-indicator" />
      </BaseTabs.List>

      {items.map((item) => (
        <BaseTabs.Panel key={item.value} value={item.value} className="nerv-tab-panel">
          {item.content}
        </BaseTabs.Panel>
      ))}
    </BaseTabs.Root>
  );
}

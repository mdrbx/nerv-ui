import { type ReactNode } from "react";
import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export interface AccordionItemDef {
  value: string;
  title: ReactNode;
  code?: string;
  content: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps {
  items: AccordionItemDef[];
  multiple?: boolean;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (values: string[]) => void;
  className?: string;
}

export function Accordion({
  items,
  multiple = false,
  value,
  defaultValue,
  onValueChange,
  className,
}: AccordionProps) {
  const { play } = useNervSfx();

  return (
    <BaseAccordion.Root
      multiple={multiple}
      value={value}
      defaultValue={defaultValue}
      className={cx("nerv-accordion", className)}
      onValueChange={(next) => {
        play("cut");
        onValueChange?.(next.map(String));
      }}
    >
      {items.map((item, idx) => (
        <BaseAccordion.Item
          key={item.value}
          value={item.value}
          disabled={item.disabled}
          className="nerv-accordion-item"
        >
          <BaseAccordion.Header className="nerv-accordion-header">
            <BaseAccordion.Trigger className="nerv-accordion-trigger nerv-pressable-wide">
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.6rem" }}>
                <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-ink-subtle)" }}>
                  {item.code ?? String(idx + 1).padStart(2, "0")}
                </span>
                <span>{item.title}</span>
              </span>
              <span className="nerv-accordion-chevron" aria-hidden="true">
                ▸
              </span>
            </BaseAccordion.Trigger>
          </BaseAccordion.Header>
          <BaseAccordion.Panel className="nerv-accordion-panel">
            <div className="nerv-accordion-panel-inner">{item.content}</div>
          </BaseAccordion.Panel>
        </BaseAccordion.Item>
      ))}
    </BaseAccordion.Root>
  );
}

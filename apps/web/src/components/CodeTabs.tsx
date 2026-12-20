"use client";

import { useState } from "react";
import { Badge, Button, SegmentedControl, useNervToast } from "@mdrbx/nerv-ui";

export interface CodeTabItem {
  id: string;
  label: string;
  code: string;
  lang?: string;
}

export interface CodeTabsProps {
  tabs: CodeTabItem[];
  title?: string;
}

export function CodeTabs({ tabs, title }: CodeTabsProps) {
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? "");
  const [copied, setCopied] = useState(false);
  const toast = useNervToast();

  const current = tabs.find((t) => t.id === activeId) ?? tabs[0];

  const handleCopy = async () => {
    if (!current) return;
    try {
      await navigator.clipboard.writeText(current.code);
      setCopied(true);
      toast.add({
        title: "COPIED TO CLIPBOARD",
        description: title ? `${title} · ${current.label}` : current.label,
        tone: "nominal",
      });
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.add({
        title: "CLIPBOARD BLOCKED",
        description: "Select and copy the snippet manually.",
        tone: "warning",
      });
    }
  };

  if (!current) return null;

  return (
    <div className="site-code-box">
      <div className="site-code-bar">
        <div className="site-row">
          {title && (
            <Badge variant="subtle" showGlyph={false}>
              {title}
            </Badge>
          )}
          {tabs.length > 1 ? (
            <SegmentedControl
              ariaLabel={title ? `${title} tabs` : "Code tabs"}
              value={current.id}
              onValueChange={setActiveId}
              options={tabs.map((t) => ({ value: t.id, label: t.label }))}
            />
          ) : (
            <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-ink-muted)" }}>
              {current.label}
            </span>
          )}
        </div>
        <Button size="sm" variant="ghost" onClick={handleCopy}>
          {copied ? "COPIED ✓" : "COPY"}
        </Button>
      </div>
      <pre className="site-code-pre">
        <code>{current.code}</code>
      </pre>
    </div>
  );
}

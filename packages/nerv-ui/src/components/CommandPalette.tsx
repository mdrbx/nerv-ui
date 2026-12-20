import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { NervPortalScope } from "../shell";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export interface CommandItem {
  id: string;
  label: string;
  group?: string;
  keywords?: string[];
  shortcut?: string;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  items: CommandItem[];
  placeholder?: string;
  emptyText?: string;
  /** Listen for Cmd+K / Ctrl+K globally to toggle the palette. */
  shortcut?: boolean;
  trigger?: ReactNode;
  className?: string;
}

export function CommandPalette({
  open: controlledOpen,
  onOpenChange,
  items,
  placeholder = "EXECUTE COMMAND OR JUMP TO SECTOR...",
  emptyText = "NO MATCHING COMMANDS",
  shortcut = true,
  trigger,
  className,
}: CommandPaletteProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const { play } = useNervSfx();

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = (next: boolean) => {
    if (!isControlled) setUncontrolledOpen(next);
    if (!next) {
      setQuery("");
      setActiveIndex(0);
    }
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!shortcut || typeof window === "undefined") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        play(open ? "cut" : "select");
        setOpen(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [shortcut, open, play]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const hay = [item.label, item.group ?? "", ...(item.keywords ?? [])]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [items, query]);

  const groups = useMemo(() => {
    const map = new Map<string, Array<{ item: CommandItem; flatIndex: number }>>();
    filtered.forEach((item, flatIndex) => {
      const groupName = item.group ?? "COMMANDS";
      const list = map.get(groupName) ?? [];
      list.push({ item, flatIndex });
      map.set(groupName, list);
    });
    return Array.from(map.entries());
  }, [filtered]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const execute = (item: CommandItem) => {
    play("confirm");
    setOpen(false);
    item.onSelect();
  };

  return (
    <BaseDialog.Root open={open} onOpenChange={setOpen}>
      {trigger && <BaseDialog.Trigger className="nerv-btn">{trigger}</BaseDialog.Trigger>}

      <BaseDialog.Portal>
        <NervPortalScope>
          <BaseDialog.Backdrop className="nerv-backdrop" />
          <BaseDialog.Popup className={cx("nerv-command-popup", className)}>
            <BaseDialog.Title
              style={{
                position: "absolute",
                width: 1,
                height: 1,
                overflow: "hidden",
                clip: "rect(0, 0, 0, 0)",
              }}
            >
              Command Palette
            </BaseDialog.Title>

            <div className="nerv-command-search">
              <span className="nerv-type-mono" style={{ color: "var(--nerv-accent)" }} aria-hidden="true">
                &gt;_
              </span>
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setActiveIndex((prev) =>
                      filtered.length === 0 ? 0 : (prev + 1) % filtered.length
                    );
                  } else if (event.key === "ArrowUp") {
                    event.preventDefault();
                    setActiveIndex((prev) =>
                      filtered.length === 0
                        ? 0
                        : (prev - 1 + filtered.length) % filtered.length
                    );
                  } else if (event.key === "Enter") {
                    event.preventDefault();
                    const chosen = filtered[activeIndex];
                    if (chosen) execute(chosen);
                  }
                }}
                placeholder={placeholder}
                aria-label="Command search"
                className="nerv-command-input"
              />
              <BaseDialog.Close className="nerv-dialog-close" aria-label="Close command palette">
                ESC
              </BaseDialog.Close>
            </div>

            <div className="nerv-command-list" role="listbox" aria-label="Commands">
              {filtered.length === 0 ? (
                <div className="nerv-listbox-empty">{emptyText}</div>
              ) : (
                groups.map(([groupName, entries]) => (
                  <div key={groupName}>
                    <div className="nerv-command-group-label">{groupName}</div>
                    {entries.map(({ item, flatIndex }) => (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={flatIndex === activeIndex}
                        data-active={flatIndex === activeIndex ? "true" : undefined}
                        className="nerv-command-item"
                        onMouseEnter={() => setActiveIndex(flatIndex)}
                        onClick={() => execute(item)}
                      >
                        <span>{item.label}</span>
                        {item.shortcut && (
                          <span className="nerv-menu-shortcut" style={{ color: "inherit", opacity: 0.75 }}>
                            {item.shortcut}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                ))
              )}
            </div>

            <div className="nerv-command-footer">
              <span>↑↓ NAVIGATE · ENTER EXECUTE · ESC CLOSE</span>
              <span>{filtered.length} RESULT(S)</span>
            </div>
          </BaseDialog.Popup>
        </NervPortalScope>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

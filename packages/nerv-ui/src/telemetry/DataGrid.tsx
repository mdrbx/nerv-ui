import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export type DataGridRowStatus = "nominal" | "alert" | "critical" | "standby";

export interface DataGridColumn<T extends Record<string, unknown>> {
  key: keyof T & string;
  header: string;
  width?: string;
  align?: "left" | "center" | "right";
  sortable?: boolean;
  type?: "string" | "number" | "date" | "auto";
  render?: (value: unknown, row: T, index: number) => ReactNode;
}

export interface DataGridProps<T extends Record<string, unknown>>
  extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title?: string;
  columns: DataGridColumn<T>[];
  rows: T[];
  /** Unique row key getter (defaults to row.id or index). */
  getRowId?: (row: T, index: number) => string;
  /** Optional status resolver to style & badge NOMINAL / ALERT / CRITICAL rows. */
  getRowStatus?: (row: T) => DataGridRowStatus | undefined;
  searchable?: boolean;
  searchPlaceholder?: string;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Enable lightweight windowed virtualization for large datasets (10k+ rows). */
  virtualized?: boolean;
  rowHeight?: number;
  maxHeight?: number;
  autoScroll?: boolean;
  emptyText?: string;
}

function detectType(values: unknown[]): "number" | "date" | "string" {
  const sample = values.find((v) => v !== null && v !== undefined && v !== "");
  if (sample === undefined) return "string";
  if (typeof sample === "number") return "number";
  const s = String(sample).trim();
  if (/^-?\d+(\.\d+)?$/.test(s)) return "number";
  if (s.length > 5 && !Number.isNaN(Date.parse(s))) return "date";
  return "string";
}

function DataGridInner<T extends Record<string, unknown>>(
  {
    title,
    columns,
    rows,
    getRowId,
    getRowStatus,
    searchable = false,
    searchPlaceholder = "FILTER ROWS...",
    selectable = false,
    selectedIds,
    onSelectionChange,
    virtualized = false,
    rowHeight = 34,
    maxHeight = 360,
    autoScroll = false,
    emptyText = "NO TELEMETRY RECORDS",
    className,
    ...rest
  }: DataGridProps<T>,
  ref: React.ForwardedRef<HTMLDivElement>
) {
  const { play } = useNervSfx();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc" | null>(null);
  const [internalSelected, setInternalSelected] = useState<string[]>([]);
  const [scrollTop, setScrollTop] = useState(0);
  const [paused, setPaused] = useState(false);

  const selected = selectedIds ?? internalSelected;
  const selectedSet = useMemo(() => new Set(selected), [selected]);

  const setSelected = (next: string[]) => {
    if (selectedIds === undefined) setInternalSelected(next);
    onSelectionChange?.(next);
  };

  const resolveId = (row: T, idx: number) =>
    getRowId ? getRowId(row, idx) : String(row.id ?? idx);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      columns.some((col) =>
        String(row[col.key] ?? "")
          .toLowerCase()
          .includes(q)
      )
    );
  }, [rows, columns, query]);

  const sorted = useMemo(() => {
    if (!sortKey || !sortDir) return filtered;
    const col = columns.find((c) => c.key === sortKey);
    const kind =
      !col?.type || col.type === "auto"
        ? detectType(filtered.map((r) => r[sortKey]))
        : col.type;

    return [...filtered].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      let cmp = 0;
      if (kind === "number") {
        cmp = Number(av ?? 0) - Number(bv ?? 0);
      } else if (kind === "date") {
        cmp = Date.parse(String(av ?? "")) - Date.parse(String(bv ?? ""));
      } else {
        cmp = String(av ?? "").localeCompare(String(bv ?? ""));
      }
      return sortDir === "desc" ? -cmp : cmp;
    });
  }, [filtered, sortKey, sortDir, columns]);

  useEffect(() => {
    if (!autoScroll || paused) return;
    const el = scrollRef.current;
    if (!el) return;
    const timer = window.setInterval(() => {
      el.scrollTop += 1;
      if (el.scrollTop >= el.scrollHeight - el.clientHeight) {
        el.scrollTop = 0;
      }
    }, 35);
    return () => window.clearInterval(timer);
  }, [autoScroll, paused]);

  const toggleSort = (key: string) => {
    play("click");
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir("asc");
    } else if (sortDir === "asc") {
      setSortDir("desc");
    } else {
      setSortKey(null);
      setSortDir(null);
    }
  };

  const toggleRow = (id: string) => {
    play("cut");
    if (selectedSet.has(id)) {
      setSelected(selected.filter((item) => item !== id));
    } else {
      setSelected([...selected, id]);
    }
  };

  const allVisibleIds = useMemo(
    () => sorted.map((r, i) => resolveId(r, i)),
    [sorted]
  );
  const allSelected =
    allVisibleIds.length > 0 && allVisibleIds.every((id) => selectedSet.has(id));

  // Windowed virtualization slice
  const overscan = 5;
  const totalHeight = sorted.length * rowHeight;
  const startIdx = virtualized
    ? Math.max(0, Math.floor(scrollTop / rowHeight) - overscan)
    : 0;
  const visibleCount = virtualized
    ? Math.ceil(maxHeight / rowHeight) + overscan * 2
    : sorted.length;
  const endIdx = virtualized
    ? Math.min(sorted.length, startIdx + visibleCount)
    : sorted.length;
  const visibleRows = sorted.slice(startIdx, endIdx);
  const padTop = virtualized ? startIdx * rowHeight : 0;
  const padBottom = virtualized ? Math.max(0, totalHeight - endIdx * rowHeight) : 0;

  return (
    <div ref={ref} className={cx("nerv-datagrid", className)} {...rest}>
      {(title || searchable) && (
        <div className="nerv-datagrid-toolbar">
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            {title && <span className="nerv-chart-title">{title}</span>}
            <span className="nerv-chart-sub">{sorted.length} ROWS</span>
          </div>
          {searchable && (
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={title ? `Filter ${title}` : "Filter rows"}
              className="nerv-datagrid-filter"
            />
          )}
        </div>
      )}

      <div
        ref={scrollRef}
        className="nerv-datagrid-scroll"
        style={{ maxHeight }}
        onScroll={
          virtualized
            ? (e) => setScrollTop((e.currentTarget as HTMLDivElement).scrollTop)
            : undefined
        }
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <table className="nerv-datagrid-table">
          <thead className="nerv-datagrid-thead">
            <tr>
              {selectable && (
                <th className="nerv-datagrid-th" style={{ width: "2.4rem" }}>
                  <div className="nerv-datagrid-th-inner" style={{ justifyContent: "center" }}>
                    <input
                      type="checkbox"
                      checked={allSelected}
                      aria-label="Select all rows"
                      onChange={() => {
                        play("cut");
                        setSelected(allSelected ? [] : allVisibleIds);
                      }}
                    />
                  </div>
                </th>
              )}
              {columns.map((col) => {
                const isSorted = sortKey === col.key;
                const ariaSort = col.sortable
                  ? isSorted
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                  : undefined;

                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={ariaSort}
                    className="nerv-datagrid-th"
                    style={{ width: col.width, textAlign: col.align ?? "left" }}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        className="nerv-datagrid-sort-btn"
                        onClick={() => toggleSort(col.key)}
                      >
                        <span>{col.header}</span>
                        <span aria-hidden="true">
                          {isSorted ? (sortDir === "asc" ? "▲" : "▼") : "·"}
                        </span>
                      </button>
                    ) : (
                      <span className="nerv-datagrid-th-inner">{col.header}</span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {padTop > 0 && (
              <tr aria-hidden="true">
                <td colSpan={columns.length + (selectable ? 1 : 0)} style={{ height: padTop, padding: 0 }} />
              </tr>
            )}

            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="nerv-datagrid-td"
                  style={{ textAlign: "center", padding: "1.5rem", color: "var(--nerv-ink-muted)" }}
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              visibleRows.map((row, localIdx) => {
                const realIdx = startIdx + localIdx;
                const id = resolveId(row, realIdx);
                const status = getRowStatus?.(row);
                const isSelected = selectedSet.has(id);

                return (
                  <tr
                    key={id}
                    data-status={status}
                    data-selected={isSelected ? "true" : undefined}
                    className="nerv-datagrid-row"
                    style={virtualized ? { height: rowHeight } : undefined}
                  >
                    {selectable && (
                      <td className="nerv-datagrid-td" style={{ textAlign: "center" }}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          aria-label={`Select row ${id}`}
                          onChange={() => toggleRow(id)}
                        />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className="nerv-datagrid-td"
                        style={{ textAlign: col.align ?? "left" }}
                      >
                        {col.render
                          ? col.render(row[col.key], row, realIdx)
                          : String(row[col.key] ?? "--")}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}

            {padBottom > 0 && (
              <tr aria-hidden="true">
                <td colSpan={columns.length + (selectable ? 1 : 0)} style={{ height: padBottom, padding: 0 }} />
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="nerv-datagrid-footer">
        <span>
          SHOWING {sorted.length} / {rows.length}
          {virtualized ? ` (WINDOW: ${visibleRows.length} DOM)` : ""}
        </span>
        <div style={{ display: "inline-flex", gap: "0.75rem" }}>
          {selectable && <span>SELECTED: {selected.length}</span>}
          {autoScroll && <span>{paused ? "STREAM PAUSED" : "AUTO-SCROLL ACTIVE"}</span>}
        </div>
      </div>
    </div>
  );
}

export const DataGrid = forwardRef(DataGridInner) as <
  T extends Record<string, unknown>,
>(
  props: DataGridProps<T> & { ref?: React.ForwardedRef<HTMLDivElement> }
) => React.ReactElement;

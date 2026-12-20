import { forwardRef, useEffect, useState, type HTMLAttributes } from "react";
import { useNervBeat } from "../clock";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export type ConnectorSequence = "idle" | "seating" | "locked" | "severing";
export type ConnectorCellState = "open" | "seated" | "locked" | "severed";

export interface ConnectorsProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  jpLabel?: string;
  /** Number of synapse connector columns per bank (default: 16). */
  count?: number;
  /** Number of stacked connector wall rows (default: 2). */
  rows?: number;
  /** Enable subtle sideways conveyor scrolling during active seating/severing (default: true). */
  scrolling?: boolean;
  /** Automated step-by-step sequence mode synchronized on the shared NERV clock beat. */
  sequence?: ConnectorSequence;
  /** Controlled count of seated connectors (overrides sequence cursor). */
  seatedCount?: number;
  /** Base address prefix number (e.g. 13 -> "E13"). */
  startCode?: number;
  onColumnToggle?: (index: number, nextState: ConnectorCellState) => void;
}

const ROW_PREFIXES = ["E", "F", "G", "H"];

export const Connectors = forwardRef<HTMLDivElement, ConnectorsProps>(function Connectors(
  {
    title = "SYNAPSE CONNECTORS",
    jpLabel = "神経接続",
    count = 16,
    rows = 2,
    scrolling = true,
    sequence = "seating",
    seatedCount,
    startCode = 13,
    onColumnToggle,
    className,
    ...rest
  },
  ref
) {
  const { play } = useNervSfx();
  const isAnimating = sequence === "seating" || sequence === "severing";
  const { beatIndex } = useNervBeat(isAnimating);
  const [cursor, setCursor] = useState(Math.round(count * 0.65));
  const [manualOverrides, setManualOverrides] = useState<Record<string, ConnectorCellState>>({});

  const rowCount = Math.max(1, Math.min(4, Math.round(rows)));

  useEffect(() => {
    setManualOverrides({});
    if (sequence === "locked") setCursor(count);
    else if (sequence === "idle") setCursor(0);
  }, [sequence, count]);

  useEffect(() => {
    if (seatedCount !== undefined) return;
    if (sequence === "seating") {
      setCursor((prev) => (prev >= count ? 1 : prev + 1));
    } else if (sequence === "severing") {
      setCursor((prev) => (prev <= 0 ? count : prev - 1));
    }
  }, [beatIndex, sequence, count, seatedCount]);

  const effectiveCursor = seatedCount ?? cursor;

  const getCellState = (rowIdx: number, colIdx: number): ConnectorCellState => {
    const key = `${rowIdx}:${colIdx}`;
    const manual = manualOverrides[key];
    if (manual) return manual;
    if (sequence === "locked") return "locked";
    const staggeredCursor = Math.max(0, Math.min(count, effectiveCursor - rowIdx * 2));
    if (sequence === "severing") return colIdx < staggeredCursor ? "seated" : "severed";
    if (colIdx < staggeredCursor) {
      return colIdx === staggeredCursor - 1 && sequence === "seating" ? "seated" : "locked";
    }
    return "open";
  };

  let activeCount = 0;
  const totalCells = count * rowCount;
  for (let r = 0; r < rowCount; r += 1) {
    for (let c = 0; c < count; c += 1) {
      const st = getCellState(r, c);
      if (st === "locked" || st === "seated") activeCount += 1;
    }
  }

  const handleToggle = (rowIdx: number, colIdx: number) => {
    const key = `${rowIdx}:${colIdx}`;
    const curr = getCellState(rowIdx, colIdx);
    const next: ConnectorCellState =
      curr === "locked" ? "severed" : curr === "severed" ? "open" : "locked";
    setManualOverrides((prev) => ({ ...prev, [key]: next }));
    play(next === "severed" ? "alert" : "cut");
    onColumnToggle?.(rowIdx === 0 ? colIdx : rowIdx * count + colIdx, next);
  };

  const scrollActive = scrolling && isAnimating;

  return (
    <div ref={ref} className={cx("nerv-connectors", className)} {...rest}>
      <div className="nerv-instrument-head">
        <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
          <span className="nerv-chart-title">{title}</span>
          <span className="nerv-type-title" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-ink-muted)" }}>
            {jpLabel}
          </span>
        </div>
        <span className="nerv-chart-sub">
          {activeCount} / {totalCells} SEATED · {rowCount} BANKS · {sequence.toUpperCase()}
        </span>
      </div>

      <div className="nerv-connectors-wall" role="group" aria-label={title}>
        {Array.from({ length: rowCount }, (_, rowIdx) => {
          const prefix = ROW_PREFIXES[rowIdx % ROW_PREFIXES.length]!;
          const direction = rowIdx % 2 === 1 ? "reverse" : "normal";
          return (
            <div
              key={prefix}
              className="nerv-connectors-viewport"
              data-scrolling={scrollActive ? "true" : "false"}
              data-dir={direction}
            >
              <div className="nerv-connectors-rail">
                {Array.from({ length: count }, (_, idx) => {
                  const st = getCellState(rowIdx, idx);
                  const code = `${prefix}${startCode + idx}`;
                  const bin = (idx + 9 + rowIdx * 5).toString(2).padStart(5, "0");
                  const engaged = st === "locked" || st === "seated";
                  return (
                    <button
                      key={code}
                      type="button"
                      data-state={st}
                      aria-pressed={engaged}
                      aria-label={`Connector ${code} (${st})`}
                      className="nerv-connector-col"
                      onClick={() => handleToggle(rowIdx, idx)}
                    >
                      <span className="nerv-type-mono" style={{ fontSize: "0.58rem", opacity: 0.7 }}>
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="nerv-type-label" style={{ fontSize: "0.6875rem" }}>
                        {code}
                      </span>
                      {/* Articulated upper & lower seating chevron jaws */}
                      <svg width="26" height="40" viewBox="0 0 26 40" aria-hidden="true">
                        <path
                          className="nerv-connector-jaw-top"
                          d="M3 3 L13 14 L23 3 L23 10 L13 20 L3 10 Z"
                          fill="currentColor"
                          fillOpacity={engaged ? 0.96 : 0.34}
                        />
                        <line
                          x1="2"
                          y1="20"
                          x2="24"
                          y2="20"
                          stroke="currentColor"
                          strokeWidth={st === "severed" ? 1.5 : 1}
                          strokeOpacity={st === "severed" ? 0.95 : 0.35}
                          strokeDasharray={st === "severed" ? "2 2" : undefined}
                        />
                        <path
                          className="nerv-connector-jaw-bot"
                          d="M3 37 L13 26 L23 37 L23 30 L13 20 L3 30 Z"
                          fill="currentColor"
                          fillOpacity={engaged ? 0.96 : 0.34}
                        />
                      </svg>
                      <span className="nerv-type-mono" style={{ fontSize: "0.52rem", opacity: 0.6 }}>
                        {bin}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="nerv-connector-bus-bar">
        <span>ABSOLUTE-LINE // BUS A10 ({rowCount}×{count})</span>
        <span>CLICK ANY CONNECTOR TO SEAT / SEVER</span>
      </div>
    </div>
  );
});

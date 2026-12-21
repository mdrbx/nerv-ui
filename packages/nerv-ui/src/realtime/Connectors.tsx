import { forwardRef, useEffect, useId, useMemo, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { useNervBeat } from "../clock";
import { useNervSfx } from "../theme";
import { cx } from "../utils/cx";

export type ConnectorSequence = "idle" | "seating" | "locked" | "severing";
export type ConnectorCellState = "open" | "seated" | "locked" | "severed";
export type ConnectorLayout = "schematic" | "strip";

export interface ConnectorsProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  jpLabel?: string;
  /** Visual layout: full Evangelion A10 neural schematic (default) or compact horizontal strip. */
  layout?: ConnectorLayout;
  /** Number of synapse connector columns per bank in strip layout (default: 16). */
  count?: number;
  /** Number of stacked connector wall rows in strip layout (default: 2). */
  rows?: number;
  /** Enable live signal pulses and animated frontier cascade during active seating/severing (default: true). */
  scrolling?: boolean;
  /** Automated step-by-step sequence mode synchronized on the shared NERV clock beat. */
  sequence?: ConnectorSequence;
  /** Controlled count of seated connectors (overrides sequence cursor). */
  seatedCount?: number;
  /** Base address prefix number (e.g. 13 -> "E13"). */
  startCode?: number;
  /** Optional fixed height for the schematic viewport (defaults to responsive 2:1 aspect ratio). */
  height?: number | string;
  /** Optional right-aligned header slot (e.g. link or status badge). */
  headerAction?: ReactNode;
  onColumnToggle?: (index: number, nextState: ConnectorCellState) => void;
}

type ConnectorKind = "up" | "down" | "flat";

interface SchematicNode {
  index: number;
  code: string;
  bank: string;
  kind: ConnectorKind;
  x: number;
  y: number;
  w: number;
  h: number;
  dy: number;
  canonLocked: boolean;
  /** Seating priority order (0 = core spine, higher = outer perimeter). */
  priority: number;
  /** Optional secondary large numeral (e.g. 61..70 on E-bank). */
  displayNum?: string;
  /** Optional 5-bit binary address label on K-bank. */
  binary?: string;
}

const ROW_PREFIXES = ["E", "F", "G", "H"];

const K_BINARIES = [
  "01001",
  "01010",
  "01011",
  "01100",
  "01101",
  "01110",
  "01111",
  "10000",
];

function barPolygon(kind: ConnectorKind, x: number, y: number, w: number, h: number, dy: number): string {
  if (kind === "up") {
    return `${x},${y + dy} ${x + w},${y} ${x + w},${y + h} ${x},${y + dy + h}`;
  }
  if (kind === "down") {
    return `${x},${y} ${x + w},${y + dy} ${x + w},${y + dy + h} ${x},${y + h}`;
  }
  return `${x},${y} ${x + w},${y} ${x + w},${y + h} ${x},${y + h}`;
}

function lugPolygon(kind: ConnectorKind, x: number, y: number, dy: number): string {
  if (kind === "up") {
    return `${x},${y + dy - 9} ${x + 14},${y + dy - 13} ${x + 14},${y + dy + 2} ${x},${y + dy + 6}`;
  }
  if (kind === "down") {
    return `${x},${y - 9} ${x + 14},${y - 5} ${x + 14},${y + 10} ${x},${y + 6}`;
  }
  return `${x},${y - 10} ${x + 13},${y - 10} ${x + 13},${y + 3} ${x},${y + 3}`;
}

/**
 * Builds the canonical 95-connector Evangelion A10 neural schematic (67 locked / 28 severed at frame 0).
 * Index 0 is always `E${startCode}` (default `E13`) so single-connector addressing stays deterministic.
 */
function buildSchematicNodes(startCode: number): SchematicNode[] {
  const nodes: SchematicNode[] = [];
  const push = (node: Omit<SchematicNode, "index">) => {
    nodes.push({ index: nodes.length, ...node });
  };

  const ROW = 47;

  // ── BANK 1 (indices 0..9): E13..E22 paired with large numerals 61..70 (7 locked, 3 severed)
  for (let i = 0; i < 10; i += 1) {
    const canonLocked = i !== 0 && i !== 1 && i !== 3; // E13, E14, E16 red; E15, E17..E22 mint
    push({
      code: `E${startCode + i}`,
      bank: "E-BUS",
      kind: "up",
      x: 136,
      y: 10 + i * ROW,
      w: 82,
      h: 24,
      dy: 22,
      canonLocked,
      priority: canonLocked ? 44 + i : 67 + (i === 3 ? 0 : i === 1 ? 1 : 2),
      displayNum: String(48 + startCode + i),
    });
  }

  // ── BANK 0 (indices 10..21): Far-left edge D12..D23 downward-slanted bars (0 locked, 12 severed)
  for (let i = 0; i < 12; i += 1) {
    push({
      code: `D${startCode - 1 + i}`,
      bank: "D-EDGE",
      kind: "down",
      x: -8,
      y: -32 + i * ROW,
      w: 84,
      h: 24,
      dy: 22,
      canonLocked: false,
      priority: 83 + i,
    });
  }

  // ── BANK 2 (indices 22..32): F21..F26 above BORDER-LINE, F29..F33 below BORDER-LINE (7 locked, 4 severed)
  for (let i = 0; i < 6; i += 1) {
    push({
      code: `F${startCode + 8 + i}`,
      bank: "F-UPPER",
      kind: "up",
      x: 264,
      y: -18 + i * ROW,
      w: 82,
      h: 24,
      dy: 22,
      canonLocked: true,
      priority: 36 + i,
    });
  }
  for (let i = 0; i < 5; i += 1) {
    const canonLocked = i === 0; // F29 mint, F30..F33 red
    push({
      code: `F${startCode + 16 + i}`,
      bank: "F-LOWER",
      kind: "up",
      x: 264,
      y: 364 + i * ROW,
      w: 82,
      h: 24,
      dy: 22,
      canonLocked,
      priority: canonLocked ? 42 : 70 + i,
    });
  }

  // ── BANK 3 (indices 33..54): Center double herringbone V-spine (18) + bottom 2x2 relay blocks (4) (22 locked)
  for (let i = 0; i < 9; i += 1) {
    push({
      code: `C${String(i + 1).padStart(2, "0")}`,
      bank: "SPINE-L",
      kind: "down",
      x: 398,
      y: -18 + i * ROW,
      w: 82,
      h: 24,
      dy: 22,
      canonLocked: true,
      priority: i * 2,
    });
    push({
      code: `C${String(i + 10).padStart(2, "0")}`,
      bank: "SPINE-R",
      kind: "up",
      x: 488,
      y: -18 + i * ROW,
      w: 82,
      h: 24,
      dy: 22,
      canonLocked: true,
      priority: i * 2 + 1,
    });
  }
  const relayCoords: Array<[string, number, number]> = [
    ["R01", 404, 428],
    ["R02", 496, 428],
    ["R03", 404, 464],
    ["R04", 496, 464],
  ];
  relayCoords.forEach(([code, rx, ry], idx) => {
    push({
      code,
      bank: "RELAY",
      kind: "flat",
      x: rx,
      y: ry,
      w: 82,
      h: 23,
      dy: 0,
      canonLocked: true,
      priority: 18 + idx,
    });
  });

  // ── BANK 4 (indices 55..64): K0131..K0140 binary-addressed bus (10 locked)
  for (let i = 0; i < 10; i += 1) {
    push({
      code: `K0${131 + i}`,
      bank: "K-BUS",
      kind: "up",
      x: 688,
      y: 12 + i * ROW,
      w: 82,
      h: 24,
      dy: 22,
      canonLocked: true,
      priority: 22 + i,
      binary: K_BINARIES[i],
    });
  }

  // ── BANK 5 (indices 65..72): KS-02351..KS-02358 downward-slanted column (7 locked, 1 severed)
  for (let i = 0; i < 8; i += 1) {
    const canonLocked = i < 7; // KS-02358 red
    push({
      code: `KS-023${51 + i}`,
      bank: "KS-BUS",
      kind: "down",
      x: 842,
      y: 10 + i * ROW,
      w: 82,
      h: 24,
      dy: 22,
      canonLocked,
      priority: canonLocked ? 32 + i : 74,
    });
  }

  // ── BANK 6 (indices 73..94): Right double herringbone G23..G33 (11) + H23..H33 (11) (14 locked, 8 severed)
  for (let i = 0; i < 11; i += 1) {
    const canonLocked = i < 7; // G23..G29 mint, G30..G33 red
    push({
      code: `G${23 + i}`,
      bank: "G-BUS",
      kind: "down",
      x: 964,
      y: 12 + i * ROW,
      w: 78,
      h: 24,
      dy: 22,
      canonLocked,
      priority: canonLocked ? 52 + i * 2 : 75 + (i - 7) * 2,
    });
    push({
      code: `H${23 + i}`,
      bank: "H-EDGE",
      kind: "up",
      x: 1050,
      y: 12 + i * ROW,
      w: 84,
      h: 24,
      dy: 22,
      canonLocked,
      priority: canonLocked ? 53 + i * 2 : 76 + (i - 7) * 2,
    });
  }

  return nodes;
}

// Deterministic frontier wave for live `seating` pulse around 67..82 / 95
const SEATING_FRONTIER_OFFSETS = [0, 1, 2, 4, 6, 8, 10, 12, 14, 15, 13, 11, 9, 7, 5, 3, 2, 1];
const SEVERING_DROP_OFFSETS = [0, 4, 9, 15, 21, 28, 35, 42, 46, 38, 28, 18, 10, 4];

export const Connectors = forwardRef<HTMLDivElement, ConnectorsProps>(function Connectors(
  {
    title = "SYNAPSE CONNECTORS",
    jpLabel = "神経接続",
    layout = "schematic",
    count = 16,
    rows = 2,
    scrolling = true,
    sequence = "seating",
    seatedCount,
    startCode = 13,
    height,
    headerAction,
    onColumnToggle,
    className,
    ...rest
  },
  ref
) {
  const uid = useId().replace(/:/g, "");
  const { play } = useNervSfx();
  const isAnimating = scrolling && (sequence === "seating" || sequence === "severing");
  const { beatIndex } = useNervBeat(isAnimating);
  const [manualOverrides, setManualOverrides] = useState<Record<string, ConnectorCellState>>({});
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);

  // Strip-mode cursor state
  const [stripCursor, setStripCursor] = useState(Math.round(count * 0.65));

  const schematicNodes = useMemo(() => buildSchematicNodes(startCode), [startCode]);
  const totalSchematic = schematicNodes.length; // 95

  useEffect(() => {
    setManualOverrides({});
    if (sequence === "locked") setStripCursor(count);
    else if (sequence === "idle") setStripCursor(0);
  }, [sequence, count]);

  useEffect(() => {
    if (layout !== "strip" || seatedCount !== undefined) return;
    if (sequence === "seating") {
      setStripCursor((prev) => (prev >= count ? 1 : prev + 1));
    } else if (sequence === "severing") {
      setStripCursor((prev) => (prev <= 0 ? count : prev - 1));
    }
  }, [beatIndex, layout, sequence, count, seatedCount]);

  // ── SCHEMATIC STATE RESOLVER ──
  const getSchematicState = (node: SchematicNode): ConnectorCellState => {
    const manual = manualOverrides[node.code];
    if (manual) return manual;

    if (seatedCount !== undefined) {
      const clamped = Math.max(0, Math.min(totalSchematic, Math.round(seatedCount)));
      if (node.priority < clamped) return "locked";
      return sequence === "idle" ? "open" : "severed";
    }

    if (sequence === "idle") return "open";
    if (sequence === "locked") return "locked";

    if (sequence === "seating") {
      const wave = scrolling
        ? SEATING_FRONTIER_OFFSETS[beatIndex % SEATING_FRONTIER_OFFSETS.length]!
        : 0;
      const threshold = 67 + wave;
      if (node.priority < threshold) {
        if (wave > 0 && node.priority >= threshold - 2) return "seated";
        return "locked";
      }
      return "severed";
    }

    // sequence === "severing"
    const drop = scrolling
      ? SEVERING_DROP_OFFSETS[beatIndex % SEVERING_DROP_OFFSETS.length]!
      : 18;
    const surviving = Math.max(16, 67 - drop);
    if (node.priority < surviving) return "locked";
    if (drop > 0 && node.priority < surviving + 3) return "seated";
    return "severed";
  };

  const handleSchematicToggle = (node: SchematicNode) => {
    const curr = getSchematicState(node);
    const next: ConnectorCellState =
      curr === "locked" ? "severed" : curr === "severed" ? "open" : "locked";
    setManualOverrides((prev) => ({ ...prev, [node.code]: next }));
    play(next === "severed" ? "alert" : "cut");
    onColumnToggle?.(node.index, next);
  };

  const handleSchematicKeyDown = (e: KeyboardEvent<SVGGElement>, node: SchematicNode) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleSchematicToggle(node);
    }
  };

  // ── COMPACT STRIP LAYOUT (opt-in via layout="strip") ──
  if (layout === "strip") {
    const rowCount = Math.max(1, Math.min(4, Math.round(rows)));
    const effectiveCursor = seatedCount ?? stripCursor;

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

    const handleStripToggle = (rowIdx: number, colIdx: number) => {
      const key = `${rowIdx}:${colIdx}`;
      const curr = getCellState(rowIdx, colIdx);
      const next: ConnectorCellState =
        curr === "locked" ? "severed" : curr === "severed" ? "open" : "locked";
      setManualOverrides((prev) => ({ ...prev, [key]: next }));
      play(next === "severed" ? "alert" : "cut");
      onColumnToggle?.(rowIdx === 0 ? colIdx : rowIdx * count + colIdx, next);
    };

    const scrollActive = scrolling && (sequence === "seating" || sequence === "severing");

    return (
      <div ref={ref} className={cx("nerv-connectors", className)} data-layout="strip" {...rest}>
        <div className="nerv-instrument-head">
          <div className="nerv-connectors-title-row">
            <span className="nerv-chart-title">{title}</span>
            <span className="nerv-connectors-sep">//</span>
            <span className="nerv-type-title nerv-connectors-jp">{jpLabel}</span>
            <span className="nerv-connectors-sep">·</span>
            <span className="nerv-connectors-ratio">
              {activeCount}/{totalCells}
            </span>
          </div>
          <div className="nerv-connectors-head-right">
            <span className="nerv-chart-sub">{sequence.toUpperCase()}</span>
            {headerAction}
          </div>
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
                        onClick={() => handleStripToggle(rowIdx, idx)}
                      >
                        <span className="nerv-type-mono" style={{ fontSize: "0.58rem", opacity: 0.7 }}>
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="nerv-type-label" style={{ fontSize: "0.6875rem" }}>
                          {code}
                        </span>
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
  }

  // ── FULL EVANGELION A10 SYNAPSE SCHEMATIC (DEFAULT) ──
  const resolvedStates = schematicNodes.map((n) => getSchematicState(n));
  const activeCount = resolvedStates.filter((s) => s === "locked" || s === "seated").length;
  const hoveredNode = hoveredCode ? schematicNodes.find((n) => n.code === hoveredCode) : null;
  const hoveredState = hoveredNode ? resolvedStates[hoveredNode.index] : null;

  const hatchId = `nerv-conn-hatch-${uid}`;
  const borderHazardId = `nerv-conn-border-hazard-${uid}`;

  return (
    <div
      ref={ref}
      className={cx("nerv-connectors nerv-connectors-schematic", className)}
      data-layout="schematic"
      data-sequence={sequence}
      data-scrolling={scrolling ? "true" : "false"}
      {...rest}
    >
      <div className="nerv-instrument-head nerv-connectors-head">
        <div className="nerv-connectors-title-row">
          <span className="nerv-chart-title">{title}</span>
          <span className="nerv-connectors-sep">//</span>
          <span className="nerv-type-title nerv-connectors-jp">{jpLabel}</span>
          <span className="nerv-connectors-sep">·</span>
          <span className="nerv-connectors-ratio">
            {activeCount}/{totalSchematic}
          </span>
        </div>
        <div className="nerv-connectors-head-right">
          <span className="nerv-chart-sub">{sequence.toUpperCase()}</span>
          {headerAction}
        </div>
      </div>

      <div
        className="nerv-connectors-stage"
        style={height !== undefined ? { height } : undefined}
        role="group"
        aria-label={`${title} schematic (${activeCount} of ${totalSchematic} seated)`}
      >
        <svg
          className="nerv-connectors-svg"
          viewBox="0 0 1120 540"
          preserveAspectRatio="xMidYMid slice"
          data-bloom="box"
        >
          <defs>
            {/* Non-color diagonal hatch overlay for Mono / high-contrast severed readability */}
            <pattern
              id={hatchId}
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2="7" stroke="var(--nerv-bg)" strokeWidth="2.4" />
            </pattern>
            {/* Diagonal hazard stripe pattern for BORDER-LINE endcaps */}
            <pattern
              id={borderHazardId}
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(32)"
            >
              <rect width="10" height="10" fill="var(--nerv-alert)" />
              <rect width="4.2" height="10" fill="var(--nerv-accent)" />
            </pattern>
          </defs>

          {/* ── 1. AMBER WIRING HARNESS, BUS SPINES, ELBOWS & JUNCTION PADS ── */}
          <g className="nerv-conn-bus" fill="none" stroke="var(--nerv-accent)" strokeWidth="1.25">
            {/* E-series horizontal leader traces from far-left D-edge to E13..E22 */}
            {Array.from({ length: 10 }, (_, i) => {
              const ly = 55 + i * 47;
              return <line key={`e-rule-${i}`} x1="74" y1={ly} x2="132" y2={ly} opacity="0.82" />;
            })}

            {/* Diagonal jumper trace from E15 up to F21 (KGTC01001) */}
            <polyline points="218,122 252,32 264,32" opacity="0.85" />

            {/* Center spine amber vertical bus (x = 389) + taps into Bank 3 herringbone & bottom relays */}
            <line x1="389" y1="0" x2="389" y2="476" strokeWidth="1.45" />
            {Array.from({ length: 9 }, (_, i) => {
              const ty = 2 + i * 47;
              return (
                <g key={`c-tap-${i}`}>
                  <line x1="389" y1={ty} x2="398" y2={ty} />
                  <rect x="386.5" y={ty - 2.5} width="5" height="5" fill="var(--nerv-accent)" stroke="none" />
                </g>
              );
            })}
            {/* Right-side alternating elbow taps off Bank 3 right herringbone */}
            {[0, 2, 4, 6].map((i) => {
              const ey = 6 + i * 47;
              return <polyline key={`cr-tap-${i}`} points={`570,${ey} 588,${ey} 588,${ey + 16}`} opacity="0.82" />;
            })}
            {/* Bottom 2x2 horizontal relay harness */}
            <polyline points="389,440 404,440" />
            <polyline points="389,476 404,476" />
            <line x1="486" y1="440" x2="496" y2="440" />
            <line x1="486" y1="476" x2="496" y2="476" />
            <polyline points="578,440 600,440 600,468 628,468" />
            <polyline points="578,476 594,476 594,488 628,488" />
            <rect x="597.5" y="437.5" width="5" height="5" fill="var(--nerv-accent)" stroke="none" />
            <rect x="591.5" y="473.5" width="5" height="5" fill="var(--nerv-accent)" stroke="none" />

            {/* K-series vertical address spine (x = 644) + rear trace (x = 754) + binary taps */}
            <line x1="644" y1="36" x2="644" y2="540" strokeWidth="1.45" />
            <line x1="754" y1="0" x2="754" y2="540" strokeWidth="1.15" opacity="0.72" />
            {Array.from({ length: 8 }, (_, i) => {
              const ky = 36 + i * 47;
              return (
                <g key={`k-tap-${i}`}>
                  <line x1="644" y1={ky} x2="688" y2={ky} />
                  <rect x="641.5" y={ky - 2.5} width="5" height="5" fill="var(--nerv-accent)" stroke="none" />
                </g>
              );
            })}
            {/* Lower K-bus fork into K0139 & K0140 */}
            <polyline points="644,418 666,418 666,408 688,408" />
            <polyline points="666,418 666,460 688,460" />
            <rect x="641.5" y="415.5" width="5" height="5" fill="var(--nerv-accent)" stroke="none" />

            {/* Long horizontal bus jumper from K0139 across to G31 (GTGC0100 1010) */}
            <line x1="770" y1="406" x2="954" y2="406" strokeWidth="1.25" />

            {/* KTA / 01011 L-bracket callout */}
            <polyline points="848,482 868,482 868,448" strokeWidth="1.35" />

            {/* Bank 5 (KS) stepped amber connector elbows into Bank 6 (G-series) */}
            <line x1="954" y1="0" x2="954" y2="540" strokeWidth="1.35" />
            {Array.from({ length: 8 }, (_, i) => {
              const sy = 44 + i * 47;
              return (
                <g key={`ks-tap-${i}`}>
                  <polyline points={`924,${sy} 936,${sy} 936,${sy + 14} 954,${sy + 14}`} opacity="0.82" />
                  <rect x="951.5" y={sy + 11.5} width="5" height="5" fill="var(--nerv-accent)" stroke="none" />
                </g>
              );
            })}
            {/* Lower G31/G32 horizontal taps */}
            <line x1="954" y1="454" x2="964" y2="454" />
            <line x1="954" y1="501" x2="964" y2="501" />
            {/* Far-right subtle bus elbow */}
            <polyline points="1042,424 1054,424 1054,458 1120,458" opacity="0.72" />
          </g>

          {/* ── 2. ANIMATED SIGNAL PULSES ON BUS SPINES ── */}
          {scrolling && sequence !== "idle" && (
            <g className="nerv-conn-pulses" aria-hidden="true">
              <rect className="nerv-conn-pulse nerv-conn-pulse-a" x="386.5" y="0" width="5" height="14" />
              <rect className="nerv-conn-pulse nerv-conn-pulse-b" x="641.5" y="36" width="5" height="14" />
              <rect className="nerv-conn-pulse nerv-conn-pulse-c" x="951.5" y="0" width="5" height="14" />
            </g>
          )}

          {/* ── 3. DOUBLE CRIMSON ABSOLUTE-LINE CONDUIT & SLANTED BORDER-LINE BARRIER ── */}
          <g className="nerv-conn-absolute" data-alert={sequence === "severing" ? "true" : "false"}>
            {/* Upper twin vertical crimson conduits */}
            <line x1="364" y1="0" x2="364" y2="284" stroke="var(--nerv-alert)" strokeWidth="4.5" />
            <line x1="376" y1="0" x2="376" y2="294" stroke="var(--nerv-alert)" strokeWidth="4.5" />
            {/* Conduit jog across BORDER-LINE and straight down left of F29..F32 */}
            <polyline
              points="364,284 352,290 248,318 228,318 228,540"
              fill="none"
              stroke="var(--nerv-alert)"
              strokeWidth="4.5"
              strokeLinejoin="miter"
            />
            <polyline
              points="376,294 354,302 250,330 236,330 236,540"
              fill="none"
              stroke="var(--nerv-alert)"
              strokeWidth="2"
              opacity="0.8"
            />
            {/* Vertical rotated ABSOLUTE-LINE labels along twin red rails */}
            <text
              x="356"
              y="220"
              transform="rotate(90 356 220)"
              className="nerv-conn-micro-vert"
              textAnchor="middle"
            >
              ABSOLUTE-LINE
            </text>
            <text
              x="370"
              y="220"
              transform="rotate(90 370 220)"
              className="nerv-conn-micro-vert"
              textAnchor="middle"
            >
              ABSOLUTE-LINE
            </text>

            {/* Iconic slanted red & amber hazard BORDER-LINE slab */}
            <g className="nerv-conn-border-slab">
              <polygon
                points="244,308 358,278 358,308 244,338"
                fill={`url(#${borderHazardId})`}
                stroke="var(--nerv-alert)"
                strokeWidth="1.5"
              />
              <polygon points="258,304 344,282 344,312 258,334" fill="var(--nerv-alert)" />
              <text
                x="301"
                y="314"
                transform="rotate(-14.8 301 314)"
                className="nerv-conn-border-text"
                textAnchor="middle"
              >
                BORDER-LINE
              </text>
            </g>

            {/* ABSOLUTE-L plate callout below BORDER-LINE */}
            <text x="303" y="346" className="nerv-conn-subhead" textAnchor="middle">
              ABSOLUTE-L
            </text>
          </g>

          {/* ── 4. STATIC TELEMETRY MICRO-CODES & ADDRESS LABELS ── */}
          <g className="nerv-conn-labels" aria-hidden="true">
            {/* Bank 1: E13..E22 & tall condensed 61..70 */}
            {schematicNodes.slice(0, 10).map((n) => (
              <g key={`lbl-${n.code}`}>
                <text x="128" y={n.y + 19} className="nerv-conn-code-sm" textAnchor="end">
                  {n.code}
                </text>
                <text x="128" y={n.y + 42} className="nerv-conn-num-lg" textAnchor="end">
                  {n.displayNum}
                </text>
              </g>
            ))}

            {/* Bank 2: F21..F26 & F29..F32 */}
            {schematicNodes.slice(22, 32).map((n) => (
              <text key={`lbl-${n.code}`} x="256" y={n.y + 30} className="nerv-conn-code" textAnchor="end">
                {n.code}
              </text>
            ))}

            {/* Bank 4: K0131..K0138 + 5-bit binary bus codes */}
            {schematicNodes.slice(55, 63).map((n) => (
              <g key={`lbl-${n.code}`}>
                <text x="636" y={n.y + 29} className="nerv-conn-code" textAnchor="end">
                  {n.code}
                </text>
                {n.binary && (
                  <text x="650" y={n.y + 19} className="nerv-conn-bin">
                    {n.binary}
                  </text>
                )}
              </g>
            ))}

            {/* Bank 5: KS-02351..KS-02358 */}
            {schematicNodes.slice(65, 73).map((n) => (
              <text key={`lbl-${n.code}`} x="832" y={n.y + 16} className="nerv-conn-code" textAnchor="end">
                {n.code}
              </text>
            ))}

            {/* Bank 6: G23..G32 */}
            {schematicNodes.slice(73, 93)
              .filter((n) => n.bank === "G-BUS")
              .map((n) => (
                <text key={`lbl-${n.code}`} x="946" y={n.y + 16} className="nerv-conn-code-sm" textAnchor="end">
                  {n.code}
                </text>
              ))}

            {/* Evangelion bus telemetry micro-strings */}
            <text x="242" y="138" className="nerv-conn-micro" textAnchor="middle">
              KGTC01001
            </text>
            <text x="396" y="405" className="nerv-conn-micro">
              ATCK01100
            </text>
            <text x="412" y="514" className="nerv-conn-micro">
              GTGA0110101
            </text>
            <text x="840" y="427" className="nerv-conn-micro">
              GTGC0100 1010
            </text>
            <text x="875" y="462" className="nerv-conn-code">
              KTA
            </text>
            <text x="875" y="478" className="nerv-conn-code-sm">
              01011
            </text>
          </g>

          {/* ── 5. ALL 95 INTERACTIVE SYNAPSE CONNECTOR PLATES + AMBER LUGS ── */}
          <g className="nerv-conn-plates">
            {schematicNodes.map((node) => {
              const st = resolvedStates[node.index]!;
              const engaged = st === "locked" || st === "seated";
              const barPts = barPolygon(node.kind, node.x, node.y, node.w, node.h, node.dy);
              const lugPts = lugPolygon(node.kind, node.x, node.y, node.dy);

              return (
                <g
                  key={node.code}
                  role="button"
                  tabIndex={0}
                  aria-pressed={engaged}
                  aria-label={`Connector ${node.code} (${st})`}
                  className="nerv-conn-node"
                  data-state={st}
                  data-kind={node.kind}
                  onClick={() => handleSchematicToggle(node)}
                  onKeyDown={(e) => handleSchematicKeyDown(e, node)}
                  onMouseEnter={() => setHoveredCode(node.code)}
                  onMouseLeave={() => setHoveredCode((prev) => (prev === node.code ? null : prev))}
                  onFocus={() => setHoveredCode(node.code)}
                  onBlur={() => setHoveredCode((prev) => (prev === node.code ? null : prev))}
                >
                  <polygon className="nerv-conn-bar" points={barPts} />
                  {st === "severed" && (
                    <polygon className="nerv-conn-bar-hatch" points={barPts} fill={`url(#${hatchId})`} />
                  )}
                  <polygon className="nerv-conn-lug" points={lugPts} />
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <div className="nerv-connector-bus-bar">
        <span>
          {hoveredNode && hoveredState
            ? `NODE ${hoveredNode.code} // ${hoveredNode.bank} · ${hoveredState.toUpperCase()}`
            : `ABSOLUTE-LINE // BUS A10 · ${activeCount}/${totalSchematic} SYNAPSE LOCK`}
        </span>
        <span>CLICK ANY PLATE TO SEAT / SEVER</span>
      </div>
    </div>
  );
});

import { forwardRef, useId, useState, type HTMLAttributes } from "react";
import { useNervSfx, type NervTone } from "../theme";
import { Badge } from "../components/Badge";
import { cx } from "../utils/cx";

export type TriadVoteState = "standby" | "computing" | "accepted" | "rejected" | "breached";

export interface TriadNode {
  id: string;
  name: string;
  role?: string;
  state: TriadVoteState;
}

export interface FleetNode {
  id: string;
  name: string;
  group: string;
  status: "nominal" | "warning" | "alert" | "standby";
  loadPct: number;
  meta?: string;
}

export interface SystemMapProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  jpLabel?: string;
  code?: string;
  mode?: "triad" | "fleet";
  triadNodes?: TriadNode[];
  fleetNodes?: FleetNode[];
  interactive?: boolean;
  onTriadVoteChange?: (id: string, nextState: TriadVoteState) => void;
  onFleetNodeSelect?: (node: FleetNode) => void;
}

const DEFAULT_TRIAD: TriadNode[] = [
  { id: "balthasar", name: "BALTHASAR-2", role: "MOTHER", state: "accepted" },
  { id: "melchior", name: "MELCHIOR-1", role: "SCIENTIST", state: "accepted" },
  { id: "casper", name: "CASPER-3", role: "WOMAN", state: "computing" },
];

const DEFAULT_FLEET: FleetNode[] = [
  { id: "n1", group: "INGRESS", name: "GATEWAY-A10", status: "nominal", loadPct: 44, meta: "1.2k req/s" },
  { id: "n2", group: "INGRESS", name: "SHIELD-PROXY", status: "nominal", loadPct: 58, meta: "TLS 1.3" },
  { id: "n3", group: "MAGI CORE", name: "MELCHIOR-NODE", status: "nominal", loadPct: 72, meta: "QUORUM OK" },
  { id: "n4", group: "MAGI CORE", name: "BALTHASAR-NODE", status: "warning", loadPct: 86, meta: "THERMAL HIGH" },
  { id: "n5", group: "AGENT FLEET", name: "WORKER-K4-01", status: "nominal", loadPct: 61, meta: "SYNC 98%" },
  { id: "n6", group: "AGENT FLEET", name: "WORKER-K4-03", status: "alert", loadPct: 97, meta: "INTRUSION" },
];

const STATE_CYCLE: TriadVoteState[] = ["standby", "computing", "accepted", "rejected", "breached"];

const VOTE_STYLE: Record<
  TriadVoteState,
  { fill: string; stroke: string; ink: string; label: string; jp: string; solid: boolean }
> = {
  standby: {
    fill: "var(--nerv-surface)",
    stroke: "var(--nerv-border-strong)",
    ink: "var(--nerv-ink-muted)",
    label: "STANDBY",
    jp: "待機",
    solid: false,
  },
  computing: {
    fill: "var(--nerv-info-soft)",
    stroke: "var(--nerv-info)",
    ink: "var(--nerv-info)",
    label: "COMPUTING",
    jp: "演算中",
    solid: false,
  },
  accepted: {
    fill: "var(--nerv-nominal)",
    stroke: "var(--nerv-nominal)",
    ink: "var(--nerv-nominal-ink)",
    label: "ACCEPTED",
    jp: "承認",
    solid: true,
  },
  rejected: {
    fill: "var(--nerv-alert)",
    stroke: "var(--nerv-alert)",
    ink: "var(--nerv-alert-ink)",
    label: "DENIED",
    jp: "否定",
    solid: true,
  },
  breached: {
    fill: "var(--nerv-bg)",
    stroke: "var(--nerv-alert)",
    ink: "var(--nerv-alert)",
    label: "BREACHED",
    jp: "侵食",
    solid: false,
  },
};

const FLEET_TONE: Record<FleetNode["status"], NervTone> = {
  nominal: "nominal",
  warning: "warning",
  alert: "alert",
  standby: "neutral",
};

/**
 * Dual-mode SystemMap:
 * - mode="triad": Architectural interlocking MAGI Triad Consensus screen (chamfered crown
 *   Balthasar-2 + diagonal notched Melchior-1 & Casper-3 cradling an octagonal MAGI hub,
 *   multi-rail conduit buses, kanji verdict plates, and breach hazard hatching).
 * - mode="fleet": Multi-group cluster / microservice / AI agent fleet topology map.
 */
export const SystemMap = forwardRef<HTMLDivElement, SystemMapProps>(function SystemMap(
  {
    title,
    jpLabel = "三層決議",
    code = "CODE: 601 // AAA",
    mode = "triad",
    triadNodes: controlledTriad,
    fleetNodes = DEFAULT_FLEET,
    interactive = true,
    onTriadVoteChange,
    onFleetNodeSelect,
    className,
    ...rest
  },
  ref
) {
  const uid = useId().replace(/:/g, "");
  const { play } = useNervSfx();
  const [localTriad, setLocalTriad] = useState<TriadNode[]>(controlledTriad ?? DEFAULT_TRIAD);
  const [selectedFleetId, setSelectedFleetId] = useState<string | null>(null);
  const triad = controlledTriad ?? localTriad;

  const cycleVote = (node: TriadNode) => {
    if (!interactive) return;
    const idx = STATE_CYCLE.indexOf(node.state);
    const next = STATE_CYCLE[(idx + 1) % STATE_CYCLE.length]!;
    if (!controlledTriad) {
      setLocalTriad((prev) => prev.map((n) => (n.id === node.id ? { ...n, state: next } : n)));
    }
    play(next === "rejected" || next === "breached" ? "alert" : next === "accepted" ? "confirm" : "select");
    onTriadVoteChange?.(node.id, next);
  };

  if (mode === "fleet") {
    const groups = new Map<string, FleetNode[]>();
    for (const n of fleetNodes) {
      const list = groups.get(n.group) ?? [];
      list.push(n);
      groups.set(n.group, list);
    }
    const groupEntries = Array.from(groups.entries());
    const alertNodes = fleetNodes.filter((n) => n.status === "alert").length;

    return (
      <div ref={ref} className={cx("nerv-system-map", className)} {...rest}>
        <div className="nerv-instrument-head">
          <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
            <span className="nerv-chart-title">{title ?? "CLUSTER & FLEET TOPOLOGY"}</span>
            <span className="nerv-chart-jp">系統図</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            {alertNodes > 0 && (
              <span className="nerv-chart-pill" data-tone="alert">
                ▲ {alertNodes} ALERT
              </span>
            )}
            <span className="nerv-chart-sub">
              {fleetNodes.length} NODES · {groupEntries.length} TIERS
            </span>
          </div>
        </div>

        <div className="nerv-system-map-stage">
          <div className="nerv-system-fleet-grid">
            {groupEntries.map(([groupName, nodes], gi) => (
              <div key={groupName} className="nerv-system-group-wrap">
                <div className="nerv-system-group">
                  <div className="nerv-system-group-head">
                    <span>
                      0{gi + 1} // {groupName}
                    </span>
                    <span className="nerv-type-mono">{nodes.length} NODES</span>
                  </div>
                  <div className="nerv-system-node-list">
                    {nodes.map((node) => {
                      const tone = FLEET_TONE[node.status];
                      const active = selectedFleetId === node.id;
                      return (
                        <button
                          key={node.id}
                          type="button"
                          data-tone={tone}
                          data-selected={active ? "true" : undefined}
                          className="nerv-system-node-slab nerv-pressable-wide"
                          onClick={() => {
                            setSelectedFleetId(node.id);
                            play("click");
                            onFleetNodeSelect?.(node);
                          }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                            <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-xs)", color: "var(--nerv-ink-strong)", fontWeight: 700 }}>
                              {node.name}
                            </span>
                            <Badge tone={tone} variant={node.status === "alert" ? "solid" : "outline"}>
                              {node.status.toUpperCase()}
                            </Badge>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                            <div style={{ flex: 1, height: 6, background: "var(--nerv-surface-2)", border: "1px solid var(--nerv-border-soft)" }}>
                              <div
                                style={{
                                  width: `${Math.min(100, node.loadPct)}%`,
                                  height: "100%",
                                  background: "var(--_tone)",
                                  backgroundImage:
                                    "repeating-linear-gradient(90deg, transparent 0px, transparent 5px, var(--nerv-bg) 5px, var(--nerv-bg) 7px)",
                                }}
                              />
                            </div>
                            <span className="nerv-type-mono" style={{ fontSize: "0.625rem", color: "var(--nerv-ink-muted)" }}>
                              {node.loadPct}% {node.meta ? `· ${node.meta}` : ""}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
                {gi < groupEntries.length - 1 && (
                  <div className="nerv-system-fleet-bus" aria-hidden="true">
                    <svg viewBox="0 0 28 84" width="28" height="84" preserveAspectRatio="none">
                      <line x1="0" y1="22" x2="28" y2="22" stroke="var(--nerv-border-strong)" strokeWidth="1" />
                      <line x1="0" y1="42" x2="28" y2="42" stroke="var(--nerv-accent)" strokeWidth="1.8" strokeDasharray="4 3" className="nerv-magi-pulse" />
                      <line x1="0" y1="62" x2="28" y2="62" stroke="var(--nerv-border-strong)" strokeWidth="1" />
                      <polygon points="18,37 26,42 18,47" fill="var(--nerv-accent)" />
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Triad MAGI architectural mode
  // Ensure top = Balthasar (or node[0]), bottom-left = Melchior (or node[1]), bottom-right = Casper (or node[2])
  const top = triad[0] ?? DEFAULT_TRIAD[0]!;
  const left = triad[1] ?? DEFAULT_TRIAD[1]!;
  const right = triad[2] ?? DEFAULT_TRIAD[2]!;

  const acceptedCount = triad.filter((n) => n.state === "accepted").length;
  const rejectedCount = triad.filter((n) => n.state === "rejected").length;
  const breachedCount = triad.filter((n) => n.state === "breached").length;
  const computingCount = triad.filter((n) => n.state === "computing").length;

  const verdict =
    breachedCount > 0
      ? { label: "INTRUSION BREACH", jp: "侵食警報", tone: "alert" as NervTone, fill: true }
      : acceptedCount === 3
        ? { label: "UNANIMOUS APPROVED", jp: "満場承認", tone: "nominal" as NervTone, fill: false }
        : rejectedCount >= 2
          ? { label: "MOTION DENIED", jp: "決議否決", tone: "alert" as NervTone, fill: true }
          : acceptedCount >= 2
            ? { label: "MAJORITY APPROVED", jp: "過半承認", tone: "accent" as NervTone, fill: false }
            : { label: "DELIBERATING", jp: "審議演算", tone: "info" as NervTone, fill: false };

  const slabs: Array<{
    node: TriadNode;
    idxLabel: string;
    outerPts: string;
    innerPts: string;
    cx: number;
    cy: number;
    barX: number;
    barY: number;
    barW: number;
  }> = [
    {
      node: top,
      idxLabel: "02",
      outerPts: "182,16 378,16 378,94 334,138 226,138 182,94",
      innerPts: "189,23 371,23 371,91 331,131 229,131 189,91",
      cx: 280,
      cy: 75,
      barX: 234,
      barY: 115,
      barW: 92,
    },
    {
      node: left,
      idxLabel: "01",
      outerPts: "24,142 184,142 226,184 226,294 24,294",
      innerPts: "31,149 181,149 219,187 219,287 31,287",
      cx: 120,
      cy: 222,
      barX: 54,
      barY: 268,
      barW: 132,
    },
    {
      node: right,
      idxLabel: "03",
      outerPts: "376,142 536,142 536,294 334,294 334,184",
      innerPts: "379,149 529,149 529,287 341,287 341,187",
      cx: 440,
      cy: 222,
      barX: 374,
      barY: 268,
      barW: 132,
    },
  ];

  const hubStroke =
    breachedCount > 0 || rejectedCount >= 2
      ? "var(--nerv-alert)"
      : acceptedCount >= 2
        ? "var(--nerv-nominal)"
        : "var(--nerv-accent)";

  return (
    <div ref={ref} className={cx("nerv-system-map", className)} {...rest}>
      <div className="nerv-instrument-head">
        <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
          <span className="nerv-chart-title">{title ?? "TRIAD CONSENSUS // MAGI"}</span>
          <span className="nerv-chart-jp">{jpLabel}</span>
        </div>
        <Badge tone={verdict.tone} variant={verdict.fill ? "solid" : "outline"}>
          {verdict.label}
        </Badge>
      </div>

      <div className="nerv-system-map-stage">
        <svg
          viewBox="0 0 560 314"
          className="nerv-chart-svg"
          style={{ maxHeight: 320 }}
          role="img"
          aria-label="MAGI Triad consensus schematic"
        >
          <defs>
            <pattern id={`nerv-magi-grid-${uid}`} width="20" height="20" patternUnits="userSpaceOnUse">
              <path
                d="M 20 0 L 0 0 0 20"
                fill="none"
                stroke="var(--nerv-border-soft)"
                strokeOpacity="0.45"
                strokeWidth="0.7"
              />
            </pattern>
            <pattern
              id={`nerv-magi-breach-${uid}`}
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-45)"
            >
              <line x1="0" y1="0" x2="0" y2="8" stroke="var(--nerv-alert)" strokeOpacity="0.34" strokeWidth="2.4" />
            </pattern>
          </defs>

          {/* Architectural background schematic grid */}
          <rect x="6" y="6" width="548" height="302" fill={`url(#nerv-magi-grid-${uid})`} stroke="var(--nerv-border-soft)" strokeWidth="1" />

          {/* Corner optical fiducials */}
          <path d="M 6 20 L 6 6 L 20 6" fill="none" stroke="var(--nerv-accent)" strokeWidth="1.6" />
          <path d="M 540 6 L 554 6 L 554 20" fill="none" stroke="var(--nerv-accent)" strokeWidth="1.6" />
          <path d="M 6 294 L 6 308 L 20 308" fill="none" stroke="var(--nerv-accent)" strokeWidth="1.6" />
          <path d="M 540 308 L 554 308 L 554 294" fill="none" stroke="var(--nerv-accent)" strokeWidth="1.6" />

          {/* Top-Left Operational Metadata Plate */}
          <g fontFamily="var(--nerv-font-mono)">
            <rect x="24" y="18" width="136" height="96" fill="var(--nerv-surface)" fillOpacity="0.88" stroke="var(--nerv-border)" strokeWidth="1" />
            <rect x="24" y="18" width="136" height="17" fill="var(--nerv-surface-2)" />
            <text x="32" y="30" fill="var(--nerv-accent)" fontSize="8" fontWeight="700">
              FILE // MAGI_01
            </text>
            <text x="32" y="50" fill="var(--nerv-ink)" fontSize="8">
              {code}
            </text>
            <text x="32" y="65" fill="var(--nerv-ink-muted)" fontSize="7.5">
              QUORUM: 2 OF 3
            </text>
            <text x="32" y="80" fill="var(--nerv-ink-muted)" fontSize="7.5">
              SYNC: DIRECT BUS
            </text>
            <text x="32" y="102" fill="var(--nerv-accent)" fontSize="9.5" fontWeight="800" fontFamily="var(--nerv-font-title)">
              {verdict.jp}
            </text>
          </g>

          {/* Top-Right Quorum Tally Plate */}
          <g fontFamily="var(--nerv-font-mono)">
            <rect x="400" y="18" width="136" height="96" fill="var(--nerv-surface)" fillOpacity="0.88" stroke="var(--nerv-border)" strokeWidth="1" />
            <rect x="400" y="18" width="136" height="17" fill="var(--nerv-surface-2)" />
            <text x="408" y="30" fill="var(--nerv-accent)" fontSize="8" fontWeight="700">
              RESOLUTION TALLY
            </text>
            <text x="408" y="50" fill="var(--nerv-nominal)" fontSize="8.5" fontWeight="700">
              ACCEPT : 0{acceptedCount}
            </text>
            <text x="408" y="66" fill="var(--nerv-alert)" fontSize="8.5" fontWeight="700">
              DENIED : 0{rejectedCount}
            </text>
            <text x="408" y="82" fill={breachedCount > 0 ? "var(--nerv-alert)" : "var(--nerv-info)"} fontSize="8.5">
              {breachedCount > 0 ? `BREACH : 0${breachedCount}` : `ACTIVE : 0${computingCount}`}
            </text>
            <line x1="408" y1="92" x2="528" y2="92" stroke="var(--nerv-border-soft)" strokeWidth="1" />
            <text x="408" y="105" fill="var(--nerv-ink-muted)" fontSize="7">
              CLICK SLAB TO VOTE
            </text>
          </g>

          {/* Multi-Track Bus Conduits connecting the 3 Brains into the central MAGI Core */}
          <g className="nerv-magi-conduits">
            {/* Top vertical triple-rail bus (Balthasar -> Core) */}
            <line x1="272" y1="138" x2="272" y2="170" stroke={VOTE_STYLE[top.state].stroke} strokeWidth="1.6" />
            <line x1="280" y1="138" x2="280" y2="170" stroke={VOTE_STYLE[top.state].stroke} strokeWidth="2.4" strokeDasharray="4 3" className="nerv-magi-pulse" />
            <line x1="288" y1="138" x2="288" y2="170" stroke={VOTE_STYLE[top.state].stroke} strokeWidth="1.6" />

            {/* Left horizontal triple-rail bus (Melchior -> Core) */}
            <line x1="226" y1="204" x2="244" y2="204" stroke={VOTE_STYLE[left.state].stroke} strokeWidth="1.6" />
            <line x1="226" y1="212" x2="244" y2="212" stroke={VOTE_STYLE[left.state].stroke} strokeWidth="2.4" strokeDasharray="4 3" className="nerv-magi-pulse" />
            <line x1="226" y1="220" x2="244" y2="220" stroke={VOTE_STYLE[left.state].stroke} strokeWidth="1.6" />

            {/* Right horizontal triple-rail bus (Casper -> Core) */}
            <line x1="316" y1="204" x2="334" y2="204" stroke={VOTE_STYLE[right.state].stroke} strokeWidth="1.6" />
            <line x1="316" y1="212" x2="334" y2="212" stroke={VOTE_STYLE[right.state].stroke} strokeWidth="2.4" strokeDasharray="4 3" className="nerv-magi-pulse" />
            <line x1="316" y1="220" x2="334" y2="220" stroke={VOTE_STYLE[right.state].stroke} strokeWidth="1.6" />

            {/* Diagonal cross-link rails between Balthasar & lower wings */}
            <line x1="205" y1="118" x2="184" y2="142" stroke="var(--nerv-border-strong)" strokeWidth="1.4" strokeDasharray="3 2" />
            <line x1="355" y1="118" x2="376" y2="142" stroke="var(--nerv-border-strong)" strokeWidth="1.4" strokeDasharray="3 2" />
            {/* Lower horizontal bridge between Melchior & Casper */}
            <line x1="226" y1="274" x2="334" y2="274" stroke="var(--nerv-border-strong)" strokeWidth="1.5" />
            <rect x="256" y="266" width="48" height="16" fill="var(--nerv-bg)" stroke={hubStroke} strokeWidth="1.1" />
            <text x="280" y="277" textAnchor="middle" fill={hubStroke} fontSize="7.5" fontWeight="700" fontFamily="var(--nerv-font-mono)">
              {acceptedCount}/3 OK
            </text>
          </g>

          {/* Central Octagonal MAGI Core Hub */}
          <g>
            <polygon
              points="258,170 302,170 316,184 316,240 302,254 258,254 244,240 244,184"
              fill="var(--nerv-surface-2)"
              stroke={hubStroke}
              strokeWidth="2"
              data-bloom={breachedCount > 0 ? "box" : undefined}
            />
            <polygon
              points="261,176 299,176 310,187 310,237 299,248 261,248 250,237 250,187"
              fill="none"
              stroke={hubStroke}
              strokeOpacity="0.45"
              strokeDasharray={computingCount > 0 ? "4 3" : undefined}
              strokeWidth="1"
            />
            <text
              x="280"
              y="206"
              textAnchor="middle"
              fill={hubStroke}
              fontSize="14"
              fontWeight="700"
              letterSpacing="1.6"
              fontFamily="var(--nerv-font-display)"
            >
              MAGI
            </text>
            <text
              x="280"
              y="222"
              textAnchor="middle"
              fill="var(--nerv-ink)"
              fontSize="7.5"
              fontFamily="var(--nerv-font-mono)"
            >
              SYSTEM
            </text>
            <text
              x="280"
              y="237"
              textAnchor="middle"
              fill={hubStroke}
              fontSize="8"
              fontWeight="800"
              fontFamily="var(--nerv-font-title)"
            >
              {verdict.jp}
            </text>
          </g>

          {/* Three Interlocking Architectural Brain Slabs */}
          {slabs.map(({ node, idxLabel, outerPts, innerPts, cx: sx, cy: sy, barX, barY, barW }) => {
            const st = VOTE_STYLE[node.state];
            const isBreach = node.state === "breached";
            return (
              <g
                key={node.id}
                role="button"
                tabIndex={interactive ? 0 : undefined}
                aria-label={`${node.name}: ${node.state}. Click to cycle state.`}
                className="nerv-system-slab"
                onClick={() => cycleVote(node)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    cycleVote(node);
                  }
                }}
              >
                {/* Main sculpted chamfered slab */}
                <polygon
                  points={outerPts}
                  fill={st.fill}
                  stroke={st.stroke}
                  strokeWidth="2.2"
                  data-bloom={st.solid || isBreach ? "box" : undefined}
                />

                {/* Diagonal hazard hatch overlay on breached slab */}
                {isBreach && (
                  <polygon points={outerPts} fill={`url(#nerv-magi-breach-${uid})`} />
                )}

                {/* Scrolling hexadecimal computation readout inside computing MAGI slabs */}
                {node.state === "computing" && (
                  <g
                    fill="var(--nerv-info)"
                    fillOpacity="0.26"
                    fontSize="6.5"
                    fontFamily="var(--nerv-font-mono)"
                    textAnchor="middle"
                    className="nerv-magi-hex-stream"
                    aria-hidden="true"
                  >
                    <text x={sx} y={sy - 14}>0x7F3A 9C04 E1B2 4401</text>
                    <text x={sx} y={sy + 34}>MAGI::HASH 0xB8F1 A209</text>
                  </g>
                )}

                {/* Inner recessed architectural border */}
                <polygon
                  points={innerPts}
                  fill="none"
                  stroke={st.solid ? st.ink : st.stroke}
                  strokeOpacity={st.solid ? 0.55 : 0.4}
                  strokeWidth="1"
                />

                {/* Brain index + name header */}
                <text
                  x={sx}
                  y={sy - 26}
                  textAnchor="middle"
                  fill={st.ink}
                  fillOpacity="0.88"
                  fontSize="9.5"
                  fontWeight="700"
                  letterSpacing="1.3"
                  fontFamily="var(--nerv-font-label)"
                >
                  [{idxLabel}] {node.name}
                </text>

                {/* Primary English Verdict Stamp */}
                <text
                  x={sx}
                  y={sy + 2}
                  textAnchor="middle"
                  fill={st.ink}
                  fontSize="21"
                  fontWeight="700"
                  letterSpacing="1.8"
                  fontFamily="var(--nerv-font-display)"
                >
                  {st.label}
                </text>

                {/* Japanese Verdict Kanji + Personality Role */}
                <text
                  x={sx}
                  y={sy + 20}
                  textAnchor="middle"
                  fill={st.ink}
                  fillOpacity="0.85"
                  fontSize="10"
                  fontWeight="800"
                  letterSpacing="1.6"
                  fontFamily="var(--nerv-font-title)"
                >
                  {st.jp}
                  {node.role ? ` · ${node.role}` : ""}
                </text>

                {/* Micro bottom integrity bar */}
                <rect
                  x={barX}
                  y={barY}
                  width={barW}
                  height="5"
                  fill="none"
                  stroke={st.ink}
                  strokeOpacity="0.45"
                  strokeWidth="0.9"
                />
                <rect
                  x={barX + 1}
                  y={barY + 1}
                  width={
                    node.state === "accepted"
                      ? barW - 2
                      : node.state === "computing"
                        ? (barW - 2) * 0.62
                        : node.state === "standby"
                          ? (barW - 2) * 0.25
                          : (barW - 2) * 0.9
                  }
                  height="3"
                  fill={st.ink}
                  fillOpacity={st.solid ? 0.85 : 0.7}
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="nerv-connector-bus-bar" data-tone={verdict.tone}>
        <span>
          VERDICT: <strong>{verdict.label}</strong> ({verdict.jp}) · QUORUM {acceptedCount}/3
        </span>
        <span>{interactive ? "CLICK ANY BRAIN TO CYCLE VOTE" : code}</span>
      </div>
    </div>
  );
});

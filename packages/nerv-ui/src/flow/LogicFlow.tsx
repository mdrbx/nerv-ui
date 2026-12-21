import { useEffect, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import { useNervBeat } from "../clock";
import { useNervShell, type NervTone } from "../theme";
import { Button } from "../components/Button";
import { cx } from "../utils/cx";

export interface LogicFlowNodeData extends Record<string, unknown> {
  code: string;
  label: string;
  status: "nominal" | "active" | "warning" | "breached";
  load?: number;
}

export type LogicFlowNode = Node<LogicFlowNodeData, "nervRegister">;

export interface LogicFlowProps {
  title?: string;
  jpLabel?: string;
  nodes?: LogicFlowNode[];
  edges?: Edge[];
  height?: number;
  /** Enable interactive stepped red intrusion cascade toolbar. */
  showControls?: boolean;
  className?: string;
}

const DEFAULT_NODES: LogicFlowNode[] = [
  { id: "r1", type: "nervRegister", position: { x: 20, y: 80 }, data: { code: "REG-01", label: "PERIMETER FIREWALL", status: "nominal", load: 34 } },
  { id: "r2", type: "nervRegister", position: { x: 235, y: 15 }, data: { code: "REG-02", label: "PRIBNOW ROUTER", status: "active", load: 62 } },
  { id: "r3", type: "nervRegister", position: { x: 235, y: 145 }, data: { code: "REG-03", label: "A10 NEURAL BUS", status: "nominal", load: 51 } },
  { id: "r4", type: "nervRegister", position: { x: 460, y: 15 }, data: { code: "REG-04", label: "MELCHIOR KERNEL", status: "nominal", load: 74 } },
  { id: "r5", type: "nervRegister", position: { x: 460, y: 145 }, data: { code: "REG-05", label: "CASPER CONSENSUS", status: "warning", load: 81 } },
  { id: "r6", type: "nervRegister", position: { x: 685, y: 80 }, data: { code: "REG-06", label: "TERMINAL DOGMA LOCK", status: "nominal", load: 22 } },
];

const DEFAULT_EDGES: Edge[] = [
  { id: "e1-2", source: "r1", target: "r2", type: "step" },
  { id: "e1-3", source: "r1", target: "r3", type: "step" },
  { id: "e2-4", source: "r2", target: "r4", type: "step" },
  { id: "e3-5", source: "r3", target: "r5", type: "step" },
  { id: "e4-6", source: "r4", target: "r6", type: "step" },
  { id: "e5-6", source: "r5", target: "r6", type: "step" },
];

function RegisterNode({ data }: NodeProps<LogicFlowNode>) {
  const tone: NervTone =
    data.status === "breached"
      ? "alert"
      : data.status === "warning"
        ? "warning"
        : data.status === "active"
          ? "accent"
          : "nominal";

  return (
    <div
      data-tone={tone}
      data-breached={data.status === "breached" ? "true" : undefined}
      className="nerv-flow-node"
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: "var(--_tone)", border: 0, width: 7, height: 7, borderRadius: 0 }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
        <span style={{ color: "var(--_tone)", fontWeight: 700 }}>{data.code}</span>
        <span style={{ color: "var(--_tone)" }}>{data.status.toUpperCase()}</span>
      </div>
      <div
        className="nerv-type-label"
        style={{ marginTop: "0.2rem", color: "var(--nerv-ink-strong)", fontSize: "0.6875rem" }}
      >
        {data.label}
      </div>
      {data.load !== undefined && (
        <div style={{ marginTop: "0.35rem", height: 4, background: "var(--nerv-bg)", border: "1px solid var(--nerv-border-soft)" }}>
          <div style={{ width: `${Math.min(100, data.load)}%`, height: "100%", background: "var(--_tone)" }} />
        </div>
      )}
      <Handle
        type="source"
        position={Position.Right}
        style={{ background: "var(--_tone)", border: 0, width: 7, height: 7, borderRadius: 0 }}
      />
    </div>
  );
}

const NODE_TYPES = { nervRegister: RegisterNode };

/**
 * Pannable register-stack logic flow graph built on @xyflow/react with
 * stepped red intrusion cascade synchronized on the shared NERV clock beat.
 */
export function LogicFlow({
  title = "LOGIC FLOW // REGISTER STACK",
  jpLabel = "論理回路",
  nodes: initialNodes = DEFAULT_NODES,
  edges: initialEdges = DEFAULT_EDGES,
  height = 340,
  showControls = true,
  className,
}: LogicFlowProps) {
  const { skin, playSfx } = useNervShell();
  const [intruding, setIntruding] = useState(false);
  const [breachCount, setBreachCount] = useState(0);
  const { beatIndex } = useNervBeat(intruding);

  useEffect(() => {
    if (!intruding) return;
    setBreachCount((prev) => {
      const next = Math.min(initialNodes.length, prev + 1);
      if (next !== prev) playSfx("alert");
      return next;
    });
  }, [beatIndex, intruding, initialNodes.length, playSfx]);

  const activeNodes = useMemo(
    () =>
      initialNodes.map((n, idx) =>
        idx < breachCount
          ? { ...n, data: { ...n.data, status: "breached" as const, load: 100 } }
          : n
      ),
    [initialNodes, breachCount]
  );

  const breachedIds = useMemo(
    () => new Set(activeNodes.filter((n) => n.data.status === "breached").map((n) => n.id)),
    [activeNodes]
  );

  const activeEdges = useMemo(
    () =>
      initialEdges.map((edge) => {
        const hot = breachedIds.has(edge.source);
        return {
          ...edge,
          animated: hot,
          style: {
            stroke: hot ? skin.alert : skin.accent,
            strokeWidth: hot ? 2.2 : 1.4,
          },
        };
      }),
    [initialEdges, breachedIds, skin.alert, skin.accent]
  );

  return (
    <div className={cx("nerv-logic-flow", className)}>
      <div className="nerv-instrument-head">
        <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
          <span className="nerv-chart-title">{title}</span>
          <span className="nerv-type-title" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-ink-muted)" }}>
            {jpLabel}
          </span>
        </div>

        {showControls && (
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
            <span className="nerv-chart-sub">
              BREACHED {breachCount}/{initialNodes.length}
            </span>
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                setIntruding(true);
                setBreachCount((c) => Math.max(1, c));
                playSfx("breach");
              }}
            >
              INTRUSION
            </Button>
            <Button
              size="sm"
              variant="nominal"
              onClick={() => {
                setIntruding(false);
                setBreachCount(0);
                playSfx("confirm");
              }}
            >
              PURGE
            </Button>
          </div>
        )}
      </div>

      <div className="nerv-logic-flow-canvas" style={{ height }}>
        <ReactFlow
          nodes={activeNodes}
          edges={activeEdges}
          nodeTypes={NODE_TYPES}
          fitView
          proOptions={{ hideAttribution: true }}
          nodesDraggable
          panOnDrag
        >
          <Background color={skin.grid} gap={22} size={1} />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </div>
  );
}

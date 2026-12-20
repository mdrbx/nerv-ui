"use client";

import {
  AreaChart,
  Badge,
  DataGrid,
  StatTile,
  SystemMap,
  type DataGridRowStatus,
} from "@mdrbx/nerv-ui";

const WORKER_ROWS = [
  { id: "AGT-01", agent: "PLANNER-ALPHA", model: "MAGI-PRO", tokens: 42180, latencyMs: 310, status: "NOMINAL" },
  { id: "AGT-02", agent: "SYNTH-CODER", model: "MAGI-PRO", tokens: 88420, latencyMs: 640, status: "NOMINAL" },
  { id: "AGT-03", agent: "SEC-AUDITOR", model: "MAGI-FLASH", tokens: 19300, latencyMs: 1120, status: "ALERT" },
  { id: "AGT-04", agent: "VERIFIER-09", model: "MAGI-LITE", tokens: 12050, latencyMs: 1840, status: "CRITICAL" },
];

export function AgentOpsBlock() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--nerv-space-4)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "var(--nerv-space-3)" }}>
        <StatTile label="ACTIVE AGENTS" jpLabel="稼働体" value="12" unit="NODES" delta="+3" tone="nominal" sparkline={[6, 8, 9, 10, 12]} />
        <StatTile label="TOKEN THROUGHPUT" jpLabel="処理量" value="4.82" unit="K/S" delta="+14%" tone="accent" sparkline={[2.8, 3.4, 3.9, 4.4, 4.82]} />
        <StatTile label="P95 LATENCY" jpLabel="遅延" value="640" unit="MS" delta="-42ms" tone="info" sparkline={[810, 760, 710, 680, 640]} />
        <StatTile label="ESCALATIONS" jpLabel="警報" value="01" unit="OPEN" delta="SEC-03" tone="warning" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "var(--nerv-space-4)" }}>
        <SystemMap mode="fleet" title="AUTONOMOUS AGENT FLEET TOPOLOGY" jpLabel="自律群" />
        <AreaChart
          title="TOKEN BUDGET & TOOL CALLS"
          stacked
          unit="k"
          labels={["00m", "05m", "10m", "15m", "20m", "25m", "30m"]}
          series={[
            { id: "prompt", label: "REASONING", values: [24, 32, 38, 45, 41, 52, 58], tone: "accent" },
            { id: "tools", label: "TOOL EXEC", values: [10, 14, 19, 16, 22, 25, 21], tone: "nominal" },
          ]}
        />
      </div>

      <DataGrid
        title="WORKER TELEMETRY QUEUE"
        searchable
        rows={WORKER_ROWS}
        getRowStatus={(r): DataGridRowStatus =>
          r.status === "CRITICAL" ? "critical" : r.status === "ALERT" ? "alert" : "nominal"
        }
        columns={[
          { key: "id", header: "ID", sortable: true },
          { key: "agent", header: "AGENT ROLE", sortable: true },
          { key: "model", header: "MODEL", sortable: true },
          { key: "tokens", header: "TOKENS", align: "right", sortable: true, type: "number" },
          { key: "latencyMs", header: "LATENCY (MS)", align: "right", sortable: true, type: "number" },
          {
            key: "status",
            header: "STATE",
            sortable: true,
            render: (v) => (
              <Badge tone={v === "CRITICAL" ? "alert" : v === "ALERT" ? "warning" : "nominal"} variant="subtle">
                {String(v)}
              </Badge>
            ),
          },
        ]}
      />
    </div>
  );
}

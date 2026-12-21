# NERV-UI v2.0 Composition Recipes

## 1. Multi-Theme Operations Cockpit
```tsx
"use client";
import {
  NervShell,
  NervToastProvider,
  NervTooltipProvider,
  StatTile,
  SyncBlock,
  BarChart,
  DataGrid,
  Countdown,
} from "@mdrbx/nerv-ui";
import { NervPostLayer } from "@mdrbx/nerv-ui/post";
import "@mdrbx/nerv-ui/styles.css";

export function OperationsCockpit() {
  return (
    <NervShell defaultTheme="modern" defaultFx="gpu" persistKey="ops" grid scanlines fxShortcut>
      <NervTooltipProvider>
        <NervToastProvider>
          <NervPostLayer />
          <main style={{ padding: 24, display: "grid", gap: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
              <StatTile label="UPTIME" jpLabel="稼働率" value="99.98" unit="%" tone="nominal" />
              <StatTile label="P95 LATENCY" jpLabel="遅延" value="42" unit="MS" tone="accent" />
              <Countdown initialSeconds={300} />
            </div>
            <SyncBlock scenario="drift" channelCount={6} />
            <BarChart title="CLUSTER LOAD" unit="%" threshold={85} data={[
              { label: "EU-1", value: 64 },
              { label: "US-1", value: 88 },
              { label: "AP-1", value: 52 },
            ]} />
            <DataGrid
              title="ACTIVE SERVICES"
              searchable
              rows={[
                { id: "SVC-01", name: "GATEWAY", load: 64, status: "NOMINAL" },
                { id: "SVC-02", name: "SCHEDULER", load: 91, status: "CRITICAL" },
              ]}
              getRowStatus={(r) => (r.status === "CRITICAL" ? "critical" : "nominal")}
              columns={[
                { key: "id", header: "ID", sortable: true },
                { key: "name", header: "SERVICE", sortable: true },
                { key: "load", header: "LOAD %", align: "right", sortable: true, type: "number" },
                { key: "status", header: "STATE", sortable: true },
              ]}
            />
          </main>
        </NervToastProvider>
      </NervTooltipProvider>
    </NervShell>
  );
}
```

## 2. AI Agent Fleet Monitor
Combine `SystemMap mode="fleet"`, `AreaChart`, `StatTile`, and `DataGrid` inside `<NervShell defaultTheme="wille">` or `<NervShell defaultTheme="blueprint">` for daylight monitoring.

## 3. Accessible Clearance Authentication Terminal
Combine `Card`, `Input` (native labels + `error`), `Checkbox`, `Progress`, `Button`, `ClassifiedOverlay` (`inert`), and `StatusStamp`. Always validate inputs accessibly and never gate form submission on hover-only controls or animations.

## 4. 3D Topographic & MAGI Consensus Console
Import `TopoMap` from `@mdrbx/nerv-ui/3d` and `LogicFlow` from `@mdrbx/nerv-ui/flow` (remembering `@xyflow/react/dist/style.css` when using `LogicFlow`). Pair with `SystemMap mode="triad"`, `TargetingReticle`, and `TerminalConsole`.

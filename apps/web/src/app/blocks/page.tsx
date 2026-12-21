"use client";

import { useState, type ReactNode } from "react";
import { Badge, Card, SegmentedControl, SyncBlock } from "@mdrbx/nerv-ui";
import { CodeTabs } from "../../components/CodeTabs";
import { AgentOpsBlock } from "../../blocks/AgentOpsBlock";
import { AuthTerminalBlock } from "../../blocks/AuthTerminalBlock";
import { IncidentWarRoomBlock } from "../../blocks/IncidentWarRoomBlock";
import { MagiConsensusBlock } from "../../blocks/MagiConsensusBlock";
import { SurveillanceDeckBlock } from "../../blocks/SurveillanceDeckBlock";
import { TacticalTopoBlock } from "../../blocks/TacticalTopoBlock";

interface BlockDef {
  id: string;
  registryName: string;
  title: string;
  jp: string;
  description: string;
  deps: string[];
  code: string;
  render: () => ReactNode;
}

const BLOCKS: BlockDef[] = [
  {
    id: "sync-block",
    registryName: "nerv-sync-block",
    title: "Multi-Channel Sync Block",
    jp: "神経同期群",
    description:
      "Flagship real-time phase convergence monitor uniting SyncModel physics, PhasePlot, 60 fps Canvas Scope, and OffsetStrips.",
    deps: ["@mdrbx/nerv-ui"],
    code: `import { SyncBlock } from "@mdrbx/nerv-ui";

export function SyncDeck() {
  return <SyncBlock scenario="drift" channelCount={6} />;
}`,
    render: () => <SyncBlock scenario="drift" channelCount={6} />,
  },
  {
    id: "magi-consensus-block",
    registryName: "magi-consensus-block",
    title: "MAGI Consensus & Intrusion Block",
    jp: "三賢人合議",
    description:
      "Interactive MAGI Triad voting slabs with live quorum stamp, REPL TerminalConsole, and React Flow LogicFlow register intrusion cascade.",
    deps: ["@mdrbx/nerv-ui", "@xyflow/react"],
    code: `import { SystemMap, TerminalConsole, StatusStamp } from "@mdrbx/nerv-ui";
import { LogicFlow } from "@mdrbx/nerv-ui/flow";
// Install complete block via:
// npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/magi-consensus-block.json`,
    render: () => <MagiConsensusBlock />,
  },
  {
    id: "tactical-topo-block",
    registryName: "tactical-topo-block",
    title: "3D Tactical Topographic Radar",
    jp: "立体地形図",
    description:
      "Interactive Three.js wireframe + marching-squares contour TopoMap paired with optical TargetingReticle, Gauge, and perimeter LevelBars.",
    deps: ["@mdrbx/nerv-ui", "three"],
    code: `import { TargetingReticle, Gauge, LevelBars } from "@mdrbx/nerv-ui";
import { TopoMap } from "@mdrbx/nerv-ui/3d";
// Install complete block via:
// npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/tactical-topo-block.json`,
    render: () => <TacticalTopoBlock />,
  },
  {
    id: "surveillance-deck-block",
    registryName: "surveillance-deck-block",
    title: "Surveillance Intercept Deck",
    jp: "多画面監視",
    description:
      "4-channel procedural Canvas SurveillanceWall framed by MonitorOverlay with AlertFlash marquee, 7-segment Countdown, and live StatusPlates.",
    deps: ["@mdrbx/nerv-ui"],
    code: `import { SurveillanceWall, MonitorOverlay, AlertFlash, Countdown } from "@mdrbx/nerv-ui";
// Install complete block via:
// npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/surveillance-deck-block.json`,
    render: () => <SurveillanceDeckBlock />,
  },
  {
    id: "agent-ops-block",
    registryName: "agent-ops-block",
    title: "AI Agent Fleet & Telemetry Ops",
    jp: "自律群監視",
    description:
      "Modern operational monitor for autonomous AI agents: SystemMap fleet topology, token throughput AreaChart, KPI StatTiles, and sortable DataGrid v2.",
    deps: ["@mdrbx/nerv-ui"],
    code: `import { SystemMap, AreaChart, StatTile, DataGrid } from "@mdrbx/nerv-ui";
// Install complete block via:
// npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/agent-ops-block.json`,
    render: () => <AgentOpsBlock />,
  },
  {
    id: "auth-terminal-block",
    registryName: "auth-terminal-block",
    title: "Zero-Trust Auth Clearance Terminal",
    jp: "認証端末",
    description:
      "Accessible authentication workflow with native useId labels, keyboard validation, biometric Progress bar, inert ClassifiedOverlay, and StatusStamp.",
    deps: ["@mdrbx/nerv-ui"],
    code: `import { Input, Checkbox, Button, Progress, ClassifiedOverlay, StatusStamp } from "@mdrbx/nerv-ui";
// Install complete block via:
// npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/auth-terminal-block.json`,
    render: () => <AuthTerminalBlock />,
  },
  {
    id: "incident-warroom-block",
    registryName: "incident-warroom-block",
    title: "Incident Command War-Room",
    jp: "緊急対策室",
    description:
      "Crisis coordination board combining EmergencyBanner, interactive HexField, PhaseStatusStack, blast armor LevelBars, Connectors, and EmergencyTakeover.",
    deps: ["@mdrbx/nerv-ui"],
    code: `import { EmergencyBanner, HexField, PhaseStatusStack, LevelBars, Connectors, EmergencyTakeover } from "@mdrbx/nerv-ui";
// Install complete block via:
// npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/incident-warroom-block.json`,
    render: () => <IncidentWarRoomBlock />,
  },
];

export default function BlocksPage() {
  const [selectedId, setSelectedId] = useState<string>("all");
  const visible = selectedId === "all" ? BLOCKS : BLOCKS.filter((b) => b.id === selectedId);

  return (
    <div className="site-stack">
      <header className="site-page-header nerv-bracketed">
        <span className="site-page-kicker">
          COMPOSITE BLOCKS // 7 DROP-IN SUBSYSTEMS · SHADCN REGISTRY &amp; NPM
        </span>
        <h1 className="site-page-title">COPYABLE BLOCKS</h1>
        <p className="site-page-desc">
          Pre-assembled multi-component subsystems ready to drop into any React, Vite, or Next.js
          application. Every block automatically adapts to all 5 NERV-UI themes, density modes,
          reduced motion, and GPU post-processing.
        </p>

        <SegmentedControl
          ariaLabel="Filter blocks"
          value={selectedId}
          onValueChange={setSelectedId}
          options={[
            { value: "all", label: `ALL (${BLOCKS.length})` },
            ...BLOCKS.map((b) => ({ value: b.id, label: b.title.split(" ")[0] })),
          ]}
        />
      </header>

      {visible.map((block, index) => (
        <Card
          key={block.id}
          title={`0${index + 1} // ${block.title.toUpperCase()} · ${block.jp}`}
          subtitle={block.description}
          bracketed
          headerAction={
            <div className="site-row">
              {block.deps.map((d) => (
                <Badge key={d} tone="accent" variant="subtle" showGlyph={false}>
                  {d}
                </Badge>
              ))}
            </div>
          }
        >
          <div className="site-stack">
            <div className="site-stage">{block.render()}</div>
            <CodeTabs
              title={block.registryName}
              tabs={[
                {
                  id: "shadcn",
                  label: "shadcn CLI",
                  code: `npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/${block.registryName}.json`,
                },
                { id: "tsx", label: "Usage TSX", code: block.code },
              ]}
            />
          </div>
        </Card>
      ))}
    </div>
  );
}

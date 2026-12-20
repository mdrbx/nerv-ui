"use client";

import { useState } from "react";
import {
  Badge,
  Card,
  Countdown,
  Gauge,
  PieChart,
  SeeleMonolith,
  SegmentedControl,
  Stepper,
  SyncBlock,
  TargetingReticle,
  TerminalConsole,
  UnitDossier,
  useNervShell,
} from "@mdrbx/nerv-ui";
import { AgentOpsBlock } from "../../blocks/AgentOpsBlock";
import { AuthTerminalBlock } from "../../blocks/AuthTerminalBlock";
import { IncidentWarRoomBlock } from "../../blocks/IncidentWarRoomBlock";
import { MagiConsensusBlock } from "../../blocks/MagiConsensusBlock";
import { SurveillanceDeckBlock } from "../../blocks/SurveillanceDeckBlock";
import { TacticalTopoBlock } from "../../blocks/TacticalTopoBlock";

type ExampleId = "warroom" | "surveillance" | "agents" | "magi" | "auth";

export default function ExamplesPage() {
  const { meta } = useNervShell();
  const [active, setActive] = useState<ExampleId>("warroom");

  return (
    <div className="site-stack">
      <header className="site-page-header nerv-bracketed">
        <div className="site-row-between">
          <div className="site-stack-sm">
            <span className="site-page-kicker">
              FULL-PAGE APPLICATION TEMPLATES // MULTI-THEME LIVE DEMOS ({meta.label.toUpperCase()})
            </span>
            <h1 className="site-page-title">APPLICATION EXAMPLES</h1>
            <p className="site-page-desc">
              Five end-to-end operational interfaces demonstrating NERV-UI v2.0 across command
              centers, surveillance decks, autonomous AI agent operations, MAGI consensus terminals,
              and zero-trust authentication gates. Toggle any of the 5 themes in the top bar to
              transform every template instantaneously.
            </p>
          </div>
          <Badge tone="nominal" variant="subtle">
            5 TEMPLATES × 5 THEMES
          </Badge>
        </div>

        <SegmentedControl
          ariaLabel="Select application template"
          value={active}
          onValueChange={(v) => setActive(v as ExampleId)}
          options={[
            { value: "warroom", label: "01 WAR-ROOM" },
            { value: "surveillance", label: "02 SURVEILLANCE" },
            { value: "agents", label: "03 AGENT FLEET" },
            { value: "magi", label: "04 MAGI CONSOLE" },
            { value: "auth", label: "05 CLEARANCE GATE" },
          ]}
        />
      </header>

      {active === "warroom" && (
        <div className="site-stack">
          <IncidentWarRoomBlock />
          <div className="site-grid-cockpit">
            <SyncBlock scenario="perturbation" channelCount={6} />
            <div className="site-stack">
              <Countdown initialSeconds={300} />
              <TacticalTopoBlock />
            </div>
          </div>
        </div>
      )}

      {active === "surveillance" && (
        <div className="site-stack">
          <SurveillanceDeckBlock />
          <div className="site-grid-2">
            <TargetingReticle height={240} />
            <TerminalConsole maxHeight={240} />
          </div>
        </div>
      )}

      {active === "agents" && (
        <div className="site-stack">
          <AgentOpsBlock />
          <div className="site-grid-2">
            <Gauge label="FLEET UTILIZATION" value={79} unit="%" threshold={90} />
            <PieChart
              title="WORKLOAD DISTRIBUTION"
              variant="donut"
              unit="%"
              slices={[
                { id: "code", label: "SYNTHESIS", value: 46, tone: "accent" },
                { id: "verify", label: "VERIFICATION", value: 31, tone: "nominal" },
                { id: "audit", label: "SECURITY", value: 23, tone: "info" },
              ]}
            />
          </div>
        </div>
      )}

      {active === "magi" && (
        <div className="site-stack">
          <MagiConsensusBlock />
          <div className="site-grid-2">
            <Card title="SEELE AUDIO COUNCIL // SOUND ONLY">
              <div className="nerv-monolith-row">
                <SeeleMonolith number={1} speaking />
                <SeeleMonolith number={2} />
                <SeeleMonolith number={3} speaking />
                <SeeleMonolith number={4} />
              </div>
            </Card>
            <UnitDossier
              code="MAGI-OP-01"
              name="CHIEF SYSTEMS ARCHITECT"
              role="QUORUM VERIFICATION LEAD"
              status="ONLINE"
              syncRatio={94}
              fields={[
                { label: "NODE ACCESS", value: "ALL 3 SLABS" },
                { label: "INTRUSION", value: "CONTAINED" },
                { label: "AUDIT LOG", value: "SIGNED" },
              ]}
            />
          </div>
        </div>
      )}

      {active === "auth" && (
        <div className="site-stack">
          <Card title="CLEARANCE VERIFICATION SEQUENCE">
            <Stepper
              steps={[
                { id: "1", label: "CALLSIGN", description: "OPERATOR ID", status: "completed" },
                { id: "2", label: "PASSKEY", description: "HARDWARE KEY", status: "active" },
                { id: "3", label: "DECRYPT", description: "LEVEL 04 DOSSIER", status: "pending" },
              ]}
            />
          </Card>
          <AuthTerminalBlock />
        </div>
      )}
    </div>
  );
}

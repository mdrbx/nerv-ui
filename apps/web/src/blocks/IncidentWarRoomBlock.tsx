"use client";

import { useState } from "react";
import {
  Button,
  Card,
  Connectors,
  EmergencyBanner,
  EmergencyTakeover,
  HexField,
  LevelBars,
  PhaseStatusStack,
  SegmentedControl,
  type ConnectorSequence,
  type HexFieldMode,
} from "@mdrbx/nerv-ui";

export function IncidentWarRoomBlock() {
  const [posture, setPosture] = useState<"defend" | "breach">("defend");
  const [takeoverOpen, setTakeoverOpen] = useState(false);

  const hexMode: HexFieldMode = posture === "breach" ? "breaching" : "holding";
  const seq: ConnectorSequence = posture === "breach" ? "severing" : "locked";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--nerv-space-4)" }}>
      <EmergencyTakeover open={takeoverOpen} onDismiss={() => setTakeoverOpen(false)} />

      <EmergencyBanner
        tone={posture === "breach" ? "alert" : "warning"}
        code={posture === "breach" ? "CODE RED" : "STANDBY"}
        title={posture === "breach" ? "CONTAINMENT BREACH IN SECTOR 07" : "INCIDENT COMMAND WAR-ROOM ONLINE"}
        subtitle="Switch posture or trigger full-screen emergency honeycomb takeover."
        action={
          <div style={{ display: "flex", gap: "var(--nerv-space-2)" }}>
            <SegmentedControl
              ariaLabel="Incident posture"
              value={posture}
              onValueChange={(v) => setPosture(v as "defend" | "breach")}
              options={[
                { value: "defend", label: "HOLD" },
                { value: "breach", label: "BREACH" },
              ]}
            />
            <Button size="sm" variant="danger" onClick={() => setTakeoverOpen(true)}>
              TAKEOVER
            </Button>
          </div>
        }
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "var(--nerv-space-4)" }}>
        <Card title="A.T. BARRIER CONTAINMENT">
          <HexField mode={hexMode} strength={posture === "breach" ? 29 : 84} height={290} />
        </Card>

        <div style={{ display: "flex", flexDirection: "column", gap: "var(--nerv-space-3)" }}>
          <PhaseStatusStack
            title="BULKHEAD & SYNAPSE LOCKS"
            phases={[
              { id: "1", label: "NORTH GATE", status: "nominal", value: 94, readout: "SEALED" },
              { id: "2", label: "THERMAL DUCT", status: posture === "breach" ? "alert" : "warning", value: posture === "breach" ? 28 : 66, readout: posture === "breach" ? "BREACH" : "STRESS" },
              { id: "3", label: "CORE VAULT", status: "nominal", value: 88, readout: "LOCKED" },
            ]}
          />
          <LevelBars
            title="BLAST ARMOR RESERVES"
            threshold={50}
            channels={[
              { id: "b1", label: "BLK-1", value: 90 },
              { id: "b2", label: "BLK-2", value: posture === "breach" ? 34 : 74 },
              { id: "b3", label: "BLK-3", value: 82 },
              { id: "b4", label: "BLK-4", value: 65 },
            ]}
          />
        </div>
      </div>

      <Card title="UMBILICAL BUS SEVERANCE RAIL">
        <Connectors count={16} sequence={seq} />
      </Card>
    </div>
  );
}

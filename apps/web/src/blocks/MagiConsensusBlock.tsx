"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  StatusStamp,
  SystemMap,
  TerminalConsole,
  type TriadNode,
  type TriadVoteState,
} from "@mdrbx/nerv-ui";
import { LogicFlow } from "@mdrbx/nerv-ui/flow";

const INITIAL_TRIAD: TriadNode[] = [
  { id: "balthasar", name: "BALTHASAR-2", role: "MOTHER", state: "accepted" },
  { id: "melchior", name: "MELCHIOR-1", role: "SCIENTIST", state: "accepted" },
  { id: "casper", name: "CASPER-3", role: "WOMAN", state: "computing" },
];

export function MagiConsensusBlock() {
  const [nodes, setNodes] = useState<TriadNode[]>(INITIAL_TRIAD);

  const accepted = nodes.filter((n) => n.state === "accepted").length;
  const rejected = nodes.filter((n) => n.state === "rejected" || n.state === "breached").length;
  const verdict = accepted >= 2 ? "APPROVED" : rejected >= 2 ? "REFUSED" : "DELIBERATING";

  const handleVote = (id: string, nextState: TriadVoteState) => {
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, state: nextState } : n)));
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "var(--nerv-space-4)" }}>
      <Card
        title="MAGI SUPERCOMPUTER CONSENSUS // 三賢人合議"
        subtitle="Click any triad slab to cycle its vote state"
        headerAction={
          <div style={{ display: "flex", gap: "var(--nerv-space-2)", alignItems: "center" }}>
            <Badge tone={verdict === "APPROVED" ? "nominal" : verdict === "REFUSED" ? "alert" : "warning"}>
              {verdict} ({accepted}/3)
            </Badge>
            <Button size="sm" variant="ghost" onClick={() => setNodes(INITIAL_TRIAD)}>
              RESET
            </Button>
          </div>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--nerv-space-4)" }}>
          <SystemMap mode="triad" triadNodes={nodes} interactive onTriadVoteChange={handleVote} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--nerv-space-3)" }}>
            <TerminalConsole maxHeight={160} style={{ flex: 1 }} />
            <StatusStamp
              text={verdict}
              tone={verdict === "APPROVED" ? "nominal" : verdict === "REFUSED" ? "alert" : "warning"}
              rotateDeg={-6}
            />
          </div>
        </div>
      </Card>

      <LogicFlow height={420} />
    </div>
  );
}

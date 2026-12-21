"use client";

import { useState, type FormEvent } from "react";
import {
  Button,
  Card,
  Checkbox,
  ClassifiedOverlay,
  Input,
  Progress,
  StatusStamp,
} from "@mdrbx/nerv-ui";

export function AuthTerminalBlock() {
  const [operatorId, setOperatorId] = useState("KESTREL-04");
  const [passkey, setPasskey] = useState("MAGI-CLEARANCE-04");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | undefined>();
  const [authorized, setAuthorized] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!operatorId.trim() || passkey.trim().length < 6) {
      setError("Valid Operator ID and >= 6 character clearance key required.");
      setAuthorized(false);
      return;
    }
    setError(undefined);
    setAuthorized(true);
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "var(--nerv-space-4)" }}>
      <Card
        title="ZERO-TRUST CLEARANCE GATE // 認証端末"
        subtitle="Accessible native form labels, keyboard validation, and inert dossier unlock"
        bracketed
      >
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "var(--nerv-space-3)" }}>
          <Input
            label="OPERATOR IDENTIFIER"
            value={operatorId}
            onChange={(e) => setOperatorId(e.target.value)}
            placeholder="KESTREL-04"
          />
          <Input
            label="CLEARANCE KEY"
            type="password"
            value={passkey}
            onChange={(e) => setPasskey(e.target.value)}
            error={error}
          />
          <Checkbox
            label="BIND HARDWARE TOKEN TO CURRENT SESSION"
            checked={remember}
            onCheckedChange={setRemember}
          />
          <Progress
            label="BIOMETRIC HANDSHAKE"
            value={authorized ? 100 : 42}
            tone={authorized ? "nominal" : "accent"}
          />
          <div style={{ display: "flex", gap: "var(--nerv-space-2)" }}>
            <Button type="submit" variant="primary">
              VERIFY CLEARANCE
            </Button>
            {authorized && (
              <Button type="button" variant="ghost" onClick={() => setAuthorized(false)}>
                RE-LOCK
              </Button>
            )}
          </div>
        </form>
      </Card>

      <Card title="RESTRICTED OPERATIONS DOSSIER">
        <ClassifiedOverlay
          locked={!authorized}
          classification="TOP SECRET // LEVEL 04"
          onUnlock={() => setAuthorized(true)}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--nerv-space-3)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong className="nerv-type-title" style={{ color: "var(--nerv-accent)" }}>
                CLEARANCE GRANTED // {operatorId}
              </strong>
              <StatusStamp text="AUTHORIZED" tone="nominal" rotateDeg={-5} />
            </div>
            <p style={{ margin: 0, fontSize: "var(--nerv-text-sm)" }}>
              Access unlocked to Terminal Dogma deployment keys, MAGI override console, and
              sector bulkhead actuators.
            </p>
          </div>
        </ClassifiedOverlay>
      </Card>
    </div>
  );
}

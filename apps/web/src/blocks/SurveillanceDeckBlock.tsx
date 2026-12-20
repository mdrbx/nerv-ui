"use client";

import {
  AlertFlash,
  Card,
  Countdown,
  MonitorOverlay,
  StatusPlate,
  SurveillanceWall,
} from "@mdrbx/nerv-ui";

export function SurveillanceDeckBlock() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--nerv-space-4)" }}>
      <AlertFlash word="PERIMETER INTERCEPT" jpPlate="監視網作動" rateHz={1} />

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.5fr) minmax(0, 1fr)", gap: "var(--nerv-space-4)" }}>
        <div style={{ position: "relative" }}>
          <SurveillanceWall
            columns={2}
            feeds={[
              { id: "CAM-01", label: "CENTRAL DOGMA", subLabel: "SECTOR 01", status: "active" },
              { id: "CAM-02", label: "PYLON BAY 03", subLabel: "THERMAL HIGH", status: "warning" },
              { id: "CAM-03", label: "GEOFRONT GATE", subLabel: "CARRIER LOST", status: "signal-lost" },
              { id: "CAM-04", label: "TERMINAL SHAFT", subLabel: "LOCKED", status: "active" },
            ]}
          />
          <MonitorOverlay label="INTERCEPT WALL" secondaryLabel="4 CHANNELS" opacity={0.35} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "var(--nerv-space-3)" }}>
          <Countdown initialSeconds={300} />
          <Card title="FEED CHANNEL HEALTH" variant="telemetry">
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--nerv-space-2)" }}>
              <StatusPlate label="CAM-01 LOCK" jpLabel="正常" tone="nominal" />
              <StatusPlate label="CAM-02 HEAT" jpLabel="高温" tone="warning" />
              <StatusPlate label="CAM-03 LOSS" jpLabel="喪失" tone="alert" blink />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

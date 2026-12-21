"use client";

import { useState } from "react";
import {
  Card,
  Gauge,
  LevelBars,
  SegmentedControl,
  StatTile,
  TargetingReticle,
} from "@mdrbx/nerv-ui";
import { TopoMap, type TopoTerrainPreset } from "@mdrbx/nerv-ui/3d";

export function TacticalTopoBlock() {
  const [preset, setPreset] = useState<TopoTerrainPreset>("geofront");

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.5fr) minmax(0, 1fr)", gap: "var(--nerv-space-4)" }}>
      <Card
        title="GEOFRONT 3D TOPOGRAPHIC RADAR // 立体地形図"
        subtitle="Drag to orbit · Scroll to zoom · Live 5-theme material sync"
        headerAction={
          <SegmentedControl
            ariaLabel="Terrain preset"
            value={preset}
            onValueChange={(v) => setPreset(v as TopoTerrainPreset)}
            options={[
              { value: "geofront", label: "GEOFRONT" },
              { value: "caldera", label: "CALDERA" },
              { value: "ridge", label: "RIDGE" },
            ]}
          />
        }
      >
        <TopoMap preset={preset} height={380} />
      </Card>

      <div style={{ display: "flex", flexDirection: "column", gap: "var(--nerv-space-3)" }}>
        <TargetingReticle height={195} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--nerv-space-3)" }}>
          <Gauge label="BEARING LOCK" value={88} unit="%" threshold={95} />
          <StatTile label="SLANT RANGE" jpLabel="距離" value="2.48" unit="KM" delta="-0.14" tone="accent" />
        </div>
        <LevelBars
          title="PERIMETER SENSOR ARRAY"
          threshold={55}
          channels={[
            { id: "n", label: "NORTH", value: 84 },
            { id: "e", label: "EAST", value: 62 },
            { id: "s", label: "SOUTH", value: 47 },
            { id: "w", label: "WEST", value: 91 },
          ]}
        />
      </div>
    </div>
  );
}

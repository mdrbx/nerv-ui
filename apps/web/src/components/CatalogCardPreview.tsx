"use client";

import { useEffect, useRef, useState } from "react";
import {
  Accordion,
  AlertFlash,
  AntiLBarrier,
  AreaChart,
  Badge,
  BarChart,
  Breadcrumb,
  Button,
  Card,
  Checkbox,
  ClassifiedOverlay,
  Collapsible,
  Connectors,
  Countdown,
  DataGrid,
  Divider,
  DummyOverride,
  EmergencyBanner,
  EmergencyHex,
  FileUpload,
  Gauge,
  GradientStatusBar,
  HelixMonitor,
  HexField,
  Input,
  LaunchSequence,
  LevelBars,
  LimiterRelease,
  LineChart,
  Meter,
  MonitorOverlay,
  OffsetStrips,
  Pagination,
  PatternSpectrum,
  PhasePlot,
  PhaseStatusStack,
  PieChart,
  PlugDepthGauge,
  Progress,
  RadioGroup,
  Scope,
  SealingGlyphs,
  SeeleMonolith,
  SegmentedControl,
  SevenSegment,
  Skeleton,
  Slider,
  StatTile,
  StatusPlate,
  StatusStamp,
  Stepper,
  SurveillanceWall,
  Switch,
  SyncProvider,
  SystemMap,
  Tabs,
  TargetingReticle,
  TerminalConsole,
  Textarea,
  TitleScreen,
  ToggleGroup,
  UnitDossier,
  Waveform,
  WireframeLoader,
  WunderHud,
} from "@mdrbx/nerv-ui";

function renderMiniature(slug: string) {
  switch (slug) {
    /* ── CANON TV 1995, EoE & REBUILD ── */
    case "pattern-spectrum":
      return <PatternSpectrum pattern="blue" designation="ENTITY-05" matchPct={99.8} height={150} cameraPlaque={false} />;
    case "plug-depth-gauge":
      return <PlugDepthGauge depth={-132} bpm={118} height={168} />;
    case "dummy-override":
      return <DummyOverride mode="dummy" defaultActive />;
    case "helix-monitor":
      return <HelixMonitor syncRatio={94.2} contamination={0.14} height={162} />;
    case "launch-sequence":
      return (
        <LaunchSequence
          interactive={false}
          activeStage={3}
          stages={[
            { id: "c1", code: "CAGE-07", label: "UMBILICAL BRIDGE", reservePct: 100 },
            { id: "c2", code: "BOLT-01", label: "1ST LOCK RELEASE", reservePct: 90 },
            { id: "c3", code: "LAUNCH", label: "CATAPULT ROUTE 01", reservePct: 84 },
          ]}
        />
      );
    case "sealing-glyphs":
      return <SealingGlyphs variant="pillar" sealed pillarCount={4} height={162} />;
    case "anti-l-barrier":
      return <AntiLBarrier progress={64} height={165} interactive={false} />;
    case "limiter-release":
      return <LimiterRelease protocol="beast" rodCount={4} releasedCount={3} />;
    case "wunder-hud":
      return <WunderHud height={165} interactive={false} />;

    /* ── REAL-TIME & CRISIS ── */
    case "hex-field":
      return <HexField mode="holding" height={175} interactive={false} />;
    case "waveform":
      return <Waveform phaseOffsetDeg={24} showHeader={false} height={175} interactive={false} />;
    case "sync-block":
      return (
        <SyncProvider scenario="drift" channelCount={4}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
            <PhasePlot height={155} />
            <Scope height={155} />
          </div>
        </SyncProvider>
      );
    case "phase-plot":
      return (
        <SyncProvider scenario="perturbation" channelCount={5}>
          <PhasePlot height={165} />
        </SyncProvider>
      );
    case "scope":
      return (
        <SyncProvider scenario="perturbation" channelCount={4}>
          <Scope height={165} />
        </SyncProvider>
      );
    case "offset-strips":
      return (
        <SyncProvider scenario="perturbation" channelCount={4}>
          <OffsetStrips />
        </SyncProvider>
      );
    case "connectors":
      return <Connectors count={8} rows={1} sequence="seating" scrolling={false} />;
    case "emergency-hex":
      return (
        <div style={{ display: "flex", justifyContent: "center", gap: 10, padding: "0.75rem" }}>
          <EmergencyHex label="EMERGENCY" jpLabel="緊急事態" tone="alert" size={112} />
          <EmergencyHex label="WARNING" jpLabel="警戒" tone="warning" size={112} />
        </div>
      );
    case "emergency-takeover":
      return (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 4,
            padding: "0.65rem",
            background: "var(--nerv-alert-soft)",
            border: "1px solid var(--nerv-alert)",
          }}
        >
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ display: "flex", justifyContent: "center" }}>
              <EmergencyHex label="EMERGENCY" jpLabel="緊急" tone="alert" size={88} />
            </div>
          ))}
        </div>
      );
    case "alert-flash":
      return <AlertFlash word="PATTERN BLUE" jpPlate="使徒襲来" rateHz={1.2} />;

    /* ── 3D, FLOW & EXCLUSIVES ── */
    case "topo-map":
      return (
        <svg viewBox="0 0 320 170" width="100%" height="170" aria-hidden="true" style={{ display: "block", background: "var(--nerv-bg)" }}>
          <defs>
            <pattern id="card-topo-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="var(--nerv-border-soft)" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="320" height="170" fill="url(#card-topo-grid)" />
          {[122, 98, 76, 54, 34, 18].map((r, i) => (
            <ellipse
              key={r}
              cx="160"
              cy="92"
              rx={r * 1.15}
              ry={r * 0.56}
              fill="none"
              stroke={i >= 4 ? "var(--nerv-alert)" : i >= 2 ? "var(--nerv-accent)" : "var(--nerv-nominal)"}
              strokeWidth={i >= 4 ? "1.6" : "1.1"}
            />
          ))}
          <line x1="192" y1="78" x2="192" y2="26" stroke="var(--nerv-alert)" strokeWidth="1.5" />
          <polygon points="192,18 198,26 192,34 186,26" fill="none" stroke="var(--nerv-alert)" strokeWidth="1.5" />
          <text x="12" y="18" fill="var(--nerv-accent)" fontSize="9" fontFamily="var(--nerv-font-mono)">3D CONTOUR // GEOFRONT</text>
          <text x="12" y="158" fill="var(--nerv-ink-muted)" fontSize="8" fontFamily="var(--nerv-font-mono)">THREE.JS ORBIT + ISOLINES</text>
        </svg>
      );
    case "system-map":
      return <SystemMap mode="triad" interactive={false} />;
    case "logic-flow":
      return (
        <svg viewBox="0 0 320 170" width="100%" height="170" aria-hidden="true" style={{ display: "block", background: "var(--nerv-bg)" }}>
          <path d="M84 42 L134 42 L134 85 L184 85" fill="none" stroke="var(--nerv-alert)" strokeWidth="1.8" strokeDasharray="4 3" />
          <path d="M84 128 L134 128 L134 85" fill="none" stroke="var(--nerv-accent)" strokeWidth="1.4" />
          <path d="M236 85 L276 85" fill="none" stroke="var(--nerv-alert)" strokeWidth="1.8" />
          <rect x="16" y="24" width="68" height="36" fill="var(--nerv-alert-soft)" stroke="var(--nerv-alert)" strokeWidth="1.4" />
          <text x="50" y="45" textAnchor="middle" fill="var(--nerv-alert-text)" fontSize="8" fontFamily="var(--nerv-font-mono)">REG-01</text>
          <rect x="16" y="110" width="68" height="36" fill="var(--nerv-surface)" stroke="var(--nerv-accent)" strokeWidth="1.2" />
          <text x="50" y="131" textAnchor="middle" fill="var(--nerv-accent)" fontSize="8" fontFamily="var(--nerv-font-mono)">GATE-02</text>
          <rect x="168" y="65" width="76" height="40" fill="var(--nerv-alert-soft)" stroke="var(--nerv-alert)" strokeWidth="1.6" />
          <text x="206" y="88" textAnchor="middle" fill="var(--nerv-alert-text)" fontSize="8.5" fontWeight="700" fontFamily="var(--nerv-font-mono)">MAGI CORE</text>
          <text x="12" y="160" fill="var(--nerv-ink-muted)" fontSize="8" fontFamily="var(--nerv-font-mono)">@XYFLOW/REACT INTRUSION GRAPH</text>
        </svg>
      );
    case "surveillance-wall":
      return (
        <SurveillanceWall
          columns={2}
          showTimecode={false}
          feeds={[
            { id: "CAM-01", label: "DOGMA", status: "active", visualMode: "radar" },
            { id: "CAM-02", label: "PYLON", status: "warning", visualMode: "thermal" },
          ]}
        />
      );
    case "monitor-overlay":
      return (
        <div style={{ position: "relative", height: 165, background: "var(--nerv-bg)", display: "grid", placeItems: "center" }}>
          <span className="nerv-type-mono" style={{ fontSize: "0.7rem", color: "var(--nerv-ink-muted)" }}>OPTICAL VIEWPORT</span>
          <MonitorOverlay density="dense" showCrosshairs label="CAM-04" secondaryLabel="LOCKED" />
        </div>
      );
    case "targeting-reticle":
      return <TargetingReticle mode="shoot" height={170} interactive={false} />;
    case "terminal-console":
      return (
        <TerminalConsole
          interactive={false}
          maxHeight={135}
          lines={[
            { id: "1", timestamp: "00:01.04", text: "MAGI KERNEL v2.0 ONLINE", tone: "nominal" },
            { id: "2", timestamp: "00:01.29", text: "PATTERN BLUE CONFIRMED", tone: "alert" },
            { id: "3", timestamp: "00:01.55", text: "A.T. FIELD LOCKED :: 98%", tone: "accent" },
          ]}
        />
      );
    case "title-screen":
      return (
        <TitleScreen
          template="finale"
          aspect="16/9"
          palette="canonical"
          blocks={[
            { role: "masthead", text: ["NEON", "GENESIS"] },
            { role: "hero", text: "EVANGELION" },
            { role: "label", text: "EPISODE : 19" },
            { role: "quote", text: "A Man's Battle." },
          ]}
        />
      );
    case "seele-monolith":
      return (
        <div style={{ display: "flex", justifyContent: "center", gap: 8, padding: "0.5rem" }}>
          <SeeleMonolith number={1} speaking style={{ width: "5.4rem", minHeight: "9.5rem" }} />
          <SeeleMonolith number={2} style={{ width: "5.4rem", minHeight: "9.5rem" }} />
          <SeeleMonolith number={3} speaking style={{ width: "5.4rem", minHeight: "9.5rem" }} />
        </div>
      );
    case "status-stamp":
      return <StatusStamp text="REFUSED" subtitle="ACCESS DENIED" tone="alert" repeat repeatRows={2} repeatCols={2} />;
    case "unit-dossier":
      return (
        <UnitDossier
          code="EVA-01"
          name="OPERATOR 01"
          role="FIRST CHILD"
          status="SYNCED"
          syncRatio={84}
          fields={[{ label: "DEPTH", value: "-18.4M", tone: "nominal" }]}
        />
      );
    case "wireframe-loader":
      return (
        <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", padding: "0.9rem" }}>
          <WireframeLoader shape="octahedron" size={76} label="OCTA" tone="accent" />
          <WireframeLoader shape="cube" size={76} label="CUBE" tone="nominal" />
          <WireframeLoader shape="prism" size={76} label="PRISM" tone="info" />
        </div>
      );

    /* ── TELEMETRY & CHARTS ── */
    case "bar-chart":
      return (
        <BarChart
          title="CORE OUTPUT"
          height={145}
          threshold={82}
          data={[
            { label: "01", value: 48 },
            { label: "02", value: 64 },
            { label: "03", value: 78 },
            { label: "04", value: 91, tone: "alert" },
            { label: "05", value: 58 },
          ]}
        />
      );
    case "line-chart":
      return (
        <LineChart
          title="HARMONIC DRIFT"
          height={145}
          min={-50}
          max={50}
          threshold={30}
          labels={["T1", "T2", "T3", "T4", "T5", "T6"]}
          series={[
            { id: "a", label: "A", tone: "nominal", values: [4, 14, -8, 22, 36, 18] },
            { id: "b", label: "B", tone: "info", values: [-6, 10, 18, -12, 8, -24] },
          ]}
        />
      );
    case "area-chart":
      return (
        <AreaChart
          title="THROUGHPUT"
          height={145}
          labels={["00", "04", "08", "12", "16", "20"]}
          series={[
            { id: "p", label: "PRIMARY", tone: "accent", values: [28, 42, 55, 68, 61, 74] },
            { id: "r", label: "RESERVE", tone: "info", values: [18, 24, 30, 38, 44, 52] },
          ]}
        />
      );
    case "gauge":
      return (
        <div style={{ display: "flex", justifyContent: "center", gap: 10, padding: "0.35rem" }}>
          <Gauge label="REACTOR" value={84} threshold={80} size={130} />
          <Gauge label="FIELD" value={76} threshold={35} alertWhen="below" variant="arc" tone="nominal" size={130} />
        </div>
      );
    case "pie-chart":
      return (
        <PieChart
          size={130}
          variant="donut"
          unit="%"
          slices={[
            { id: "a", label: "DOGMA", value: 46, tone: "accent" },
            { id: "b", label: "PYLON", value: 32, tone: "nominal" },
            { id: "c", label: "MAGI", value: 22, tone: "info" },
          ]}
        />
      );
    case "seven-segment":
      return (
        <div style={{ display: "grid", placeItems: "center", padding: "1.4rem 0.5rem" }}>
          <SevenSegment value="04:59:88" height={44} tone="accent" />
        </div>
      );
    case "countdown":
      return <Countdown initialSeconds={299} showControls={false} digitHeight={38} />;
    case "data-grid":
      return (
        <DataGrid
          rows={[
            { id: "M-01", sector: "DOGMA", load: 88, state: "NOMINAL" },
            { id: "M-02", sector: "PYLON-7", load: 96, state: "ALERT" },
            { id: "M-03", sector: "GATE-3", load: 42, state: "NOMINAL" },
          ]}
          getRowStatus={(r) => (r.state === "ALERT" ? "alert" : "nominal")}
          columns={[
            { key: "id", header: "ID" },
            { key: "sector", header: "SECTOR" },
            { key: "load", header: "LOAD", align: "right", render: (v) => `${v}%` },
          ]}
        />
      );
    case "stat-tile":
      return (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, padding: "0.65rem" }}>
          <StatTile label="SYNC RATIO" jpLabel="同調率" value="94.2" unit="%" delta="+3.1%" tone="nominal" sparkline={[62, 70, 78, 86, 94]} />
          <StatTile label="DEPTH" jpLabel="深度" value="-42.8" unit="M" delta="ALERT" tone="alert" />
        </div>
      );
    case "status-plate":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: "0.75rem" }}>
          <StatusPlate label="MAGI LINK // NOMINAL" jpLabel="正常" tone="nominal" />
          <StatusPlate label="SECTOR 07 // BREACH" jpLabel="侵食" tone="alert" />
        </div>
      );
    case "progress":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "1rem 0.85rem" }}>
          <Progress label="A.T. FIELD CHARGE" value={84} tone="nominal" />
          <Progress label="POSITRON CAPACITOR" value={96} tone="alert" />
        </div>
      );
    case "meter":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "1rem 0.85rem" }}>
          <Meter label="LCL OXYGEN" value={88} low={30} high={90} optimum={80} />
          <Meter label="CORE HEAT" value={74} low={25} high={70} optimum={40} segmented />
        </div>
      );
    case "level-bars":
      return (
        <div style={{ padding: "0.65rem" }}>
          <LevelBars
            threshold={80}
            height={115}
            channels={[
              { id: "1", label: "A1", value: 64 },
              { id: "2", label: "A2", value: 88, tone: "alert" },
              { id: "3", label: "A3", value: 72 },
              { id: "4", label: "A4", value: 52, tone: "nominal" },
              { id: "5", label: "A5", value: 94, tone: "alert" },
            ]}
          />
        </div>
      );
    case "phase-status-stack":
      return (
        <div style={{ padding: "0.6rem" }}>
          <PhaseStatusStack
            phases={[
              { id: "1", label: "UNIT-00", value: 72, status: "nominal", readout: "OK" },
              { id: "2", label: "UNIT-01", value: 96, status: "alert", readout: "400%" },
              { id: "3", label: "UNIT-02", value: 64, status: "warning", readout: "DRIFT" },
            ]}
          />
        </div>
      );
    case "gradient-status-bar":
      return (
        <div style={{ padding: "1.4rem 0.75rem" }}>
          <GradientStatusBar
            label="CONTAMINATION INDEX"
            value={78}
            zones={[
              { id: "safe", label: "SAFE", weight: 45, tone: "nominal" },
              { id: "warn", label: "CAUTION", weight: 30, tone: "warning" },
              { id: "crit", label: "DANGER", weight: 25, tone: "alert" },
            ]}
          />
        </div>
      );

    /* ── OVERLAYS & PORTALS (Visual Mockups of Open Overlay State) ── */
    case "dialog":
    case "alert-dialog":
      return (
        <div style={{ padding: "0.8rem", display: "grid", placeItems: "center" }}>
          <div
            style={{
              width: "100%",
              maxWidth: 270,
              border: `1.5px solid ${slug === "alert-dialog" ? "var(--nerv-alert)" : "var(--nerv-accent)"}`,
              background: "var(--nerv-surface)",
              boxShadow: "var(--nerv-glow)",
            }}
          >
            <div className="nerv-hazard-tape" style={{ height: 5 }} />
            <div style={{ padding: "0.65rem 0.75rem", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
              <span className="nerv-type-label" style={{ fontSize: "0.7rem", color: slug === "alert-dialog" ? "var(--nerv-alert-text)" : "var(--nerv-accent)" }}>
                {slug === "alert-dialog" ? "▲ CONFIRM EJECTION" : "SYS-09 // MAGI OVERRIDE"}
              </span>
              <span className="nerv-type-mono" style={{ fontSize: "0.62rem", color: "var(--nerv-ink-muted)" }}>
                Modal focus trap + scoped portal
              </span>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 6 }}>
                <Badge variant="outline" tone="neutral" showGlyph={false}>CANCEL</Badge>
                <Badge variant="solid" tone={slug === "alert-dialog" ? "alert" : "accent"} showGlyph={false}>CONFIRM</Badge>
              </div>
            </div>
          </div>
        </div>
      );
    case "drawer":
      return (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", height: 165, background: "var(--nerv-bg)" }}>
          <div style={{ background: "var(--nerv-overlay)", display: "grid", placeItems: "center", fontSize: "0.6rem", color: "var(--nerv-ink-subtle)", fontFamily: "var(--nerv-font-mono)" }}>
            BACKDROP
          </div>
          <div style={{ borderLeft: "2px solid var(--nerv-accent)", background: "var(--nerv-surface)", padding: "0.7rem", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
            <span className="nerv-type-label" style={{ fontSize: "0.68rem", color: "var(--nerv-accent)" }}>SECTOR BAY →</span>
            <Skeleton height={10} width="85%" />
            <Skeleton height={10} width="65%" />
            <Badge tone="nominal" variant="subtle">DOCKED RIGHT</Badge>
          </div>
        </div>
      );
    case "popover":
    case "tooltip":
    case "dropdown-menu":
      return (
        <div style={{ padding: "0.9rem", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <Button size="sm" variant="outline">{slug.toUpperCase()} TRIGGER</Button>
          <div style={{ width: 205, border: "1px solid var(--nerv-accent)", background: "var(--nerv-surface-2)", padding: "0.45rem 0.6rem", display: "flex", flexDirection: "column", gap: 4 }}>
            <span className="nerv-type-mono" style={{ fontSize: "0.62rem", color: "var(--nerv-accent)" }}>
              {slug === "tooltip" ? "▲ CLEARANCE LEVEL 04" : "01 // DEPLOY RELAY"}
            </span>
            {slug !== "tooltip" && (
              <span className="nerv-type-mono" style={{ fontSize: "0.6rem", color: "var(--nerv-ink-muted)" }}>
                02 // ENGAGE PROTOCOL
              </span>
            )}
          </div>
        </div>
      );
    case "toast":
      return (
        <div style={{ padding: "0.95rem 0.75rem", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ border: "1px solid var(--nerv-nominal)", borderLeft: "3px solid var(--nerv-nominal)", background: "var(--nerv-surface)", padding: "0.45rem 0.6rem" }}>
            <div className="nerv-type-label" style={{ fontSize: "0.65rem", color: "var(--nerv-nominal)" }}>● SYNC LOCKED</div>
            <div className="nerv-type-mono" style={{ fontSize: "0.58rem", color: "var(--nerv-ink-muted)" }}>All 6 channels stabilized.</div>
          </div>
          <div style={{ border: "1px solid var(--nerv-alert)", borderLeft: "3px solid var(--nerv-alert)", background: "var(--nerv-alert-soft)", padding: "0.45rem 0.6rem" }}>
            <div className="nerv-type-label" style={{ fontSize: "0.65rem", color: "var(--nerv-alert-text)" }}>▲ PATTERN BLUE</div>
            <div className="nerv-type-mono" style={{ fontSize: "0.58rem", color: "var(--nerv-ink)" }}>Perimeter alert dispatched.</div>
          </div>
        </div>
      );
    case "command-palette":
      return (
        <div style={{ padding: "0.75rem" }}>
          <div style={{ border: "1.5px solid var(--nerv-accent)", background: "var(--nerv-surface)" }}>
            <div style={{ padding: "0.4rem 0.6rem", borderBottom: "1px solid var(--nerv-border-soft)", fontFamily: "var(--nerv-font-mono)", fontSize: "0.65rem", color: "var(--nerv-accent)" }}>
              ⌘K &gt; switch theme wille_
            </div>
            <div style={{ padding: "0.35rem 0.6rem", background: "var(--nerv-accent-soft)", fontFamily: "var(--nerv-font-mono)", fontSize: "0.6rem", color: "var(--nerv-ink-strong)" }}>
              ▶ THEME :: WILLE TACTICAL
            </div>
            <div style={{ padding: "0.35rem 0.6rem", fontFamily: "var(--nerv-font-mono)", fontSize: "0.6rem", color: "var(--nerv-ink-muted)" }}>
              TRIGGER EMERGENCY TAKEOVER
            </div>
          </div>
        </div>
      );
    case "classified-overlay":
      return (
        <div style={{ padding: "0.45rem" }}>
          <ClassifiedOverlay locked classification="TOP SECRET // LVL 4">
            <div className="nerv-type-mono" style={{ fontSize: "0.65rem", padding: "0.8rem" }}>
              CLASSIFIED MAGI SUBSYSTEM DATA
            </div>
          </ClassifiedOverlay>
        </div>
      );

    /* ── DISPLAY & NAVIGATION ── */
    case "card":
      return (
        <div style={{ padding: "0.7rem" }}>
          <Card title="MAGI DIAGNOSTICS" subtitle="SECTOR 01" bracketed tone="accent">
            <span className="nerv-type-mono" style={{ fontSize: "0.68rem", color: "var(--nerv-ink-muted)" }}>
              5 variants · corner brackets
            </span>
          </Card>
        </div>
      );
    case "badge":
      return (
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, padding: "1.6rem 0.75rem" }}>
          <Badge tone="nominal" variant="subtle">NOMINAL</Badge>
          <Badge tone="accent" variant="solid">ACTIVE</Badge>
          <Badge tone="warning" variant="outline">DRIFT</Badge>
          <Badge tone="alert" variant="solid">CRITICAL</Badge>
          <Badge tone="info" variant="subtle">PATTERN BLUE</Badge>
        </div>
      );
    case "accordion":
      return (
        <div style={{ padding: "0.55rem" }}>
          <Accordion
            defaultValue={["a1"]}
            items={[
              { value: "a1", title: "01 // MAGI QUORUM", content: "Balthasar, Melchior & Casper active." },
              { value: "a2", title: "02 // LCL SEAL", content: "Entry plug nominal." },
            ]}
          />
        </div>
      );
    case "collapsible":
      return (
        <div style={{ padding: "0.75rem" }}>
          <Collapsible defaultOpen title="CLASSIFIED LOG // EXPAND">
            <span className="nerv-type-mono" style={{ fontSize: "0.65rem", color: "var(--nerv-ink-muted)" }}>
              Direct A10 neural uplink confirmed.
            </span>
          </Collapsible>
        </div>
      );
    case "tabs":
      return (
        <div style={{ padding: "0.7rem" }}>
          <Tabs
            defaultValue="t1"
            items={[
              { value: "t1", label: "TELEMETRY", content: <span className="nerv-type-mono" style={{ fontSize: "0.65rem" }}>6 channels locked at ±0.4°</span> },
              { value: "t2", label: "MAGI", content: <span /> },
              { value: "t3", label: "LOGS", content: <span /> },
            ]}
          />
        </div>
      );
    case "breadcrumb":
      return (
        <div style={{ display: "grid", placeItems: "center", padding: "2rem 0.75rem" }}>
          <Breadcrumb
            items={[
              { label: "GEOFRONT" },
              { label: "CENTRAL DOGMA" },
              { label: "TERMINAL 01" },
            ]}
          />
        </div>
      );
    case "pagination":
      return (
        <div style={{ display: "grid", placeItems: "center", padding: "1.8rem 0.5rem" }}>
          <Pagination page={3} totalPages={8} onPageChange={() => {}} />
        </div>
      );
    case "stepper":
      return (
        <div style={{ padding: "1.1rem 0.6rem" }}>
          <Stepper
            steps={[
              { id: "1", label: "LOCK", status: "completed" },
              { id: "2", label: "SYNC", status: "active" },
              { id: "3", label: "LAUNCH", status: "pending" },
            ]}
          />
        </div>
      );
    case "divider":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: "1.6rem 0.9rem" }}>
          <Divider label="SECTOR 04 // TELEMETRY" />
          <Divider dashed />
        </div>
      );
    case "skeleton":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "1.3rem 0.9rem" }}>
          <Skeleton height={18} width="55%" />
          <Skeleton height={12} width="95%" />
          <Skeleton height={12} width="78%" />
        </div>
      );
    case "emergency-banner":
      return (
        <div style={{ padding: "0.55rem" }}>
          <EmergencyBanner tone="alert" code="CODE 601" title="PERIMETER BREACH" subtitle="Sector 07 sensors tripped." />
        </div>
      );

    /* ── INPUTS & FORMS ── */
    case "button":
      return (
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6, padding: "1.35rem 0.75rem" }}>
          <Button size="sm" variant="primary">EXECUTE</Button>
          <Button size="sm" variant="nominal">SYNC OK</Button>
          <Button size="sm" variant="danger">ABORT</Button>
          <Button size="sm" variant="outline">INSPECT</Button>
        </div>
      );
    case "input":
      return (
        <div style={{ padding: "1.1rem 0.8rem" }}>
          <Input label="OPERATOR CALLSIGN" defaultValue="KESTREL-04" hint="Uppercase tactical ID" readOnly />
        </div>
      );
    case "textarea":
      return (
        <div style={{ padding: "0.65rem 0.8rem" }}>
          <Textarea label="INCIDENT LOG" rows={2} defaultValue="A.T. Field neutralization holding at 84%." readOnly />
        </div>
      );
    case "checkbox":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "1.2rem 1rem" }}>
          <Checkbox label="LOCK UMBILICAL CLAMPS" defaultChecked />
          <Checkbox label="ARM DUMMY PLUG FAILSAFE" />
        </div>
      );
    case "switch":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "1.2rem 1rem" }}>
          <Switch label="A.T. FIELD GENERATOR" defaultChecked />
          <Switch label="AUDIO TELEMETRY SFX" />
        </div>
      );
    case "radio-group":
      return (
        <div style={{ padding: "0.9rem 1rem" }}>
          <RadioGroup
            label="POWER BUS"
            defaultValue="internal"
            options={[
              { value: "internal", label: "INTERNAL BATTERY" },
              { value: "external", label: "UMBILICAL CABLE" },
            ]}
          />
        </div>
      );
    case "slider":
      return (
        <div style={{ padding: "1.4rem 0.9rem" }}>
          <Slider label="HARMONIC GAIN" value={76} min={0} max={100} unit="%" />
        </div>
      );
    case "segmented-control":
      return (
        <div style={{ display: "grid", placeItems: "center", padding: "1.9rem 0.6rem" }}>
          <SegmentedControl
            ariaLabel="Mode preview"
            value="b"
            options={[
              { value: "a", label: "STANDBY" },
              { value: "b", label: "PATTERN BLUE" },
              { value: "c", label: "BERSERK" },
            ]}
          />
        </div>
      );
    case "toggle-group":
      return (
        <div style={{ display: "grid", placeItems: "center", padding: "1.9rem 0.6rem" }}>
          <ToggleGroup
            ariaLabel="Circuits preview"
            defaultValue={["a", "c"]}
            options={[
              { value: "a", label: "CH-01" },
              { value: "b", label: "CH-02" },
              { value: "c", label: "CH-03" },
            ]}
          />
        </div>
      );
    case "select":
    case "combobox":
      return (
        <div style={{ padding: "1rem 0.85rem", display: "flex", flexDirection: "column", gap: 6 }}>
          <span className="nerv-field-label">{slug === "combobox" ? "SEARCHABLE TARGET" : "ACTIVE SECTOR"}</span>
          <div style={{ border: "1px solid var(--nerv-accent)", background: "var(--nerv-surface)", padding: "0.42rem 0.6rem", display: "flex", justifyContent: "space-between", fontFamily: "var(--nerv-font-mono)", fontSize: "0.68rem", color: "var(--nerv-ink-strong)" }}>
            <span>{slug === "combobox" ? "MELCHIOR-1 · BALTHASAR-2" : "CENTRAL DOGMA // 01"}</span>
            <span style={{ color: "var(--nerv-accent)" }}>▼</span>
          </div>
        </div>
      );
    case "file-upload":
      return (
        <div style={{ padding: "0.65rem" }}>
          <FileUpload hint="DROP TELEMETRY PAYLOAD" maxSizeBytes={5 * 1024 * 1024} />
        </div>
      );

    /* ── FOUNDATION & GPU ── */
    case "nerv-shell":
      return (
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6, padding: "1.55rem 0.75rem" }}>
          <Badge tone="accent" variant="solid" showGlyph={false}>ORIGINAL</Badge>
          <Badge tone="warning" variant="outline" showGlyph={false}>MODERN</Badge>
          <Badge tone="neutral" variant="outline" showGlyph={false}>MONO</Badge>
          <Badge tone="info" variant="solid" showGlyph={false}>WILLE</Badge>
          <Badge tone="nominal" variant="outline" showGlyph={false}>BLUEPRINT</Badge>
        </div>
      );
    case "nerv-post-layer":
      return (
        <div style={{ padding: "1.1rem 0.85rem", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "var(--nerv-font-mono)", fontSize: "0.62rem", color: "var(--nerv-accent)" }}>
            <span>WEBGPU → WEBGL2 → 2D</span>
            <span>BLOOM + CRT</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
            <div style={{ border: "1px solid var(--nerv-accent)", background: "var(--nerv-accent-soft)", padding: "0.55rem 0.35rem", textAlign: "center", fontFamily: "var(--nerv-font-mono)", fontSize: "0.6rem", color: "var(--nerv-accent)", boxShadow: "var(--nerv-glow)" }}>
              BLOOM
            </div>
            <div style={{ border: "1px solid var(--nerv-nominal)", background: "var(--nerv-nominal-soft)", padding: "0.55rem 0.35rem", textAlign: "center", fontFamily: "var(--nerv-font-mono)", fontSize: "0.6rem", color: "var(--nerv-nominal)" }}>
              GRAIN
            </div>
            <div style={{ border: "1px solid var(--nerv-info)", background: "var(--nerv-info-soft)", padding: "0.55rem 0.35rem", textAlign: "center", fontFamily: "var(--nerv-font-mono)", fontSize: "0.6rem", color: "var(--nerv-info)" }}>
              FRINGE
            </div>
          </div>
        </div>
      );

    default:
      return (
        <div style={{ display: "grid", placeItems: "center", height: 140 }}>
          <Badge tone="accent">{slug.toUpperCase()}</Badge>
        </div>
      );
  }
}

export function CatalogCardPreview({ slug }: { slug: string }) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "260px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={hostRef} className="site-catalog-preview" aria-hidden="true">
      {visible ? (
        <div className="site-catalog-preview-inner">{renderMiniature(slug)}</div>
      ) : (
        <div className="site-catalog-preview-placeholder">
          <span>INITIALIZING PREVIEW // {slug.toUpperCase()}</span>
        </div>
      )}
    </div>
  );
}

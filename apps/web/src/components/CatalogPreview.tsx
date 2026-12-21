"use client";

import { useState } from "react";
import {
  Accordion,
  AlertDialog,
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
  Combobox,
  CommandPalette,
  Connectors,
  Countdown,
  DataGrid,
  Dialog,
  Divider,
  Drawer,
  DropdownMenu,
  DummyOverride,
  EmergencyBanner,
  EmergencyHex,
  EmergencyTakeover,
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
  Popover,
  Progress,
  RadioGroup,
  Scope,
  SealingGlyphs,
  SeeleMonolith,
  SegmentedControl,
  Select,
  SevenSegment,
  Skeleton,
  Slider,
  StatTile,
  StatusPlate,
  StatusStamp,
  Stepper,
  SurveillanceWall,
  Switch,
  SyncBlock,
  SyncProvider,
  SystemMap,
  Tabs,
  TargetingReticle,
  TerminalConsole,
  Textarea,
  TitleScreen,
  ToggleGroup,
  Tooltip,
  UnitDossier,
  Waveform,
  WireframeLoader,
  WunderHud,
  useNervShell,
  useNervToast,
  type BloodTypePattern,
  type ConnectorLayout,
  type ConnectorSequence,
  type DummyOverrideMode,
  type EmergencyTakeoverPattern,
  type HexFieldMode,
  type ReticleMode,
  type SealingGlyphVariant,
} from "@mdrbx/nerv-ui";
import { TopoMap, type TopoTerrainPreset } from "@mdrbx/nerv-ui/3d";
import { LogicFlow } from "@mdrbx/nerv-ui/flow";
import { useSitePost } from "./SiteChrome";

export function CatalogPreview({ slug }: { slug: string }) {
  const { fx, setFx } = useNervShell();
  const { gpuBackend } = useSitePost();
  const toast = useNervToast();

  const [sliderVal, setSliderVal] = useState(74);
  const [page, setPage] = useState(3);
  const [locked, setLocked] = useState(true);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [hexMode, setHexMode] = useState<HexFieldMode>("holding");
  const [connSeq, setConnSeq] = useState<ConnectorSequence>("seating");
  const [connLayout, setConnLayout] = useState<ConnectorLayout>("schematic");
  const [takeoverPattern, setTakeoverPattern] = useState<EmergencyTakeoverPattern>("scatter");
  const [takeoverRun, setTakeoverRun] = useState(0);
  const [topoPreset, setTopoPreset] = useState<TopoTerrainPreset>("geofront");
  const [sysMode, setSysMode] = useState<"triad" | "fleet">("triad");
  const [wavePhase, setWavePhase] = useState(18);
  const [bannerOpen, setBannerOpen] = useState(true);
  const [reticleMode, setReticleMode] = useState<ReticleMode>("shoot");
  const [stampWall, setStampWall] = useState(true);
  const [bloodPattern, setBloodPattern] = useState<BloodTypePattern>("blue");
  const [plugDepth, setPlugDepth] = useState(-126);
  const [dummyMode, setDummyMode] = useState<DummyOverrideMode>("dummy");
  const [sealVariant, setSealVariant] = useState<SealingGlyphVariant>("pillar");

  switch (slug) {
    case "nerv-shell":
      return (
        <div className="site-stack">
          <Card title="SCOPED SHELL BOUNDARY" subtitle="Switch themes in the top navigation bar to verify instant live reskinning" bracketed>
            <div className="site-row">
              <Badge tone="accent">ORIGINAL</Badge>
              <Badge tone="nominal">MODERN</Badge>
              <Badge tone="neutral">MONO</Badge>
              <Badge tone="info">WILLE</Badge>
              <Badge tone="warning">BLUEPRINT</Badge>
            </div>
          </Card>
          <div className="site-host-proof">
            <strong>Outside .nerv-shell verification:</strong>
            <span>Host application chrome remains isolated from NERV-UI CSS.</span>
          </div>
        </div>
      );

    case "nerv-post-layer":
      return (
        <div className="site-stack">
          <div className="site-row-between">
            <div className="site-row">
              <Badge tone={fx === "gpu" ? "nominal" : "neutral"} variant="solid">
                FX: {fx.toUpperCase()} · BACKEND: {gpuBackend.toUpperCase()}
              </Badge>
            </div>
            <Button size="sm" variant={fx === "gpu" ? "ghost" : "primary"} onClick={() => setFx(fx === "gpu" ? "css" : "gpu")}>
              {fx === "gpu" ? "DISABLE GPU POST" : "ENGAGE GPU POST"}
            </Button>
          </div>
          <div className="site-grid-2">
            <div
              data-bloom="box text"
              style={{
                padding: "var(--nerv-space-4)",
                border: "2px solid var(--nerv-accent)",
                color: "var(--nerv-accent)",
                fontFamily: "var(--nerv-font-mono)",
              }}
            >
              [data-bloom=&quot;box text&quot;] // SELECTIVE PHOSPHOR EMITTER
            </div>
            <div
              data-bloom-skip=""
              style={{
                padding: "var(--nerv-space-4)",
                border: "1px solid var(--nerv-border)",
                color: "var(--nerv-ink)",
                fontFamily: "var(--nerv-font-mono)",
              }}
            >
              [data-bloom-skip] // PUNCHED OUT FOR SHARP LEGIBILITY
            </div>
          </div>
        </div>
      );

    case "button":
      return (
        <div className="site-stack">
          <div className="site-row">
            <Button variant="primary">PRIMARY</Button>
            <Button variant="solid">SOLID</Button>
            <Button variant="outline">OUTLINE</Button>
            <Button variant="ghost">GHOST</Button>
            <Button variant="danger">DANGER</Button>
            <Button variant="nominal">NOMINAL</Button>
          </div>
          <div className="site-row">
            <Button size="sm">SMALL</Button>
            <Button size="md">MEDIUM</Button>
            <Button size="lg">LARGE</Button>
            <Button variant="primary" loading>SYNCING</Button>
            <Button variant="outline" disabled>LOCKED</Button>
          </div>
        </div>
      );

    case "input":
      return (
        <div className="site-grid-2">
          <Input label="OPERATOR CALLSIGN" defaultValue="KESTREL-04" hint="Standard tactical identifier" />
          <Input label="OVERRIDE KEY" defaultValue="ERR-00" error="Clearance level 04 required" />
        </div>
      );

    case "textarea":
      return (
        <Textarea
          label="INCIDENT LOG ENTRY"
          defaultValue="LCL pressure stabilized at 1.02 bar. Phase alignment verified across channels 01–06."
          rows={3}
          maxLength={240}
          showCount
        />
      );

    case "checkbox":
      return (
        <div className="site-stack-sm">
          <Checkbox label="ENGAGE RESTRAINT PYLONS" defaultChecked />
          <Checkbox label="ENABLE AUTO-REALIGNMENT" />
          <Checkbox label="PARTIAL CONTAINMENT" indeterminate />
        </div>
      );

    case "switch":
      return (
        <div className="site-stack-sm">
          <Switch label="EXTERNAL UMBILICAL FEED" defaultChecked />
          <Switch label="AUDIBLE ALARM RELAY" />
        </div>
      );

    case "radio-group":
      return (
        <RadioGroup
          label="POWER BUS ROUTING"
          defaultValue="ext"
          options={[
            { value: "ext", label: "EXTERNAL UMBILICAL", description: "Unlimited grid draw" },
            { value: "int", label: "INTERNAL BATTERY", description: "5m00s autonomous reserve" },
            { value: "aux", label: "AUXILIARY GENERATOR", disabled: true },
          ]}
        />
      );

    case "slider":
      return (
        <Slider
          label="A10 NEURAL GAIN"
          value={sliderVal}
          onValueChange={setSliderVal}
          min={0}
          max={100}
          unit="%"
        />
      );

    case "segmented-control":
      return (
        <SegmentedControl
          ariaLabel="Tactical posture"
          defaultValue="hold"
          options={[
            { value: "hold", label: "HOLD" },
            { value: "neut", label: "NEUTRALIZE" },
            { value: "breach", label: "BREACH" },
          ]}
        />
      );

    case "toggle-group":
      return (
        <ToggleGroup
          ariaLabel="Active circuits"
          defaultValue={["a10", "lcl"]}
          options={[
            { value: "a10", label: "A10 LINK" },
            { value: "lcl", label: "LCL PUMP" },
            { value: "arm", label: "ARMOR PLATES" },
            { value: "magi", label: "MAGI LOCK" },
          ]}
        />
      );

    case "select":
      return (
        <Select
          label="ACTIVE COMBAT UNIT"
          defaultValue="kestrel-04"
          options={[
            { value: "kestrel-04", label: "UNIT KESTREL-04 // ACTIVE" },
            { value: "vanguard-01", label: "UNIT VANGUARD-01 // STANDBY" },
            { value: "sentinel-02", label: "UNIT SENTINEL-02 // REFIT" },
          ]}
        />
      );

    case "combobox":
      return (
        <Combobox
          label="MONITORED SECTORS"
          multiple
          defaultValue={["sec-01", "sec-07"]}
          options={[
            { value: "sec-01", label: "SECTOR 01 · CENTRAL DOGMA" },
            { value: "sec-03", label: "SECTOR 03 · PYLON BAY" },
            { value: "sec-07", label: "SECTOR 07 · THERMAL DUCT" },
            { value: "sec-12", label: "SECTOR 12 · GEOFRONT GATE" },
          ]}
        />
      );

    case "file-upload":
      return <FileUpload label="UPLOAD TELEMETRY PACKET" accept=".json,.csv,.log" multiple />;

    case "card":
      return (
        <div className="site-grid-2">
          <Card title="TELEMETRY CHASSIS" subtitle="VARIANT: TELEMETRY" variant="telemetry" bracketed tone="nominal">
            Active sensor array reporting within nominal tolerances.
          </Card>
          <Card title="MONOLITH DOSSIER" subtitle="VARIANT: MONOLITH" variant="monolith" tone="alert">
            Perimeter breach detected on northern thermal shaft.
          </Card>
        </div>
      );

    case "badge":
      return (
        <div className="site-row">
          <Badge tone="accent" variant="solid">ACCENT</Badge>
          <Badge tone="nominal" variant="subtle">NOMINAL</Badge>
          <Badge tone="warning" variant="outline">WARNING</Badge>
          <Badge tone="alert" variant="solid">CRITICAL</Badge>
          <Badge tone="info" variant="subtle">INFO</Badge>
          <Badge tone="harmonic" variant="outline">HARMONIC</Badge>
          <Badge tone="neutral" variant="subtle">NEUTRAL</Badge>
        </div>
      );

    case "accordion":
      return (
        <Accordion
          defaultValue={["s1"]}
          items={[
            { value: "s1", code: "SYS-01", title: "MAGI CONSENSUS PROTOCOL", content: "Requires 2-of-3 quorum across Melchior, Balthasar, and Casper." },
            { value: "s2", code: "SYS-02", title: "LCL ELECTRO-PRESSURIZATION", content: "Maintains 1.02 bar oxygenated telemetry medium." },
            { value: "s3", code: "SYS-03", title: "UMBILICAL CABLE DETACHMENT", content: "Automatic handoff to 5-minute internal battery reserve." },
          ]}
        />
      );

    case "collapsible":
      return (
        <Collapsible title="RAW HEX PACKET TRACE" code="TRACE-09" defaultOpen>
          <code className="nerv-type-mono">0x4E455256 // PHASE Δφ = +4.2° // LOCK OK</code>
        </Collapsible>
      );

    case "tabs":
      return (
        <Tabs
          defaultValue="t1"
          items={[
            { value: "t1", label: "TELEMETRY", badge: <Badge variant="subtle" showGlyph={false}>6</Badge>, content: "All 6 neural channels aligned within ±8°." },
            { value: "t2", label: "POWER", content: "External umbilical drawing 74 MW nominal." },
            { value: "t3", label: "LOGS", content: "Zero anomaly frames recorded in last 300 seconds." },
          ]}
        />
      );

    case "breadcrumb":
      return (
        <Breadcrumb
          items={[
            { label: "NERV HQ", href: "#hq" },
            { label: "CENTRAL DOGMA", href: "#dogma" },
            { label: "CAGE 04" },
          ]}
        />
      );

    case "pagination":
      return <Pagination page={page} totalPages={12} onPageChange={setPage} />;

    case "stepper":
      return (
        <Stepper
          steps={[
            { id: "1", label: "LCL FLOOD", description: "1.02 BAR", status: "completed" },
            { id: "2", label: "A10 SYNAPSE", description: "74.2% SYNC", status: "active" },
            { id: "3", label: "PYLON RELEASE", description: "STANDBY", status: "pending" },
            { id: "4", label: "CATAPULT LAUNCH", description: "LOCKED", status: "pending" },
          ]}
        />
      );

    case "divider":
      return (
        <div className="site-stack">
          <Divider label="SECTION 01 // TELEMETRY" />
          <Divider dashed label="SECONDARY CHANNEL" />
          <div className="nerv-hazard-tape nerv-hazard-animated" aria-hidden="true" />
        </div>
      );

    case "skeleton":
      return (
        <div className="site-stack-sm">
          <Skeleton height={24} width="55%" />
          <Skeleton height={14} width="100%" />
          <Skeleton height={14} width="88%" />
          <Skeleton height={14} width="72%" />
        </div>
      );

    case "emergency-banner":
      return bannerOpen ? (
        <EmergencyBanner
          tone="alert"
          code="CODE 601"
          title="PATTERN BLUE CONFIRMED"
          subtitle="Deploy blast armor plates across Sectors 01 through 07 immediately."
          onDismiss={() => setBannerOpen(false)}
        />
      ) : (
        <Button size="sm" onClick={() => setBannerOpen(true)}>RESTORE BANNER</Button>
      );

    case "dialog":
      return (
        <Dialog
          trigger={<Button variant="primary">OPEN COMMAND DIALOG</Button>}
          title="MAGI PARAMETER OVERRIDE"
          code="MAGI.02"
          description="Modify synaptic trim parameters across active entry plug."
          hazardStripes
          footer={<Button size="sm" variant="primary">APPLY TRIM</Button>}
        >
          Confirm new A10 link bias of +12.4 mV before initiating combat launch.
        </Dialog>
      );

    case "alert-dialog":
      return (
        <AlertDialog
          trigger={<Button variant="danger">INITIATE EMERGENCY EJECTION</Button>}
          title="CONFIRM ENTRY PLUG EJECTION"
          description="Detaching the plug will sever umbilical power immediately."
          hazardStripes
          onConfirm={() => toast.add({ title: "EJECTION CONFIRMED", tone: "alert" })}
        />
      );

    case "drawer":
      return (
        <Drawer
          side="right"
          trigger={<Button variant="outline">OPEN SECTOR DRAWER</Button>}
          title="SECTOR 07 DIAGNOSTICS"
          description="Thermal & structural telemetry bay"
        >
          <LevelBars
            channels={[
              { id: "t1", label: "CORE", value: 82 },
              { id: "t2", label: "SHLD", value: 64 },
              { id: "t3", label: "DUCT", value: 49 },
            ]}
          />
        </Drawer>
      );

    case "popover":
      return (
        <Popover
          trigger={<Button variant="ghost">INSPECT MELCHIOR-01</Button>}
          title="MELCHIOR-01 // SCIENTIST"
          description="Quorum vote: ACCEPTED"
        >
          <span className="nerv-type-mono">Latency 3.1 ms · Load 64% · Zero parity errors.</span>
        </Popover>
      );

    case "tooltip":
      return (
        <div className="site-row">
          <Tooltip content="Press P anywhere to cycle optical FX">
            <Button variant="outline">HOVER OR FOCUS ME</Button>
          </Tooltip>
        </div>
      );

    case "dropdown-menu":
      return (
        <DropdownMenu
          trigger={<Button variant="primary">DISPATCH ACTIONS ▾</Button>}
          items={[
            { id: "1", label: "Recalibrate A10 Phase", shortcut: "R", onSelect: () => toast.add({ title: "A10 RECALIBRATED", tone: "nominal" }) },
            { id: "2", label: "Export Telemetry CSV", shortcut: "E" },
            { id: "3", label: "Purge LCL Chamber", tone: "alert", separatorBefore: true },
          ]}
        />
      );

    case "toast":
      return (
        <div className="site-row">
          <Button variant="primary" onClick={() => toast.add({ title: "SYNC LOCKED", description: "Phase error < 2.0°", tone: "nominal" })}>
            NOMINAL TOAST
          </Button>
          <Button variant="danger" onClick={() => toast.add({ title: "PATTERN BLUE", description: "Perimeter sensor tripped.", tone: "alert" })}>
            ALERT TOAST
          </Button>
        </div>
      );

    case "command-palette":
      return (
        <div>
          <Button variant="primary" onClick={() => setPaletteOpen(true)}>OPEN PALETTE (⌘K)</Button>
          <CommandPalette
            open={paletteOpen}
            onOpenChange={setPaletteOpen}
            items={[
              { id: "c1", group: "OPERATIONS", label: "Realign A10 Phase Channels", shortcut: "R", onSelect: () => toast.add({ title: "REALIGNED", tone: "nominal" }) },
              { id: "c2", group: "OPERATIONS", label: "Raise Sector 07 Blast Plates", onSelect: () => toast.add({ title: "PLATES RAISED", tone: "warning" }) },
            ]}
          />
        </div>
      );

    case "classified-overlay":
      return (
        <ClassifiedOverlay locked={locked} classification="TOP SECRET // LEVEL 04" onUnlock={() => setLocked(false)}>
          <div className="site-stack-sm">
            <strong className="nerv-type-title" style={{ color: "var(--nerv-accent)" }}>DECRYPTED DOSSIER // PROJECT E-04</strong>
            <p style={{ margin: 0 }}>Neural bridge stability peaked at 94.2% under dual-phase harmonic load.</p>
            <div>
              <Button size="sm" variant="ghost" onClick={() => setLocked(true)}>RE-LOCK DOSSIER</Button>
            </div>
          </div>
        </ClassifiedOverlay>
      );

    case "stat-tile":
      return (
        <div className="site-grid-2">
          <StatTile label="SYNCHRO RATIO" jpLabel="同調率" value="73.4" unit="%" delta="+2.1%" tone="accent" sparkline={[60, 64, 68, 71, 73.4]} />
          <StatTile label="A.T. FIELD" jpLabel="絶対領域" value="84" unit="KU" delta="STABLE" tone="nominal" sparkline={[70, 74, 79, 82, 84]} />
        </div>
      );

    case "status-plate":
      return (
        <div className="site-row">
          <StatusPlate label="IN PHASE" jpLabel="同期" tone="nominal" />
          <StatusPlate label="DRIFT WARN" jpLabel="偏差" tone="warning" />
          <StatusPlate label="PATTERN BLUE" jpLabel="警戒" tone="alert" blink />
        </div>
      );

    case "progress":
      return (
        <div className="site-stack-sm">
          <Progress label="LCL PRESSURIZATION" value={76} tone="nominal" segmented />
          <Progress label="MAGI HANDSHAKE (INDETERMINATE)" value={null} tone="accent" />
        </div>
      );

    case "meter":
      return (
        <div className="site-stack-sm">
          <Meter label="CORE TEMPERATURE" value={84} low={40} high={75} optimum={35} unit="°C" />
          <Meter label="LCL OXYGENATION" value={92} low={40} high={75} optimum={95} unit="%" />
        </div>
      );

    case "level-bars":
      return (
        <LevelBars
          title="LIFE & SHIELD INTEGRITY"
          threshold={58}
          channels={[
            { id: "c1", label: "CRAN", value: 92 },
            { id: "c2", label: "PYL-L", value: 46 },
            { id: "c3", label: "CORE", value: 55 },
            { id: "c4", label: "THOR", value: 81 },
            { id: "c5", label: "PELV", value: 89 },
          ]}
        />
      );

    case "phase-status-stack":
      return (
        <PhaseStatusStack
          title="A10 NEURAL CHANNEL LOCK"
          phases={[
            { id: "1", label: "CH-01 ALPHA", status: "nominal", value: 94, readout: "LOCKED" },
            { id: "2", label: "CH-02 BETA", status: "warning", value: 62, readout: "DRIFT +14°" },
            { id: "3", label: "CH-03 GAMMA", status: "alert", value: 31, readout: "BREACH" },
          ]}
        />
      );

    case "gradient-status-bar":
      return <GradientStatusBar label="CONTAMINATION SPECTRUM" value={68} unit="%" />;

    case "bar-chart":
      return (
        <BarChart
          title="CORE OUTPUT"
          jpLabel="出力観測"
          subtitle="Shift 3 · core draw by hour"
          metaTags={[
            { label: "SOURCE", value: "INTERNAL", tone: "accent" },
            { label: "HEAT", value: "CRITICAL", tone: "alert" },
            { label: "SECTOR", value: "09", tone: "info" },
          ]}
          threshold={84}
          unit=" MW"
          data={[
            { label: "01H", value: 48 },
            { label: "06H", value: 67 },
            { label: "12H", value: 91 },
            { label: "18H", value: 74 },
            { label: "24H", value: 86 },
          ]}
        />
      );

    case "line-chart":
      return (
        <LineChart
          title="SIGNED PHASE TRACE"
          labels={["T0", "T1", "T2", "T3", "T4", "T5"]}
          min={-30}
          max={30}
          threshold={20}
          unit="°"
          series={[
            { id: "s1", label: "LINK-01", values: [-10, 4, 24, 12, -8, 25], tone: "accent" },
            { id: "s2", label: "LINK-02", values: [6, 9, -4, -12, -6, 3], tone: "info" },
          ]}
        />
      );

    case "area-chart":
      return (
        <AreaChart
          title="POWER DRAW"
          stacked
          unit=" MW"
          labels={["D1", "D2", "D3", "D4", "D5", "D6", "D7"]}
          series={[
            { id: "ext", label: "EXTERNAL", values: [42, 48, 55, 62, 58, 70, 78], tone: "accent" },
            { id: "int", label: "INTERNAL", values: [14, 16, 19, 21, 18, 24, 20], tone: "info" },
          ]}
        />
      );

    case "gauge":
      return (
        <div className="site-grid-2">
          <Gauge label="SYNC LOAD (NEEDLE)" value={76} threshold={85} variant="needle" />
          <Gauge label="LCL FLOW (ARC)" value={62} threshold={80} variant="arc" tone="nominal" />
        </div>
      );

    case "pie-chart":
      return (
        <PieChart
          title="POWER ALLOCATION"
          variant="donut"
          unit="%"
          slices={[
            { id: "u", label: "UMBILICAL", value: 64, tone: "accent" },
            { id: "i", label: "BATTERY", value: 21, tone: "info" },
            { id: "a", label: "AUXILIARY", value: 15, tone: "nominal" },
          ]}
        />
      );

    case "seven-segment":
      return <SevenSegment value="04:59.82" height={54} tone="accent" />;

    case "countdown":
      return <Countdown initialSeconds={300} />;

    case "data-grid":
      return (
        <DataGrid
          title="SECTOR TELEMETRY"
          searchable
          selectable
          rows={[
            { id: "K4-01", sector: "CRANIAL LINK", temp: 57.4, status: "NOMINAL" },
            { id: "K4-03", sector: "PORT PYLON", temp: 111.3, status: "CRITICAL" },
            { id: "K4-05", sector: "BIO-CORE", temp: 126.7, status: "ALERT" },
          ]}
          getRowStatus={(r) => (r.status === "CRITICAL" ? "critical" : r.status === "ALERT" ? "alert" : "nominal")}
          columns={[
            { key: "id", header: "ID", sortable: true },
            { key: "sector", header: "SUBSYSTEM", sortable: true },
            { key: "temp", header: "TEMP", align: "right", sortable: true, type: "number" },
            { key: "status", header: "STATUS", sortable: true },
          ]}
        />
      );

    case "sync-block":
      return <SyncBlock scenario="drift" channelCount={6} />;

    case "phase-plot":
      return (
        <SyncProvider scenario="drift" channelCount={6}>
          <PhasePlot />
        </SyncProvider>
      );

    case "scope":
      return (
        <SyncProvider scenario="drift" channelCount={6}>
          <Scope height={190} />
        </SyncProvider>
      );

    case "offset-strips":
      return (
        <SyncProvider scenario="drift" channelCount={6}>
          <OffsetStrips />
        </SyncProvider>
      );

    case "waveform":
      return (
        <div className="site-stack-sm">
          <Waveform phaseOffsetDeg={wavePhase} height={310} />
          <Slider label="PHASE OFFSET Δφ" min={-90} max={90} unit="°" value={wavePhase} onValueChange={setWavePhase} />
        </div>
      );

    case "hex-field":
      return (
        <div className="site-stack-sm">
          <SegmentedControl
            ariaLabel="Hex field mode"
            value={hexMode}
            onValueChange={(v) => setHexMode(v as HexFieldMode)}
            options={[
              { value: "holding", label: "HOLDING" },
              { value: "neutralizing", label: "NEUTRALIZING" },
              { value: "breaching", label: "BREACH" },
              { value: "spreading", label: "BERSERK SPREAD" },
            ]}
          />
          <HexField mode={hexMode} strength={hexMode === "breaching" ? 31 : hexMode === "spreading" ? 100 : 84} height={320} />
        </div>
      );

    case "connectors":
      return (
        <div className="site-stack-sm">
          <div className="site-row-between">
            <SegmentedControl
              ariaLabel="Connector sequence"
              value={connSeq}
              onValueChange={(v) => setConnSeq(v as ConnectorSequence)}
              options={[
                { value: "seating", label: "SEATING" },
                { value: "locked", label: "LOCKED" },
                { value: "severing", label: "SEVERING" },
                { value: "idle", label: "IDLE" },
              ]}
            />
            <SegmentedControl
              ariaLabel="Connector layout"
              value={connLayout}
              onValueChange={(v) => setConnLayout(v as ConnectorLayout)}
              options={[
                { value: "schematic", label: "A10 SCHEMATIC (95)" },
                { value: "strip", label: "COMPACT STRIP" },
              ]}
            />
          </div>
          <Connectors layout={connLayout} count={14} sequence={connSeq} />
        </div>
      );

    case "emergency-hex":
      return (
        <div className="site-row">
          <EmergencyHex label="EMERGENCY" jpLabel="緊急事態" tone="alert" lit size={132} />
          <EmergencyHex label="CAUTION" jpLabel="警戒" tone="warning" lit size={132} />
          <EmergencyHex label="NOMINAL" jpLabel="正常" tone="nominal" lit size={132} />
        </div>
      );

    case "emergency-takeover":
      return (
        <div className="site-stack-sm">
          <div className="site-row-between">
            <SegmentedControl
              ariaLabel="Takeover ignition pattern"
              value={takeoverPattern}
              onValueChange={(v) => {
                setTakeoverPattern(v as EmergencyTakeoverPattern);
                setTakeoverRun((r) => r + 1);
              }}
              options={[
                { value: "scatter", label: "SCATTER (ANIME)" },
                { value: "radial", label: "RADIAL" },
                { value: "diagonal", label: "DIAGONAL" },
              ]}
            />
            <Button size="sm" variant="danger" onClick={() => setTakeoverRun((r) => r + 1)}>
              RE-IGNITE
            </Button>
          </div>
          <EmergencyTakeover
            key={`${takeoverPattern}-${takeoverRun}`}
            open
            contained
            pattern={takeoverPattern}
            sound={false}
            rows={4}
            cols={6}
            subtitle="CONTAINED PREVIEW // CLICK TRIGGER IN TOP PALETTE FOR FULLSCREEN"
          />
        </div>
      );

    case "alert-flash":
      return (
        <div className="site-stack">
          <AlertFlash variant="emergency" word="EMERGENCY" rateHz={1} />
          <AlertFlash variant="danger" word="CONTAMINATION" rateHz={1} />
          <AlertFlash variant="alert" word="PATTERN BLUE" rateHz={1} />
        </div>
      );

    case "topo-map":
      return (
        <div className="site-stack-sm">
          <SegmentedControl
            ariaLabel="Terrain preset"
            value={topoPreset}
            onValueChange={(v) => setTopoPreset(v as TopoTerrainPreset)}
            options={[
              { value: "geofront", label: "GEOFRONT" },
              { value: "caldera", label: "CALDERA" },
              { value: "ridge", label: "RIDGE" },
            ]}
          />
          <TopoMap preset={topoPreset} height={340} />
        </div>
      );

    case "system-map":
      return (
        <div className="site-stack-sm">
          <SegmentedControl
            ariaLabel="System map mode"
            value={sysMode}
            onValueChange={(v) => setSysMode(v as "triad" | "fleet")}
            options={[
              { value: "triad", label: "MAGI TRIAD" },
              { value: "fleet", label: "AGENT FLEET" },
            ]}
          />
          <SystemMap mode={sysMode} />
        </div>
      );

    case "logic-flow":
      return <LogicFlow height={320} />;

    case "surveillance-wall":
      return (
        <SurveillanceWall
          columns={2}
          feeds={[
            { id: "CAM-01", label: "CENTRAL DOGMA", subLabel: "SECTOR 01", status: "active" },
            { id: "CAM-02", label: "PYLON BAY", subLabel: "THERMAL HIGH", status: "warning" },
            { id: "CAM-03", label: "GEOFRONT GATE", subLabel: "CARRIER LOST", status: "signal-lost" },
            { id: "CAM-04", label: "TERMINAL SHAFT", subLabel: "LOCKED", status: "active" },
          ]}
        />
      );

    case "monitor-overlay":
      return (
        <div style={{ position: "relative", height: 210, border: "1px solid var(--nerv-border)", display: "grid", placeItems: "center" }}>
          <span className="nerv-type-mono" style={{ color: "var(--nerv-ink-muted)" }}>OPTICAL VIEWPORT CONTENT</span>
          <MonitorOverlay label="CAM-04 // THERMAL" secondaryLabel="LOCKED" />
        </div>
      );

    case "targeting-reticle":
      return (
        <div className="site-stack-sm">
          <SegmentedControl
            ariaLabel="Reticle mode"
            value={reticleMode}
            onValueChange={(v) => setReticleMode(v as ReticleMode)}
            options={[
              { value: "tracking", label: "TRACKING" },
              { value: "shoot", label: "SHOOT MODE (YASHIMA)" },
            ]}
          />
          <TargetingReticle
            mode={reticleMode}
            height={250}
            readouts={[
              { label: "CAPACITOR", value: "180 GW" },
              { label: "MAG DRIFT", value: "0.02°" },
            ]}
          />
        </div>
      );

    case "terminal-console":
      return <TerminalConsole maxHeight={200} />;

    case "title-screen":
      return (
        <div className="site-grid-2">
          <TitleScreen
            template="finale"
            aspect="4/3"
            palette="canonical"
            blocks={[
              { role: "masthead", text: ["NEON", "GENESIS"] },
              { role: "hero", text: "EVANGELION" },
              { role: "label", text: "FINALE:" },
              { role: "quote", text: "Take care of yourself." },
            ]}
          />
          <TitleScreen
            template="episode"
            aspect="16/9"
            palette="canonical"
            appearance="glow"
            blocks={[
              { role: "label", text: "EPISODE : 01" },
              { role: "lead", text: "ANGEL" },
              { role: "hero", text: "ATTACK" },
              { role: "footer", text: "TOKYO-3 // SECTOR 07" },
            ]}
          />
        </div>
      );

    case "seele-monolith":
      return (
        <div className="nerv-monolith-row">
          <SeeleMonolith number={1} speaking />
          <SeeleMonolith number={2} />
          <SeeleMonolith number={3} speaking />
        </div>
      );

    case "status-stamp":
      return (
        <div className="site-stack-sm">
          <SegmentedControl
            ariaLabel="Stamp mode"
            value={stampWall ? "wall" : "single"}
            onValueChange={(v) => setStampWall(v === "wall")}
            options={[
              { value: "wall", label: "REFUSED WALL" },
              { value: "single", label: "SINGLE STAMPS" },
            ]}
          />
          {stampWall ? (
            <StatusStamp text="REFUSED" subtitle="MAGI ACCESS DENIED" tone="alert" repeat repeatRows={3} repeatCols={3} blink />
          ) : (
            <div className="site-row" style={{ gap: "var(--nerv-space-6)", padding: "var(--nerv-space-4)" }}>
              <StatusStamp text="APPROVED" subtitle="MAGI 3/3" tone="nominal" rotateDeg={-6} />
              <StatusStamp text="REFUSED" subtitle="CODE 601" tone="alert" rotateDeg={5} />
              <StatusStamp text="TOP SECRET" subtitle="LEVEL 04" tone="accent" rotateDeg={-3} />
            </div>
          )}
        </div>
      );

    case "unit-dossier":
      return (
        <UnitDossier
          code="UNIT KESTREL-04"
          name="COMMAND OPERATOR"
          role="NEURAL LINK SPECIALIST // SECTOR 07"
          status="SYNCHRONIZED"
          syncRatio={78}
          fields={[
            { label: "CLEARANCE", value: "LEVEL 04" },
            { label: "LCL DEPTH", value: "-17.6 M" },
            { label: "LATENCY", value: "8.4 MS" },
          ]}
        />
      );

    case "wireframe-loader":
      return (
        <div className="site-row" style={{ justifyContent: "space-around" }}>
          <WireframeLoader shape="octahedron" size={92} label="OCTAHEDRON" tone="accent" />
          <WireframeLoader shape="cube" size={92} label="CUBE" tone="nominal" />
          <WireframeLoader shape="prism" size={92} label="PRISM" tone="info" />
        </div>
      );

    case "pattern-spectrum":
      return (
        <PatternSpectrum
          pattern={bloodPattern}
          onPatternChange={setBloodPattern}
          designation={bloodPattern === "blue" ? "ENTITY-05 // RAMIEL" : bloodPattern === "red" ? "CORE CONTAMINATION" : "SECTOR 07 SCAN"}
          matchPct={bloodPattern === "blue" ? 99.84 : bloodPattern === "green" ? 96.4 : 88.2}
          height={240}
        />
      );

    case "plug-depth-gauge":
      return (
        <div className="site-stack-sm">
          <PlugDepthGauge depth={plugDepth} bpm={plugDepth <= -175 ? 0 : Math.round(74 + Math.abs(plugDepth) * 0.45)} height={260} />
          <Slider label="ENTRY PLUG DEPTH" min={-180} max={20} unit="M" value={plugDepth} onValueChange={setPlugDepth} />
        </div>
      );

    case "dummy-override":
      return (
        <div className="site-stack-sm">
          <SegmentedControl
            ariaLabel="Dummy override mode"
            value={dummyMode}
            onValueChange={(v) => setDummyMode(v as DummyOverrideMode)}
            options={[
              { value: "dummy", label: "DUMMY SYSTEM (EP.18)" },
              { value: "firewall-666", label: "CODE 666 FIREWALL (EoE)" },
            ]}
          />
          <DummyOverride mode={dummyMode} defaultActive />
        </div>
      );

    case "helix-monitor":
      return <HelixMonitor syncRatio={94.2} contamination={0.14} height={240} />;

    case "launch-sequence":
      return <LaunchSequence />;

    case "sealing-glyphs":
      return (
        <div className="site-stack-sm">
          <SegmentedControl
            ariaLabel="Sealing glyph variant"
            value={sealVariant}
            onValueChange={(v) => setSealVariant(v as SealingGlyphVariant)}
            options={[
              { value: "pillar", label: "HEX PILLARS" },
              { value: "ring", label: "DSS CHOKER RING" },
              { value: "strip", label: "WARDING STRIP" },
            ]}
          />
          <SealingGlyphs variant={sealVariant} sealed />
        </div>
      );

    case "anti-l-barrier":
      return <AntiLBarrier height={290} />;

    case "limiter-release":
      return <LimiterRelease protocol="beast" defaultReleasedCount={2} />;

    case "wunder-hud":
      return <WunderHud height={300} />;

    default:
      return <Badge tone="warning">PREVIEW READY</Badge>;
  }
}

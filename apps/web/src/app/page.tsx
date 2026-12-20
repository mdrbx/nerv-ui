"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertFlash,
  AntiLBarrier,
  AreaChart,
  Badge,
  BarChart,
  Button,
  Card,
  Connectors,
  Countdown,
  DataGrid,
  Divider,
  DummyOverride,
  EmergencyBanner,
  Gauge,
  HelixMonitor,
  HexField,
  LaunchSequence,
  LevelBars,
  LimiterRelease,
  LineChart,
  NERV_THEMES,
  NERV_THEME_META,
  PatternSpectrum,
  PieChart,
  PlugDepthGauge,
  SealingGlyphs,
  SeeleMonolith,
  SegmentedControl,
  Slider,
  StatTile,
  StatusPlate,
  StatusStamp,
  SurveillanceWall,
  SyncBlock,
  SystemMap,
  TargetingReticle,
  TerminalConsole,
  TitleScreen,
  UnitDossier,
  Waveform,
  WireframeLoader,
  WunderHud,
  useNervBeat,
  useNervShell,
  useNervToast,
  type BloodTypePattern,
  type ConnectorSequence,
  type DataGridRowStatus,
  type HexFieldMode,
  type SyncScenario,
  type TriadNode,
} from "@mdrbx/nerv-ui";
import { TopoMap, type TopoTerrainPreset } from "@mdrbx/nerv-ui/3d";
import { LogicFlow } from "@mdrbx/nerv-ui/flow";
import { POST_THEME_PROFILES } from "@mdrbx/nerv-ui/post";
import { CodeTabs } from "../components/CodeTabs";
import { useSitePost } from "../components/SiteChrome";

type ControlScenario = "nominal" | "pattern-blue" | "critical" | "berserk";

interface ScenarioPreset {
  label: string;
  jpLabel: string;
  tone: "nominal" | "warning" | "alert" | "accent";
  syncScenario: SyncScenario;
  hexMode: HexFieldMode;
  hexStrength: number;
  connectorSeq: ConnectorSequence;
  wavePhase: number;
  syncRate: string;
  syncDelta: string;
  atStrength: string;
  plugDepth: string;
  statusPlate: string;
  statusJp: string;
  topoPreset: TopoTerrainPreset;
  triad: TriadNode[];
  showAlertBanner: boolean;
  showAlertFlash: boolean;
}

const SCENARIOS: Record<ControlScenario, ScenarioPreset> = {
  nominal: {
    label: "NOMINAL",
    jpLabel: "正常稼働",
    tone: "nominal",
    syncScenario: "locked",
    hexMode: "holding",
    hexStrength: 86,
    connectorSeq: "locked",
    wavePhase: 8,
    syncRate: "78.4",
    syncDelta: "+1.9%",
    atStrength: "86",
    plugDepth: "-14.2",
    statusPlate: "IN PHASE",
    statusJp: "同期正常",
    topoPreset: "geofront",
    triad: [
      { id: "balthasar", name: "BALTHASAR-2", role: "MOTHER", state: "accepted" },
      { id: "melchior", name: "MELCHIOR-1", role: "SCIENTIST", state: "accepted" },
      { id: "casper", name: "CASPER-3", role: "WOMAN", state: "accepted" },
    ],
    showAlertBanner: false,
    showAlertFlash: false,
  },
  "pattern-blue": {
    label: "PATTERN BLUE",
    jpLabel: "警戒警報",
    tone: "warning",
    syncScenario: "drift",
    hexMode: "neutralizing",
    hexStrength: 61,
    connectorSeq: "seating",
    wavePhase: 29,
    syncRate: "64.8",
    syncDelta: "-4.6%",
    atStrength: "61",
    plugDepth: "-18.9",
    statusPlate: "PATTERN BLUE",
    statusJp: "青色波長",
    topoPreset: "caldera",
    triad: [
      { id: "balthasar", name: "BALTHASAR-2", role: "MOTHER", state: "computing" },
      { id: "melchior", name: "MELCHIOR-1", role: "SCIENTIST", state: "accepted" },
      { id: "casper", name: "CASPER-3", role: "WOMAN", state: "rejected" },
    ],
    showAlertBanner: true,
    showAlertFlash: false,
  },
  critical: {
    label: "CRITICAL",
    jpLabel: "緊急事態",
    tone: "alert",
    syncScenario: "perturbation",
    hexMode: "breaching",
    hexStrength: 28,
    connectorSeq: "severing",
    wavePhase: 62,
    syncRate: "39.1",
    syncDelta: "-19.4%",
    atStrength: "28",
    plugDepth: "-26.4",
    statusPlate: "BREACH ALERT",
    statusJp: "侵食警告",
    topoPreset: "ridge",
    triad: [
      { id: "balthasar", name: "BALTHASAR-2", role: "MOTHER", state: "rejected" },
      { id: "melchior", name: "MELCHIOR-1", role: "SCIENTIST", state: "breached" },
      { id: "casper", name: "CASPER-3", role: "WOMAN", state: "computing" },
    ],
    showAlertBanner: true,
    showAlertFlash: true,
  },
  berserk: {
    label: "BERSERK",
    jpLabel: "暴走状態",
    tone: "accent",
    syncScenario: "berserk",
    hexMode: "spreading",
    hexStrength: 99,
    connectorSeq: "severing",
    wavePhase: 84,
    syncRate: "400.0",
    syncDelta: "OVERFLOW",
    atStrength: "99",
    plugDepth: "-42.0",
    statusPlate: "SYNC OVERFLOW",
    statusJp: "制御不能",
    topoPreset: "caldera",
    triad: [
      { id: "balthasar", name: "BALTHASAR-2", role: "MOTHER", state: "breached" },
      { id: "melchior", name: "MELCHIOR-1", role: "SCIENTIST", state: "breached" },
      { id: "casper", name: "CASPER-3", role: "WOMAN", state: "rejected" },
    ],
    showAlertBanner: true,
    showAlertFlash: true,
  },
};

const SECTOR_ROWS = [
  { id: "K4-01", sector: "CRANIAL / A10 LINK", temp: 57.4, integrity: 92, status: "NOMINAL" },
  { id: "K4-03", sector: "PORT RESTRAINT PYLON", temp: 111.3, integrity: 49, status: "CRITICAL" },
  { id: "K4-05", sector: "STERNAL BIO-CORE", temp: 126.7, integrity: 55, status: "ALERT" },
  { id: "K4-06", sector: "THORACIC LCL DUCT", temp: 67.7, integrity: 78, status: "NOMINAL" },
  { id: "K4-08", sector: "PELVIC GIMBAL SERVO", temp: 41.8, integrity: 94, status: "NOMINAL" },
  { id: "K4-11", sector: "UMBILICAL SOCKET 02", temp: 79.2, integrity: 68, status: "ALERT" },
  { id: "K4-14", sector: "OPTICAL RELAY ARRAY", temp: 51.0, integrity: 88, status: "NOMINAL" },
];

const POWER_LABELS = ["01", "03", "05", "07", "09", "11", "13", "15", "17", "19", "21", "23", "25", "27", "30"];
const POWER_EXTERNAL = [42, 46, 51, 49, 55, 62, 58, 66, 71, 64, 68, 74, 70, 79, 82];
const POWER_INTERNAL = [14, 16, 15, 22, 19, 18, 25, 21, 19, 28, 24, 20, 26, 22, 18];

export default function ControlRoomOverviewPage() {
  const { theme, meta, fx, setTheme, setFx, playSfx } = useNervShell();
  const {
    gpuBackend,
    bloomStats,
    overrides,
    setOverrides,
    resetOverrides,
    triggerEmergency,
  } = useSitePost();
  const toast = useNervToast();
  const { beatIndex, beatHigh } = useNervBeat(true);

  const [scenario, setScenario] = useState<ControlScenario>("pattern-blue");
  const [sysMapMode, setSysMapMode] = useState<"triad" | "fleet">("triad");
  const [topoOverride, setTopoOverride] = useState<TopoTerrainPreset | null>(null);
  const [hexModeOverride, setHexModeOverride] = useState<HexFieldMode | null>(null);
  const [wavePhaseOverride, setWavePhaseOverride] = useState<number | null>(null);
  const [canonEra, setCanonEra] = useState<"tv" | "rebuild">("tv");
  const [bloodPattern, setBloodPattern] = useState<BloodTypePattern>("blue");
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const active = SCENARIOS[scenario];
  const activeTopo = topoOverride ?? active.topoPreset;
  const activeHexMode = hexModeOverride ?? active.hexMode;
  const activeWavePhase = wavePhaseOverride ?? active.wavePhase;
  const activeProfile = POST_THEME_PROFILES[theme];
  const effBloom = overrides.bloom ?? activeProfile.bloomIntensity;
  const effGrain = overrides.grain ?? activeProfile.grainIntensity;
  const effVignette = overrides.vignette ?? activeProfile.vignetteIntensity;
  const effCrt = overrides.crt ?? activeProfile.crtStrength;

  const handleScenarioChange = (next: string) => {
    const s = next as ControlScenario;
    setScenario(s);
    setTopoOverride(null);
    setHexModeOverride(null);
    setWavePhaseOverride(null);
    setBannerDismissed(false);
    playSfx(s === "critical" || s === "berserk" ? "alert" : "confirm");
    toast.add({
      title: `SCENARIO: ${SCENARIOS[s].label}`,
      description: `All cockpit telemetry, MAGI triad, sync physics, and A.T. Field updated.`,
      tone: SCENARIOS[s].tone,
    });
  };

  return (
    <div className="site-stack">
      {/* HERO & LIVE SCENARIO COMMAND STRIP */}
      <section className="site-page-header nerv-bracketed">
        <div className="site-row-between">
          <div className="site-stack-sm">
            <span className="site-page-kicker">
              {meta.jpLabel} // @MDRBX/NERV-UI v2.0 · 80+ COMPONENTS · 5 THEMES · ZERO TAILWIND
            </span>
            <h1 className="site-page-title">ONE SYSTEM. FIVE WORLDS.</h1>
            <p className="site-page-desc">
              A complete multi-theme FUI &amp; command-room design system built on accessible Base UI primitives,
              strictly scoped CSS tokens, a unified 500 ms clock, procedural Web Audio SFX, Three.js 3D terrain,
              React Flow topology, and zero-plugin WebGPU/WebGL2 post-processing.
            </p>
          </div>

          <div className="site-stack-sm" style={{ alignItems: "flex-end" }}>
            <div className="site-row">
              <Link href="/components/" className="nerv-btn nerv-pressable" data-variant="primary" data-size="md" style={{ textDecoration: "none" }}>
                EXPLORE CATALOG (80)
              </Link>
              <Link href="/blocks/" className="nerv-btn nerv-pressable" data-variant="outline" data-size="md" style={{ textDecoration: "none" }}>
                7 COPYABLE BLOCKS
              </Link>
              <Link href="/typeset/" className="nerv-btn nerv-pressable" data-variant="ghost" data-size="md" style={{ textDecoration: "none" }}>
                TYPESET STUDIO
              </Link>
              <Link href="/docs/migration-v2/" className="nerv-btn nerv-pressable" data-variant="ghost" data-size="md" style={{ textDecoration: "none" }}>
                MIGRATION v2
              </Link>
            </div>
            <div className="site-row">
              <Badge tone={beatHigh ? "accent" : "neutral"} variant={beatHigh ? "solid" : "outline"}>
                CLOCK BEAT #{String(beatIndex).padStart(4, "0")}
              </Badge>
              <Badge tone="nominal" variant="subtle">
                BASE UI 1.9 · 0 FRAMER MOTION
              </Badge>
              <Badge tone="info" variant="subtle">
                SHADCN REGISTRY READY
              </Badge>
            </div>
          </div>
        </div>

        <Divider />

        {/* Scenario Reactor Bar */}
        <div className="site-row-between">
          <div className="site-row">
            <span className="nerv-type-label" style={{ fontSize: "var(--nerv-text-xs)", color: "var(--nerv-accent)" }}>
              LIVE COCKPIT SCENARIO //
            </span>
            <SegmentedControl
              ariaLabel="Live cockpit scenario"
              value={scenario}
              onValueChange={handleScenarioChange}
              options={[
                { value: "nominal", label: "NOMINAL" },
                { value: "pattern-blue", label: "PATTERN BLUE" },
                { value: "critical", label: "CRITICAL" },
                { value: "berserk", label: "BERSERK" },
              ]}
            />
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                setScenario("critical");
                triggerEmergency();
              }}
            >
              TRIGGER EMERGENCY TAKEOVER
            </Button>
          </div>

          <div style={{ minWidth: "min(100%, 420px)", flex: "0 1 460px" }}>
            <CodeTabs
              title="INSTALL"
              tabs={[
                { id: "npm", label: "npm", code: "npm install @mdrbx/nerv-ui" },
                {
                  id: "shadcn",
                  label: "shadcn CLI",
                  code: "npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/nerv-all.json",
                },
                {
                  id: "skill",
                  label: "Agent Skill",
                  code: "npx skills add https://github.com/mdrbx/nerv-ui --skill nerv-ui",
                },
              ]}
            />
          </div>
        </div>
      </section>

      {/* SCENARIO-DRIVEN ALERT BANNER & KINETIC MARQUEE */}
      {active.showAlertBanner && !bannerDismissed && (
        <EmergencyBanner
          tone={active.tone === "warning" ? "warning" : "alert"}
          code={active.jpLabel}
          title={`SCENARIO ENGAGED // ${active.label}`}
          subtitle="Synchronized state propagation across SyncBlock physics, MAGI triad voting, 3D topographic perimeter, and A.T. Field monitors."
          action={
            <Button size="sm" variant="danger" onClick={triggerEmergency}>
              FULLSCREEN TAKEOVER
            </Button>
          }
          onDismiss={() => setBannerDismissed(true)}
        />
      )}

      {active.showAlertFlash && (
        <AlertFlash
          word={scenario === "berserk" ? "BERSERK DRIVE" : "PATTERN BLUE"}
          jpPlate={active.jpLabel}
          rateHz={1.5}
        />
      )}

      {/* LIVE KPI & COUNTDOWN INSTRUMENT STRIP */}
      <section className="site-grid-4">
        <StatTile
          label="SYNCHRO RATIO"
          jpLabel="同調率"
          value={active.syncRate}
          unit="%"
          delta={active.syncDelta}
          tone={active.tone}
          caption="A10 NEURAL BUS"
          sparkline={[62, 66, 64, 70, 72, 74, Number(active.syncRate) > 100 ? 98 : Number(active.syncRate)]}
        />
        <StatTile
          label="A.T. FIELD INTEGRITY"
          jpLabel="絶対領域"
          value={active.atStrength}
          unit="%"
          delta={active.hexMode.toUpperCase()}
          tone={active.hexStrength < 40 ? "alert" : active.hexStrength < 70 ? "warning" : "nominal"}
          caption="HEX BARRIER MONITOR"
          sparkline={[88, 84, 79, 71, 64, active.hexStrength]}
        />
        <StatTile
          label="ENTRY PLUG DEPTH"
          jpLabel="深度計測"
          value={active.plugDepth}
          unit="M"
          delta="LCL 99.98%"
          tone="info"
          caption="PRESSURE 1.02 BAR"
          sparkline={[12, 14, 15, 17, 19, Math.abs(Number(active.plugDepth))]}
        />
        <Card title="STATE PLATE // LIVE" variant="telemetry" tone={active.tone}>
          <div className="site-stack-sm">
            <StatusPlate
              label={active.statusPlate}
              jpLabel={active.statusJp}
              tone={active.tone}
              blink={scenario === "critical" || scenario === "berserk"}
            />
            <div className="site-row-between">
              <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-ink-muted)" }}>
                THEME: {meta.label.toUpperCase()}
              </span>
              <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-ink-muted)" }}>
                FX: {fx.toUpperCase()}
              </span>
            </div>
          </div>
        </Card>
      </section>

      {/* FIVE WORLDS THEME MATRIX */}
      <section className="site-stack-sm">
        <div className="site-row-between">
          <span className="nerv-type-label" style={{ color: "var(--nerv-accent)", fontSize: "var(--nerv-text-xs)" }}>
            FIVE VISUAL WORLDS // CLICK ANY WORLD TO RESKIN ALL 71+ COMPONENTS &amp; SHADERS LIVE
          </span>
          <Link href="/docs/theming/" style={{ fontSize: "var(--nerv-text-xs)", color: "var(--nerv-accent)", fontFamily: "var(--nerv-font-mono)" }}>
            THEMING ARCHITECTURE →
          </Link>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "var(--nerv-space-3)" }}>
          {NERV_THEMES.map((t) => {
            const tm = NERV_THEME_META[t];
            const isActive = theme === t;
            return (
              <button
                key={t}
                type="button"
                className="site-world-card nerv-pressable"
                data-active={isActive}
                onClick={() => {
                  setTheme(t);
                  resetOverrides();
                  playSfx("confirm");
                }}
              >
                <div className="site-row-between">
                  <span className="nerv-type-title" style={{ fontSize: "0.95rem", color: isActive ? "var(--nerv-accent)" : "var(--nerv-ink-strong)" }}>
                    {tm.jpLabel} · {tm.label.toUpperCase()}
                  </span>
                  <Badge tone={isActive ? "accent" : "neutral"} variant={isActive ? "solid" : "outline"} showGlyph={false}>
                    {tm.colorScheme.toUpperCase()}
                  </Badge>
                </div>
                <span className="site-catalog-desc">{tm.tagline}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* PRIMARY LIVING CONTROL ROOM COCKPIT */}
      <section className="site-grid-cockpit">
        {/* LEFT COLUMN: Real-Time Sync + 3D Terrain + Theme-Morphing Charts + A.T. Field */}
        <div className="site-stack">
          <SyncBlock key={active.syncScenario} scenario={active.syncScenario} channelCount={6} />

          <Card
            title="3D TOPOGRAPHIC ENGINE // @mdrbx/nerv-ui/3d"
            subtitle="Interactive Three.js wireframe + marching-squares contour isolines reskinned live across all 5 themes"
            headerAction={
              <SegmentedControl
                ariaLabel="Terrain preset"
                value={activeTopo}
                onValueChange={(v) => setTopoOverride(v as TopoTerrainPreset)}
                options={[
                  { value: "geofront", label: "GEOFRONT" },
                  { value: "caldera", label: "CALDERA" },
                  { value: "ridge", label: "RIDGE" },
                ]}
              />
            }
          >
            <TopoMap preset={activeTopo} height={360} />
          </Card>

          {/* Theme-Morphing Telemetry Charts */}
          <div className="site-grid-2">
            <BarChart
              title="CORE OUTPUT"
              jpLabel="出力観測"
              subtitle="Shift 3 · core draw by hour"
              metaTags={[
                { label: "SOURCE", value: "INTERNAL", tone: "accent" },
                { label: "HEAT", value: scenario === "nominal" ? "NOMINAL" : "CRITICAL", tone: scenario === "nominal" ? "nominal" : "alert" },
                { label: "SECTOR", value: "09 · KESTREL-04", tone: "info" },
              ]}
              threshold={84}
              unit=" MW"
              data={[
                { label: "01H", value: 48 },
                { label: "04H", value: 62 },
                { label: "08H", value: 74 },
                { label: "12H", value: 92 },
                { label: "16H", value: 68 },
                { label: "20H", value: 86 },
                { label: "24H", value: 59 },
              ]}
            />
            <LineChart
              title="SIGNED PHASE TRACE"
              jpLabel="位相監視"
              subtitle="Signed amber ruler · red alarm frames at ±20° limit"
              labels={["T0", "T1", "T2", "T3", "T4", "T5", "T6", "T7"]}
              min={-30}
              max={30}
              threshold={20}
              unit="°"
              series={[
                { id: "ch1", label: "LINK-01", values: [-12, -4, 8, 23, 14, -22, 25, 9], tone: "accent" },
                { id: "ch2", label: "LINK-02", values: [6, 10, 4, -8, -14, -5, 4, 2], tone: "info" },
              ]}
            />
          </div>

          <AreaChart
            title="POWER DRAW"
            jpLabel="電力消費"
            subtitle="Internal battery reserve against umbilical draw, trailing 30 days"
            labels={POWER_LABELS}
            stacked
            unit=" MW"
            ranges={[
              { value: "30d", label: "30D", points: 15 },
              { value: "14d", label: "14D", points: 9 },
              { value: "7d", label: "7D", points: 5 },
            ]}
            series={[
              { id: "ext", label: "EXTERNAL", values: POWER_EXTERNAL, tone: "accent" },
              { id: "int", label: "INTERNAL", values: POWER_INTERNAL, tone: "info" },
            ]}
          />

          {/* Full-width A.T. Field Monitor (Blue->Emerald gradient + hover trails + Berserk cellular spread) */}
          <Card
            title="A.T. FIELD MONITOR // 絶対領域"
            subtitle="Hover to paint phosphor trails · Click to inject shockwaves or contamination nuclei"
            headerAction={
              <SegmentedControl
                ariaLabel="A.T. Field monitor mode"
                value={activeHexMode}
                onValueChange={(v) => setHexModeOverride(v as HexFieldMode)}
                options={[
                  { value: "holding", label: "HOLDING" },
                  { value: "neutralizing", label: "NEUTRALIZING" },
                  { value: "breaching", label: "BREACH" },
                  { value: "spreading", label: "BERSERK SPREAD" },
                ]}
              />
            }
          >
            <HexField mode={activeHexMode} strength={active.hexStrength} height={310} />
          </Card>

          <Card
            title="PHASE HARMONICS // 同調波形"
            subtitle={`Δφ = ${activeWavePhase >= 0 ? `+${activeWavePhase}°` : `${activeWavePhase}°`} · Hover to inspect & flex ribbon · Click to emit resonance impulse`}
            headerAction={
              <SegmentedControl
                ariaLabel="Phase harmonics preset"
                value={String(activeWavePhase)}
                onValueChange={(v) => setWavePhaseOverride(Number(v))}
                options={[
                  { value: "8", label: "LOCK 8°" },
                  { value: "29", label: "DRIFT 29°" },
                  { value: "62", label: "SHEAR 62°" },
                  { value: "84", label: "BERSERK 84°" },
                ]}
              />
            }
          >
            <Waveform phaseOffsetDeg={activeWavePhase} showHeader={false} height={310} />
          </Card>

          <Card title="SYNAPSE CONNECTOR BUS // 神経接続">
            <Connectors count={16} sequence={active.connectorSeq} />
          </Card>
        </div>

        {/* RIGHT COLUMN: Countdown, MAGI, Surveillance, Reticle, REPL, Dossier, Monoliths */}
        <div className="site-stack">
          <Countdown initialSeconds={300} />

          <Card
            title="SYSTEM MAP // MAGI TRIAD & FLEET"
            headerAction={
              <SegmentedControl
                ariaLabel="System map mode"
                value={sysMapMode}
                onValueChange={(v) => setSysMapMode(v as "triad" | "fleet")}
                options={[
                  { value: "triad", label: "MAGI TRIAD" },
                  { value: "fleet", label: "AGENT FLEET" },
                ]}
              />
            }
          >
            <SystemMap mode={sysMapMode} triadNodes={active.triad} />
          </Card>

          <SurveillanceWall
            columns={2}
            feeds={[
              { id: "CAM-01", label: "CENTRAL DOGMA", subLabel: "SECTOR 01", status: "active" },
              { id: "CAM-02", label: "PYLON BAY 03", subLabel: "THERMAL HIGH", status: "warning" },
              { id: "CAM-03", label: "GEOFRONT GATE", subLabel: "CARRIER LOST", status: "signal-lost" },
              { id: "CAM-04", label: "TERMINAL SHAFT", subLabel: "LOCKED", status: "active" },
            ]}
          />

          <TargetingReticle
            mode={scenario === "critical" || scenario === "berserk" ? "shoot" : "tracking"}
            height={220}
            readouts={[
              { label: "CAPACITOR", value: "180 GW" },
              { label: "SCENARIO", value: active.label },
            ]}
          />

          <TerminalConsole maxHeight={185} />

          <div className="site-grid-2">
            <Gauge value={active.hexStrength} label="FIELD CHARGE" unit="%" threshold={35} alertWhen="below" />
            <PieChart
              title="POWER MIX"
              variant="donut"
              unit="%"
              slices={[
                { id: "umb", label: "UMBILICAL", value: 64, tone: "accent" },
                { id: "int", label: "INTERNAL", value: 21, tone: "info" },
                { id: "aux", label: "AUX", value: 15, tone: "nominal" },
              ]}
            />
          </div>

          <LevelBars
            title="SECTOR THERMAL & SHIELD BARS"
            threshold={55}
            channels={[
              { id: "cran", label: "CRAN", value: 91 },
              { id: "pyll", label: "PYL-L", value: 48 },
              { id: "core", label: "CORE", value: 55 },
              { id: "thor", label: "THOR", value: 78 },
              { id: "pelv", label: "PELV", value: 89 },
            ]}
          />

          <UnitDossier
            code="UNIT KESTREL-04"
            name="COMMAND OPERATOR"
            role="NEURAL LINK SPECIALIST // SECTOR 07"
            status={active.statusPlate}
            syncRatio={Math.min(100, Math.round(Number(active.syncRate)))}
            fields={[
              { label: "CLEARANCE", value: "LEVEL 04" },
              { label: "LCL DEPTH", value: `${active.plugDepth} M` },
              { label: "LATENCY", value: "8.4 MS" },
            ]}
          />

          <Card title="COUNCIL MONOLITHS, STAMPS & 3D LOADER">
            <div className="site-stack">
              <div className="nerv-monolith-row">
                <SeeleMonolith number={1} speaking />
                <SeeleMonolith number={2} />
                <SeeleMonolith number={3} speaking />
              </div>
              <Divider />
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-around", gap: "var(--nerv-space-3)" }}>
                <StatusStamp text={scenario === "nominal" ? "APPROVED" : "OVERRIDE"} tone={scenario === "nominal" ? "nominal" : "alert"} rotateDeg={-5} />
                <WireframeLoader shape="octahedron" size={78} label="RAMIEL-3D" tone="accent" />
                <WireframeLoader shape="cube" size={78} label="MAGI-CORE" tone="nominal" />
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* LOGIC FLOW + CEREMONIAL TITLE STAGE */}
      <section className="site-grid-2">
        <LogicFlow height={360} />

        <TitleScreen
          template="finale"
          aspect="4/3"
          palette="canonical"
          appearance="glow"
          blocks={[
            { role: "masthead", text: ["NEON", "GENESIS"] },
            { role: "hero", text: "NERV-UI" },
            { role: "label", text: "RELEASE : 2.0" },
            { role: "quote", text: "Five worlds, one system." },
          ]}
        />
      </section>

      {/* FULL-WIDTH ACCESSIBLE DATA GRID v2 */}
      <DataGrid
        title="SECTOR DIAGNOSTICS MATRIX // DATAGRID v2"
        searchable
        selectable
        rows={SECTOR_ROWS}
        getRowStatus={(row): DataGridRowStatus =>
          row.status === "CRITICAL" ? "critical" : row.status === "ALERT" ? "alert" : "nominal"
        }
        columns={[
          { key: "id", header: "NODE", sortable: true },
          { key: "sector", header: "SECTOR / SUBSYSTEM", sortable: true },
          {
            key: "temp",
            header: "TEMP (°C)",
            align: "right",
            sortable: true,
            type: "number",
            render: (v) => `${Number(v).toFixed(1)} °C`,
          },
          {
            key: "integrity",
            header: "INTEGRITY",
            align: "right",
            sortable: true,
            type: "number",
            render: (v) => `${v}%`,
          },
          {
            key: "status",
            header: "STATE",
            sortable: true,
            render: (v) => (
              <Badge
                tone={v === "CRITICAL" ? "alert" : v === "ALERT" ? "warning" : "nominal"}
                variant="subtle"
              >
                {String(v)}
              </Badge>
            ),
          },
        ]}
      />

      {/* CANON EVANGELION SUITE // TV 1995, EoE & REBUILD (1.11 -> 3.0+1.01) */}
      <Card
        title="CANON EVANGELION DISPLAY SUITE // TV 1995 · EoE · REBUILD"
        subtitle="9 flagship displays spanning the original TV series, The End of Evangelion, and Rebuild 1.11 → 3.0+1.01"
        headerAction={
          <SegmentedControl
            ariaLabel="Canon Evangelion era"
            value={canonEra}
            onValueChange={(v) => setCanonEra(v as "tv" | "rebuild")}
            options={[
              { value: "tv", label: "TV 1995 & EoE (5)" },
              { value: "rebuild", label: "REBUILD 1.11–3.0+1.0 (4)" },
            ]}
          />
        }
      >
        {canonEra === "tv" ? (
          <div className="site-stack">
            <div className="site-grid-2">
              <PatternSpectrum
                pattern={scenario === "berserk" ? "red" : bloodPattern}
                onPatternChange={setBloodPattern}
                designation={scenario === "berserk" ? "UNIT-01 // BERSERK" : "ENTITY-05 // RAMIEL"}
                height={235}
              />
              <PlugDepthGauge
                depth={scenario === "berserk" ? -164 : scenario === "critical" ? -128 : -46}
                bpm={scenario === "berserk" ? 162 : scenario === "critical" ? 132 : 84}
                height={235}
              />
            </div>
            <div className="site-grid-2">
              <DummyOverride mode={scenario === "critical" ? "firewall-666" : "dummy"} defaultActive />
              <HelixMonitor
                syncRatio={scenario === "berserk" ? 400 : scenario === "critical" ? 39.1 : 94.2}
                contamination={scenario === "berserk" ? 0.42 : scenario === "critical" ? 0.28 : 0.08}
                height={235}
              />
            </div>
            <LaunchSequence />
          </div>
        ) : (
          <div className="site-stack">
            <div className="site-grid-2">
              <SealingGlyphs variant="pillar" sealed height={260} />
              <SealingGlyphs variant="ring" title="DSS CHOKER // PRISM" jpLabel="解除不能" sealed height={260} />
            </div>
            <div className="site-grid-2">
              <AntiLBarrier height={280} />
              <WunderHud height={280} />
            </div>
            <LimiterRelease protocol={scenario === "berserk" ? "code-777" : "beast"} defaultReleasedCount={scenario === "berserk" ? 6 : 2} />
          </div>
        )}
      </Card>

      {/* INTERACTIVE GPU POST-PROCESSING CONTROL DECK */}
      <Card
        title="GPU POST-PROCESSING PIPELINE // @mdrbx/nerv-ui/post"
        subtitle="Zero-plugin WebGPU (WGSL) -> WebGL2 (GLSL ES 3.00) -> Canvas 2D selective bloom, organic film grain, vignette & CRT"
        headerAction={
          <div className="site-row">
            <Badge tone={fx === "gpu" ? "nominal" : "neutral"} variant={fx === "gpu" ? "solid" : "outline"}>
              BACKEND: {fx === "gpu" ? gpuBackend.toUpperCase() : "STANDBY"}
            </Badge>
            <Button
              size="sm"
              variant={fx === "gpu" ? "ghost" : "primary"}
              onClick={() => setFx(fx === "gpu" ? "css" : "gpu")}
            >
              {fx === "gpu" ? "SWITCH TO CSS" : "ENGAGE GPU POST"}
            </Button>
            <Button size="sm" variant="ghost" onClick={resetOverrides}>
              RESET PROFILE
            </Button>
          </div>
        }
        footer={
          <>
            <span>
              EMITTERS: {bloomStats.emitterCount} · OCCLUDERS: {bloomStats.occluderCount} · COVER:{" "}
              {bloomStats.hasCover ? "ACTIVE" : "NONE"}
            </span>
            <span>
              ACTIVE PROFILE: {theme.toUpperCase()} ({activeProfile.lightMode ? "PAPER" : "EMISSIVE"})
            </span>
          </>
        }
      >
        <div className="site-grid-2">
          <div className="site-stack-sm">
            <Slider
              label="SELECTIVE BLOOM"
              value={Math.round(effBloom * 100)}
              onValueChange={(v) => setOverrides({ ...overrides, bloom: v / 100 })}
              min={0}
              max={150}
              unit="%"
            />
            <Slider
              label="FILM GRAIN"
              value={Math.round(effGrain * 1000)}
              onValueChange={(v) => setOverrides({ ...overrides, grain: v / 1000 })}
              min={0}
              max={200}
              unit="‰"
            />
          </div>
          <div className="site-stack-sm">
            <Slider
              label="OPTICAL VIGNETTE"
              value={Math.round(effVignette * 100)}
              onValueChange={(v) => setOverrides({ ...overrides, vignette: v / 100 })}
              min={0}
              max={100}
              unit="%"
            />
            <Slider
              label="CRT FRINGE & SCANLINES"
              value={Math.round(effCrt * 100)}
              onValueChange={(v) => setOverrides({ ...overrides, crt: v / 100 })}
              min={0}
              max={100}
              unit="%"
            />
          </div>
        </div>
      </Card>
    </div>
  );
}

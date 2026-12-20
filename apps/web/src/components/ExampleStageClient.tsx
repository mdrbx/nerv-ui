"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Accordion,
  AlertFlash,
  AntiLBarrier,
  Badge,
  BarChart,
  Breadcrumb,
  Button,
  Card,
  Checkbox,
  ClassifiedOverlay,
  Combobox,
  Connectors,
  Countdown,
  DataGrid,
  Divider,
  DummyOverride,
  EmergencyBanner,
  FileUpload,
  Gauge,
  GradientStatusBar,
  HelixMonitor,
  Input,
  LaunchSequence,
  LevelBars,
  LimiterRelease,
  LineChart,
  MonitorOverlay,
  PatternSpectrum,
  PhaseStatusStack,
  PieChart,
  PlugDepthGauge,
  Progress,
  RadioGroup,
  SealingGlyphs,
  SeeleMonolith,
  Select,
  Skeleton,
  Slider,
  StatTile,
  StatusPlate,
  StatusStamp,
  Stepper,
  SurveillanceWall,
  Switch,
  SyncBlock,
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
  useNervShell,
  useNervToast,
  type BloodTypePattern,
} from "@mdrbx/nerv-ui";
import { EXAMPLE_TEMPLATES, type ExampleTemplateMeta } from "../lib/examples";
import { AgentOpsBlock } from "../blocks/AgentOpsBlock";
import { AuthTerminalBlock } from "../blocks/AuthTerminalBlock";
import { IncidentWarRoomBlock } from "../blocks/IncidentWarRoomBlock";
import { MagiConsensusBlock } from "../blocks/MagiConsensusBlock";
import { SurveillanceDeckBlock } from "../blocks/SurveillanceDeckBlock";
import { TacticalTopoBlock } from "../blocks/TacticalTopoBlock";

function ExampleTemplateBody({ slug }: { slug: string }) {
  const toast = useNervToast();
  const [bloodPattern, setBloodPattern] = useState<BloodTypePattern>("blue");
  const [plugDepth, setPlugDepth] = useState(-124);
  const [gain, setGain] = useState(82);
  const [vaultLocked, setVaultLocked] = useState(true);

  switch (slug) {
    case "command-center":
      return (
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
      );

    case "operation-yashima":
      return (
        <div className="site-stack">
          <EmergencyBanner
            tone="warning"
            code="OP-YASHIMA"
            title="ALL-JAPAN POWER GRID ROUTED TO FUTAGO-YAMA POSITRON RIFLE"
            subtitle="Target: 5th Angel Ramiel. Capacitor threshold 180,000,000 kW. Magnetic deflection compensation active."
          />
          <div className="site-grid-cockpit">
            <div className="site-stack">
              <TargetingReticle
                mode="shoot"
                height={320}
                targetLabel="RAMIEL // OCTAHEDRAL CORE"
                readouts={[
                  { label: "GRID LOAD", value: "180.4 GW" },
                  { label: "MAG DRIFT", value: "+0.04 mrad" },
                  { label: "COOLING", value: "NOMINAL" },
                ]}
              />
              <BarChart
                title="NATIONAL GRID CAPACITOR DRAW"
                jpLabel="電力供給"
                subtitle="Regional substation transfer (GW)"
                threshold={85}
                unit="GW"
                height={220}
                data={[
                  { label: "TOHOKU", value: 44 },
                  { label: "KANTO", value: 94, tone: "alert" },
                  { label: "CHUBU", value: 78 },
                  { label: "KANSAI", value: 88, tone: "alert" },
                  { label: "KYUSHU", value: 62 },
                  { label: "HOKKAIDO", value: 38 },
                ]}
              />
            </div>
            <div className="site-stack">
              <Countdown initialSeconds={180} label="RECHARGE WINDOW" jpLabel="充填完了まで" />
              <PatternSpectrum pattern="blue" designation="RAMIEL // OCTAHEDRON" matchPct={99.91} height={210} />
              <LaunchSequence
                title="POSITRON FIRING CHAIN"
                jpLabel="射撃手順"
                routeCode="FUTAGO-YAMA PAD 01"
                activeStage={4}
              />
            </div>
          </div>
        </div>
      );

    case "entry-plug":
      return (
        <div className="site-stack">
          <div className="site-grid-4">
            <StatTile label="SYNC RATIO" jpLabel="同調率" value="94.6" unit="%" delta="+14.2%" tone="nominal" />
            <StatTile label="PLUG DEPTH" jpLabel="深度" value={plugDepth.toFixed(1)} unit="M" delta={plugDepth <= -120 ? "DANGER" : "SAFE"} tone={plugDepth <= -120 ? "alert" : "accent"} />
            <StatTile label="LCL PURITY" jpLabel="純度" value="99.8" unit="%" tone="nominal" />
            <StatTile label="A10 LATENCY" jpLabel="遅延" value="1.8" unit="MS" tone="info" />
          </div>
          <PlugDepthGauge depth={plugDepth} bpm={plugDepth <= -175 ? 0 : Math.round(78 + Math.abs(plugDepth) * 0.45)} height={270} />
          <Card title="SIMULATE PLUG DESCENT">
            <Slider label="ENTRY PLUG DEPTH" min={-180} max={20} unit="M" value={plugDepth} onValueChange={setPlugDepth} />
          </Card>
          <div className="site-grid-2">
            <Waveform phaseOffsetDeg={plugDepth <= -120 ? 64 : 16} height={280} />
            <HelixMonitor syncRatio={94.6} contamination={plugDepth <= -120 ? 0.34 : 0.06} height={280} />
          </div>
          <LimiterRelease protocol="beast" defaultReleasedCount={plugDepth <= -120 ? 5 : 1} />
        </div>
      );

    case "magi-intrusion":
      return (
        <div className="site-stack">
          <AlertFlash word="MAGI INTRUSION" jpPlate="侵食警報" rateHz={1.4} />
          <DummyOverride mode="firewall-666" defaultActive />
          <MagiConsensusBlock />
          <div className="site-grid-2">
            <StatusStamp text="REFUSED" subtitle="EXTERNAL MAGI ACCESS DENIED" tone="alert" repeat repeatRows={3} repeatCols={3} blink />
            <DummyOverride mode="dummy" defaultActive />
          </div>
        </div>
      );

    case "wille-wunder":
      return (
        <div className="site-stack">
          <div className="site-grid-2">
            <WunderHud altitudeM={14200} mach={1.68} height={310} />
            <AntiLBarrier sectorLabel="EURO-NERV PARIS // SEALING OP" windowSeconds={720} height={310} />
          </div>
          <div className="site-grid-2">
            <SealingGlyphs variant="pillar" sealed pillarCount={4} height={250} />
            <SealingGlyphs variant="ring" title="DSS CHOKER // TELEMETRY" jpLabel="解除不能" sealed height={250} />
          </div>
          <LimiterRelease protocol="code-777" defaultReleasedCount={4} />
        </div>
      );

    case "surveillance":
      return (
        <div className="site-stack">
          <SurveillanceDeckBlock />
          <div className="site-grid-2">
            <Card title="SEELE COUNCIL // SOUND ONLY">
              <div className="nerv-monolith-row">
                <SeeleMonolith number={1} speaking />
                <SeeleMonolith number={2} />
                <SeeleMonolith number={3} speaking />
                <SeeleMonolith number={4} />
              </div>
            </Card>
            <TerminalConsole title="INTERCEPT COMMS LOG" maxHeight={240} showLineNumbers />
          </div>
        </div>
      );

    case "pilots":
      return (
        <div className="site-stack">
          <div className="site-grid-3">
            <UnitDossier
              code="EVA-00"
              plugNumber="PLUG-00"
              clearance="LEVEL 04"
              name="FIRST CHILD"
              role="PROTOTYPE OPERATOR"
              status="STANDBY"
              tone="info"
              syncRatio={71}
              fields={[
                { label: "LCL DEPTH", value: "-14.2M", tone: "nominal" },
                { label: "A10 LOCK", value: "STABLE", tone: "nominal" },
                { label: "MENTAL", value: "CALM" },
              ]}
            />
            <UnitDossier
              code="EVA-01"
              plugNumber="PLUG-01"
              clearance="RESTRICTED"
              name="THIRD CHILD"
              role="TEST TYPE OPERATOR"
              status="BERSERK"
              tone="alert"
              syncRatio={98}
              fields={[
                { label: "LCL DEPTH", value: "-162M", tone: "alert" },
                { label: "EGO BORDER", value: "AT RISK", tone: "alert" },
                { label: "S² ENGINE", value: "ACTIVE", tone: "warning" },
              ]}
            />
            <UnitDossier
              code="EVA-02"
              plugNumber="PLUG-02"
              clearance="LEVEL 04"
              name="SECOND CHILD"
              role="PRODUCTION MODEL"
              status="COMBAT READY"
              tone="nominal"
              syncRatio={86}
              fields={[
                { label: "LCL DEPTH", value: "-22.8M", tone: "nominal" },
                { label: "CODE 777", value: "ARMED", tone: "warning" },
                { label: "SYNC DRIFT", value: "+1.4°", tone: "nominal" },
              ]}
            />
          </div>
          <div className="site-grid-2">
            <Card title="UNIT SYNCHRONIZATION STACK">
              <PhaseStatusStack
                phases={[
                  { id: "00", label: "EVA-00 PROTOTYPE", value: 71, status: "nominal", readout: "71.2%" },
                  { id: "01", label: "EVA-01 TEST TYPE", value: 98, status: "alert", readout: "400.0%" },
                  { id: "02", label: "EVA-02 PRODUCTION", value: 86, status: "nominal", readout: "86.4%" },
                  { id: "08", label: "EVA-08 GAMMA", value: 79, status: "warning", readout: "79.0%" },
                ]}
              />
            </Card>
            <HelixMonitor syncRatio={86.4} contamination={0.12} height={220} />
          </div>
        </div>
      );

    case "realtime":
      return (
        <div className="site-stack">
          <SyncBlock scenario="drift" channelCount={6} />
          <div className="site-grid-2">
            <Waveform phaseOffsetDeg={28} height={280} />
            <PatternSpectrum pattern={bloodPattern} onPatternChange={setBloodPattern} height={280} />
          </div>
          <Connectors count={16} rows={2} sequence="seating" />
        </div>
      );

    case "saas-agents":
      return (
        <div className="site-stack">
          <AgentOpsBlock />
          <div className="site-grid-2">
            <Card title="CLUSTER UTILIZATION GAUGES">
              <div className="site-row" style={{ justifyContent: "space-around" }}>
                <Gauge label="GPU FLEET" value={84} unit="%" threshold={90} />
                <Gauge label="QUOTA RESERVE" value={42} unit="%" threshold={25} alertWhen="below" variant="arc" tone="nominal" />
              </div>
            </Card>
            <PieChart
              title="TOKEN WORKLOAD DISTRIBUTION"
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
      );

    case "auth-clearance":
      return (
        <div className="site-stack">
          <SealingGlyphs variant="strip" sealed height={72} title="ZERO-TRUST CLEARANCE PERIMETER" />
          <Card title="AUTHENTICATION SEQUENCE">
            <Stepper
              steps={[
                { id: "1", label: "CALLSIGN", description: "OPERATOR ID", status: "completed" },
                { id: "2", label: "PASSKEY", description: "HARDWARE KEY", status: "active" },
                { id: "3", label: "DECRYPT", description: "LEVEL 04 DOSSIER", status: "pending" },
              ]}
            />
          </Card>
          <Tabs
            defaultValue="login"
            items={[
              { value: "login", label: "01 // OPERATOR SIGN-IN", content: <AuthTerminalBlock /> },
              {
                value: "register",
                label: "02 // NEW OPERATOR ENROLLMENT",
                content: (
                  <Card title="ENROLL NEW PERSONNEL" subtitle="Requires MAGI 2-of-3 signature">
                    <div className="site-grid-2">
                      <Input label="CALLSIGN" placeholder="KESTREL-09" />
                      <Input label="DEPARTMENT" placeholder="SECTION 02 // OPERATIONS" />
                      <Input label="CLEARANCE KEY" type="password" placeholder="••••••••••••" />
                      <Select
                        label="CLEARANCE TIER"
                        defaultValue="l2"
                        options={[
                          { value: "l1", label: "LEVEL 01 // OBSERVER" },
                          { value: "l2", label: "LEVEL 02 // TACTICAL" },
                          { value: "l4", label: "LEVEL 04 // COMMAND" },
                        ]}
                      />
                    </div>
                    <div className="site-row" style={{ marginTop: "var(--nerv-space-3)" }}>
                      <Button
                        variant="primary"
                        onClick={() =>
                          toast.add({
                            title: "ENROLLMENT QUEUED",
                            description: "Awaiting MAGI quorum sign-off.",
                            tone: "nominal",
                          })
                        }
                      >
                        SUBMIT ENROLLMENT
                      </Button>
                    </div>
                  </Card>
                ),
              },
            ]}
          />
        </div>
      );

    case "payload-vault":
      return (
        <div className="site-stack">
          <div className="site-grid-2">
            <Card title="ENCRYPTED PAYLOAD DROPZONE" subtitle="Client-side MIME & 5 MB size validation">
              <FileUpload
                label="TELEMETRY ARCHIVE"
                sublabel=".json / .csv / .log"
                accept=".json,.csv,.log,.txt"
                maxSizeBytes={5 * 1024 * 1024}
                multiple
              />
            </Card>
            <Card title="QUARANTINE VAULT // LEVEL 04">
              <ClassifiedOverlay
                locked={vaultLocked}
                classification="MAGI VAULT // RESTRICTED"
                reason="OPERATOR AUTHORIZATION REQUIRED TO INSPECT ARTIFACTS"
                onUnlock={() => setVaultLocked(false)}
              >
                <div className="site-stack-sm">
                  <Progress label="DECRYPTION STREAM" value={100} tone="nominal" />
                  <StatusPlate label="CHECKSUM // SHA-256 VERIFIED" tone="nominal" />
                  <Button size="sm" variant="outline" onClick={() => setVaultLocked(true)}>
                    RE-SEAL VAULT
                  </Button>
                </div>
              </ClassifiedOverlay>
            </Card>
          </div>
          <DataGrid
            title="CLASSIFIED ASSET MANIFEST"
            searchable
            selectable
            rows={[
              { id: "ARC-01", name: "magi-core-dump.bin", sector: "PRIBNOW", size: "4.2 MB", state: "SEALED" },
              { id: "ARC-02", name: "a10-sync-trace.csv", sector: "CAGE-07", size: "1.8 MB", state: "NOMINAL" },
              { id: "ARC-03", name: "pattern-blue-raw.log", sector: "RADAR-03", size: "912 KB", state: "ALERT" },
              { id: "ARC-04", name: "yashima-grid-plan.json", sector: "OPS-01", size: "340 KB", state: "NOMINAL" },
            ]}
            getRowStatus={(r) => (r.state === "ALERT" ? "alert" : "nominal")}
            columns={[
              { key: "id", header: "CODE", sortable: true },
              { key: "name", header: "ARTIFACT", sortable: true },
              { key: "sector", header: "SECTOR", sortable: true },
              { key: "size", header: "SIZE", align: "right" },
              { key: "state", header: "STATUS", render: (v) => <Badge tone={v === "ALERT" ? "alert" : "nominal"} variant="subtle">{String(v)}</Badge> },
            ]}
          />
        </div>
      );

    case "incident-report":
      return (
        <div className="site-stack">
          <Card
            title="INCIDENT BRIEFING // FILE NERV-2015-019"
            subtitle="POST-ENGAGEMENT TELEMETRY SUMMARY · ARCHIVAL EDITION"
            headerAction={<StatusStamp text="APPROVED" subtitle="MAGI 3/3" tone="nominal" rotateDeg={-4} />}
          >
            <div className="site-stack-sm">
              <p className="site-page-desc">
                Following breach detection on Sector 07 perimeter sensors, Unit-01 sustained a 400%
                synchronization excursion while neutralizing the hostile A.T. Field. All primary
                harmonic and reactor telemetry below has been signed across Melchior, Balthasar, and Casper.
              </p>
              <Divider label="01 // ENERGY & PHASE TELEMETRY" />
              <div className="site-grid-2">
                <BarChart
                  title="CORE OUTPUT EXCURSION"
                  jpLabel="出力観測"
                  threshold={82}
                  data={[
                    { label: "T-04", value: 44 },
                    { label: "T-03", value: 62 },
                    { label: "T-02", value: 88, tone: "alert" },
                    { label: "T-01", value: 96, tone: "alert" },
                    { label: "T+00", value: 52, tone: "nominal" },
                  ]}
                />
                <LineChart
                  title="A10 PHASE DRIFT CURVE"
                  jpLabel="位相偏差"
                  min={-60}
                  max={60}
                  threshold={30}
                  labels={["00:00", "01:00", "02:00", "03:00", "04:00", "05:00"]}
                  series={[
                    { id: "a", label: "EVA-01", tone: "accent", values: [4, 18, 44, -38, 12, 3] },
                    { id: "b", label: "REF", tone: "nominal", values: [0, 2, -3, 1, 0, 0] },
                  ]}
                />
              </div>
              <Divider label="02 // SPECTRAL VERIFICATION" />
              <PatternSpectrum pattern="blue" designation="ENGAGED ENTITY // ARCHIVED" matchPct={99.84} height={210} />
            </div>
          </Card>
        </div>
      );

    case "mission-form":
      return (
        <div className="site-grid-2">
          <Card title="MISSION PARAMETERS // BASE UI FORM" subtitle="Full keyboard navigation & native ARIA labels">
            <div className="site-stack-sm">
              <Input label="OPERATION CODENAME" defaultValue="OPERATION YASHIMA II" />
              <Select
                label="PRIMARY MAGI ARBITER"
                defaultValue="balthasar"
                options={[
                  { value: "melchior", label: "MELCHIOR-1 (SCIENTIST)" },
                  { value: "balthasar", label: "BALTHASAR-2 (MOTHER)" },
                  { value: "casper", label: "CASPER-3 (WOMAN)" },
                ]}
              />
              <Combobox
                label="ASSIGNED SECTORS"
                multiple
                defaultValue={["s01", "s07"]}
                options={[
                  { value: "s01", label: "SECTOR 01 // DOGMA" },
                  { value: "s04", label: "SECTOR 04 // CAGE" },
                  { value: "s07", label: "SECTOR 07 // GATE" },
                  { value: "s11", label: "SECTOR 11 // PYLON" },
                ]}
              />
              <Slider label="HARMONIC GAIN CEILING" min={0} max={100} unit="%" value={gain} onValueChange={setGain} />
              <ToggleGroup
                ariaLabel="Active relays"
                defaultValue={["r1", "r3"]}
                options={[
                  { value: "r1", label: "RELAY A" },
                  { value: "r2", label: "RELAY B" },
                  { value: "r3", label: "RELAY C" },
                ]}
              />
              <RadioGroup
                label="POWER ROUTING"
                defaultValue="umbilical"
                options={[
                  { value: "umbilical", label: "EXTERNAL UMBILICAL" },
                  { value: "internal", label: "INTERNAL BATTERY (5 MIN)" },
                ]}
              />
              <Checkbox label="REQUIRE 2-OF-3 MAGI QUORUM BEFORE LAUNCH" defaultChecked />
              <Switch label="ENABLE PROCEDURAL WEB AUDIO SFX" />
              <Textarea label="COMMANDER NOTES" rows={2} placeholder="Enter tactical remarks..." />
              <Button
                variant="primary"
                onClick={() =>
                  toast.add({
                    title: "CONFIGURATION COMMITTED",
                    description: `Harmonic ceiling locked at ${gain}%.`,
                    tone: "nominal",
                  })
                }
              >
                COMMIT PARAMETERS
              </Button>
            </div>
          </Card>

          <div className="site-stack">
            <Card title="OPERATOR PROTOCOL MANUAL // FAQ">
              <Accordion
                defaultValue={["q1"]}
                items={[
                  {
                    value: "q1",
                    title: "01 // HOW DOES ZERO-TAILWIND SCOPING WORK?",
                    content: "Every selector in @mdrbx/nerv-ui/styles.css is prefixed with .nerv-shell and verified by automated Vitest scoping suites.",
                  },
                  {
                    value: "q2",
                    title: "02 // HOW DO PORTALS INHERIT THEME TOKENS?",
                    content: "Dialog, Select, Popover, Tooltip, and Toast automatically wrap their document.body portals inside NervPortalScope.",
                  },
                  {
                    value: "q3",
                    title: "03 // ARE STROBES WCAG 2.3.1 SAFE?",
                    content: "Yes. AlertFlash and NervClock hard-clamp repeating flashes to <= 3 Hz and disable motion automatically under prefers-reduced-motion.",
                  },
                ]}
              />
            </Card>
            <Card title="CONTAMINATION SPECTRUM">
              <GradientStatusBar
                label="L-FIELD EXPOSURE"
                value={gain}
                zones={[
                  { id: "safe", label: "SAFE", weight: 45, tone: "nominal" },
                  { id: "warn", label: "CAUTION", weight: 30, tone: "warning" },
                  { id: "alert", label: "DANGER", weight: 25, tone: "alert" },
                ]}
              />
            </Card>
          </div>
        </div>
      );

    case "episode-splash":
      return (
        <div className="site-stack">
          <TitleScreen
            template="finale"
            aspect="16/9"
            palette="canonical"
            appearance="glow"
            blocks={[
              { role: "masthead", text: ["NERV-UI", "VERSION 2.0"] },
              { role: "hero", text: "FIVE WORLDS." },
              { role: "label", text: "EPISODE : 26" },
              { role: "quote", text: "One zero-Tailwind command architecture." },
            ]}
          />
          <div className="site-grid-3">
            <Card variant="monolith" title="01 // ZERO TAILWIND" subtitle="100% SCOPED CSS">
              <p className="site-catalog-desc">Drop into any React 18/19, Vite, or Next.js app with zero CSS reset collisions.</p>
            </Card>
            <Card variant="monolith" title="02 // 80+ INSTRUMENTS" subtitle="BASE UI + CANVAS + 3D">
              <p className="site-catalog-desc">From accessible forms to 60 fps oscilloscopes, Three.js terrain, and WebGPU bloom.</p>
            </Card>
            <Card variant="monolith" title="03 // SHADCN + SKILL" subtitle="AI-NATIVE DISTRIBUTION">
              <p className="site-catalog-desc">Install via npm, pull source via shadcn CLI (88 items), or pair with our Agent Skill.</p>
            </Card>
          </div>
          <LaunchSequence title="DEPLOYMENT ONBOARDING SEQUENCE" jpLabel="導入手順" routeCode="NPM → SHELL → LAUNCH" />
        </div>
      );

    case "system-states":
    default:
      return (
        <div className="site-stack">
          <EmergencyBanner
            tone="alert"
            code="HTTP 503"
            title="MAGI TELEMETRY LINK DEGRADED // FALLBACK MODE ENGAGED"
            subtitle="Primary telemetry bus unreachable. Displaying cached containment overlays and loading bays."
          />
          <div className="site-grid-2">
            <StatusStamp text="REFUSED" subtitle="403 // CLEARANCE INSUFFICIENT" tone="alert" repeat repeatRows={3} repeatCols={3} blink />
            <Card title="EMPTY TELEMETRY BAY // AWAITING SIGNAL" subtitle="0 ACTIVE STREAMS">
              <div className="site-stack" style={{ alignItems: "center", textAlign: "center", paddingBlock: "var(--nerv-space-5)" }}>
                <WireframeLoader shape="octahedron" size={84} label="SCANNING..." tone="accent" />
                <p className="site-catalog-desc" style={{ maxWidth: "38ch" }}>
                  No active Angel signatures or telemetry payloads detected in Sector 07. Deploy a new sensor node to begin streaming.
                </p>
                <Button variant="primary" size="sm">INITIALIZE SENSOR NODE</Button>
              </div>
            </Card>
          </div>
          <div className="site-grid-2">
            <Card title="SKELETON LOADING STATE // REDUCED-MOTION SAFE">
              <div className="site-stack-sm">
                <Skeleton height={22} width="55%" />
                <Skeleton height={14} width="100%" />
                <Skeleton height={14} width="88%" />
                <Skeleton height={64} width="100%" />
              </div>
            </Card>
            <Card title="OPTICAL MONITOR OVERLAY // ALERT MODE">
              <div style={{ position: "relative", height: 175, display: "grid", placeItems: "center" }}>
                <LevelBars
                  threshold={80}
                  channels={[
                    { id: "1", label: "S1", value: 92, tone: "alert" },
                    { id: "2", label: "S2", value: 86, tone: "alert" },
                    { id: "3", label: "S3", value: 40, tone: "warning" },
                    { id: "4", label: "S4", value: 12, tone: "nominal" },
                  ]}
                />
                <MonitorOverlay variant="alert" density="dense" showCrosshairs label="ERR 500 // FAULT" secondaryLabel="RECOVERY" />
              </div>
            </Card>
          </div>
          <DummyOverride mode="dummy" defaultActive />
        </div>
      );
  }
}

export function ExampleStageClient({ template }: { template: ExampleTemplateMeta }) {
  const router = useRouter();
  const { theme, setTheme, playSfx } = useNervShell();
  const idx = EXAMPLE_TEMPLATES.findIndex((t) => t.slug === template.slug);
  const prev = EXAMPLE_TEMPLATES[(idx - 1 + EXAMPLE_TEMPLATES.length) % EXAMPLE_TEMPLATES.length]!;
  const next = EXAMPLE_TEMPLATES[(idx + 1) % EXAMPLE_TEMPLATES.length]!;

  return (
    <div className="site-stack">
      <Breadcrumb
        items={[
          { label: "OVERVIEW", onClick: () => router.push("/") },
          { label: "EXAMPLES (15)", onClick: () => router.push("/examples/") },
          { label: `${template.code} // ${template.title.toUpperCase()}` },
        ]}
      />

      <header className="site-page-header nerv-bracketed">
        <div className="site-row-between">
          <div className="site-stack-sm">
            <span className="site-page-kicker">
              {template.code} // {template.jpLabel} · {template.group === "operations" ? "TACTICAL OPERATIONS" : "PRODUCTION APPLICATION"}
            </span>
            <h1 className="site-page-title">{template.title}</h1>
            <p className="site-page-desc">{template.description}</p>
          </div>
          <div className="site-stack-sm" style={{ alignItems: "flex-end" }}>
            <div className="site-row">
              {theme !== template.recommendedTheme && (
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    setTheme(template.recommendedTheme);
                    playSfx("confirm");
                  }}
                >
                  APPLY RECOMMENDED THEME ({template.recommendedTheme.toUpperCase()})
                </Button>
              )}
              <Link href="/examples/" className="nerv-btn nerv-pressable" data-variant="outline" data-size="sm" style={{ textDecoration: "none" }}>
                ALL 15 EXAMPLES
              </Link>
            </div>
            <div className="site-row">
              {template.components.map((c) => (
                <Badge key={c} tone="accent" variant="subtle" showGlyph={false}>
                  {c}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </header>

      <ExampleTemplateBody slug={template.slug} />

      <div className="site-row-between" style={{ paddingTop: "var(--nerv-space-2)" }}>
        <Link href={`/examples/${prev.slug}/`} className="nerv-btn nerv-pressable" data-variant="outline" data-size="sm" style={{ textDecoration: "none" }}>
          ← {prev.code} · {prev.title}
        </Link>
        <Link href={`/examples/${next.slug}/`} className="nerv-btn nerv-pressable" data-variant="primary" data-size="sm" style={{ textDecoration: "none" }}>
          {next.code} · {next.title} →
        </Link>
      </div>
    </div>
  );
}

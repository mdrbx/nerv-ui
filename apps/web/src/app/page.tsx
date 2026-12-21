"use client";

import { useEffect, useState } from "react";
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
  Divider,
  DummyOverride,
  EmergencyBanner,
  Gauge,
  HelixMonitor,
  HexField,
  LaunchSequence,
  LimiterRelease,
  LineChart,
  NERV_THEMES,
  NERV_THEME_META,
  PatternSpectrum,
  PlugDepthGauge,
  SealingGlyphs,
  SeeleMonolith,
  SegmentedControl,
  Slider,
  StatTile,
  StatusStamp,
  SurveillanceWall,
  SyncBlock,
  SystemMap,
  TargetingReticle,
  TerminalConsole,
  TitleScreen,
  Waveform,
  WunderHud,
  useNervBeat,
  useNervShell,
  useNervToast,
  type BloodTypePattern,
  type ConnectorSequence,
  type CountdownTempo,
  type HexFieldMode,
  type SyncScenario,
  type TriadNode,
} from "@mdrbx/nerv-ui";
import { TopoMap, type TopoTerrainPreset } from "@mdrbx/nerv-ui/3d";
import { POST_THEME_PROFILES } from "@mdrbx/nerv-ui/post";
import { CodeTabs } from "../components/CodeTabs";
import { useSitePost } from "../components/SiteChrome";

type EpisodeActId = "standby" | "pattern-blue" | "yashima" | "code-666" | "berserk";

interface EpisodeAct {
  id: EpisodeActId;
  actCode: string;
  label: string;
  jpLabel: string;
  headline: string;
  briefing: string;
  tone: "nominal" | "warning" | "alert" | "accent";
  syncScenario: SyncScenario;
  hexMode: HexFieldMode;
  hexStrength: number;
  wavePhase: number;
  bloodPattern: BloodTypePattern;
  bloodMatch: number;
  plugDepth: number;
  bpm: number;
  syncRate: string;
  syncDelta: string;
  coreOutput: string;
  connectorSeq: ConnectorSequence;
  countdownTempo: CountdownTempo;
  topoPreset: TopoTerrainPreset;
  reticleMode: "tracking" | "shoot";
  limiterReleased: number;
  triad: TriadNode[];
  showAlertBanner: boolean;
  showAlertFlash: boolean;
  alertFlashWord: string;
}

const EPISODE_ACTS: EpisodeAct[] = [
  {
    id: "standby",
    actCode: "ACT I",
    label: "STANDBY",
    jpLabel: "壱・正常待機",
    headline: "CENTRAL DOGMA // CONDITION GREEN",
    briefing: "All 3 MAGI supercomputers unanimous. A.T. Field barrier holding steady across Tokyo-3.",
    tone: "nominal",
    syncScenario: "locked",
    hexMode: "holding",
    hexStrength: 92,
    wavePhase: 8,
    bloodPattern: "green",
    bloodMatch: 98.4,
    plugDepth: -14.2,
    bpm: 72,
    syncRate: "78.4",
    syncDelta: "+1.9%",
    coreOutput: "48",
    connectorSeq: "locked",
    countdownTempo: "slow",
    topoPreset: "geofront",
    reticleMode: "tracking",
    limiterReleased: 0,
    triad: [
      { id: "balthasar", name: "BALTHASAR-2", role: "MOTHER", state: "accepted" },
      { id: "melchior", name: "MELCHIOR-1", role: "SCIENTIST", state: "accepted" },
      { id: "casper", name: "CASPER-3", role: "WOMAN", state: "accepted" },
    ],
    showAlertBanner: false,
    showAlertFlash: false,
    alertFlashWord: "STANDBY",
  },
  {
    id: "pattern-blue",
    actCode: "ACT II",
    label: "PATTERN BLUE",
    jpLabel: "弐・使徒襲来",
    headline: "BLOOD TYPE: BLUE CONFIRMED // 14TH ANGEL APPROACHING",
    briefing: "Spectral analyzer confirms 99.84% hostile Angel signature above GeoFront perimeter.",
    tone: "warning",
    syncScenario: "drift",
    hexMode: "neutralizing",
    hexStrength: 66,
    wavePhase: 29,
    bloodPattern: "blue",
    bloodMatch: 99.84,
    plugDepth: -48.6,
    bpm: 98,
    syncRate: "86.2",
    syncDelta: "+7.8%",
    coreOutput: "74",
    connectorSeq: "seating",
    countdownTempo: "normal",
    topoPreset: "caldera",
    reticleMode: "tracking",
    limiterReleased: 1,
    triad: [
      { id: "balthasar", name: "BALTHASAR-2", role: "MOTHER", state: "computing" },
      { id: "melchior", name: "MELCHIOR-1", role: "SCIENTIST", state: "accepted" },
      { id: "casper", name: "CASPER-3", role: "WOMAN", state: "computing" },
    ],
    showAlertBanner: true,
    showAlertFlash: false,
    alertFlashWord: "PATTERN BLUE",
  },
  {
    id: "yashima",
    actCode: "ACT III",
    label: "SHOOT MODE",
    jpLabel: "参・ヤシマ射撃",
    headline: "POSITRON OPTICS ARMED // 180 GW CAPACITOR SURGE",
    briefing: "All-Japan grid routed into Futago-yama optics. Optical reticle locked in SHOOT MODE.",
    tone: "accent",
    syncScenario: "drift",
    hexMode: "neutralizing",
    hexStrength: 54,
    wavePhase: 46,
    bloodPattern: "orange",
    bloodMatch: 94.2,
    plugDepth: -88.0,
    bpm: 122,
    syncRate: "94.8",
    syncDelta: "+16.4%",
    coreOutput: "94",
    connectorSeq: "seating",
    countdownTempo: "racing",
    topoPreset: "ridge",
    reticleMode: "shoot",
    limiterReleased: 3,
    triad: [
      { id: "balthasar", name: "BALTHASAR-2", role: "MOTHER", state: "accepted" },
      { id: "melchior", name: "MELCHIOR-1", role: "SCIENTIST", state: "accepted" },
      { id: "casper", name: "CASPER-3", role: "WOMAN", state: "rejected" },
    ],
    showAlertBanner: true,
    showAlertFlash: false,
    alertFlashWord: "POSITRON CHARGE",
  },
  {
    id: "code-666",
    actCode: "ACT IV",
    label: "CODE 666",
    jpLabel: "肆・防壁六六六",
    headline: "MAGI INTRUSION DETECTED // TYPE-666 FIREWALL ENGAGED",
    briefing: "External MAGI nodes assaulting Tokyo-3. A.T. Field integrity collapsing. Phase channels tangling.",
    tone: "alert",
    syncScenario: "perturbation",
    hexMode: "breaching",
    hexStrength: 28,
    wavePhase: 62,
    bloodPattern: "red",
    bloodMatch: 99.12,
    plugDepth: -132.4,
    bpm: 146,
    syncRate: "39.1",
    syncDelta: "-47.1%",
    coreOutput: "98",
    connectorSeq: "severing",
    countdownTempo: "danger",
    topoPreset: "ridge",
    reticleMode: "shoot",
    limiterReleased: 5,
    triad: [
      { id: "balthasar", name: "BALTHASAR-2", role: "MOTHER", state: "rejected" },
      { id: "melchior", name: "MELCHIOR-1", role: "SCIENTIST", state: "breached" },
      { id: "casper", name: "CASPER-3", role: "WOMAN", state: "computing" },
    ],
    showAlertBanner: true,
    showAlertFlash: true,
    alertFlashWord: "CODE 666 BREACH",
  },
  {
    id: "berserk",
    actCode: "ACT V",
    label: "BERSERK 400%",
    jpLabel: "伍・暴走四百%",
    headline: "UNIT-01 AWAKENED // ALL LIMITERS SEVERED (SYNC 400.0%)",
    briefing: "Internal battery exhausted. Ego border dissolving past -168m as organic Berserk contamination spreads.",
    tone: "alert",
    syncScenario: "berserk",
    hexMode: "spreading",
    hexStrength: 100,
    wavePhase: 84,
    bloodPattern: "red",
    bloodMatch: 100.0,
    plugDepth: -168.4,
    bpm: 168,
    syncRate: "400.0",
    syncDelta: "OVERFLOW",
    coreOutput: "100",
    connectorSeq: "severing",
    countdownTempo: "danger",
    topoPreset: "geofront",
    reticleMode: "shoot",
    limiterReleased: 6,
    triad: [
      { id: "balthasar", name: "BALTHASAR-2", role: "MOTHER", state: "breached" },
      { id: "melchior", name: "MELCHIOR-1", role: "SCIENTIST", state: "rejected" },
      { id: "casper", name: "CASPER-3", role: "WOMAN", state: "breached" },
    ],
    showAlertBanner: true,
    showAlertFlash: true,
    alertFlashWord: "BERSERK DRIVE 400%",
  },
];

export default function ControlRoomOverviewPage() {
  const { theme, setTheme, fx, setFx, playSfx } = useNervShell();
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

  const [actIndex, setActIndex] = useState<number>(1); // Start immediately on dramatic ACT II: PATTERN BLUE!
  const [autoPlay, setAutoPlay] = useState(false);
  const [theaterTab, setTheaterTab] = useState<"tv" | "rebuild">("tv");
  const [hexOverride, setHexOverride] = useState<HexFieldMode | null>(null);
  const [waveOverride, setWaveOverride] = useState<number | null>(null);
  const [topoOverride, setTopoOverride] = useState<TopoTerrainPreset | null>(null);
  const [sysMapMode, setSysMapMode] = useState<"triad" | "fleet">("triad");
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const act = EPISODE_ACTS[actIndex] ?? EPISODE_ACTS[1]!;
  const activeHexMode = hexOverride ?? act.hexMode;
  const activeWavePhase = waveOverride ?? act.wavePhase;
  const activeTopo = topoOverride ?? act.topoPreset;
  const activeProfile = POST_THEME_PROFILES[theme];
  const effBloom = overrides.bloom ?? activeProfile.bloomIntensity;
  const effGrain = overrides.grain ?? activeProfile.grainIntensity;
  const effVignette = overrides.vignette ?? activeProfile.vignetteIntensity;
  const effCrt = overrides.crt ?? activeProfile.crtStrength;

  const selectAct = (nextIdx: number, notify = true) => {
    const safe = ((nextIdx % EPISODE_ACTS.length) + EPISODE_ACTS.length) % EPISODE_ACTS.length;
    const nextAct = EPISODE_ACTS[safe]!;
    setActIndex(safe);
    setHexOverride(null);
    setWaveOverride(null);
    setTopoOverride(null);
    setBannerDismissed(false);
    playSfx(nextAct.tone === "alert" ? "breach" : nextAct.tone === "warning" ? "alert" : "confirm");
    if (notify) {
      toast.add({
        title: `${nextAct.actCode} // ${nextAct.label}`,
        description: nextAct.headline,
        tone: nextAct.tone,
      });
    }
  };

  // Live Episode Crisis Auto-Escalation Sequencer
  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setActIndex((prev) => {
        const next = prev + 1;
        if (next >= EPISODE_ACTS.length) {
          setAutoPlay(false);
          return prev;
        }
        setHexOverride(null);
        setWaveOverride(null);
        setTopoOverride(null);
        setBannerDismissed(false);
        const nextAct = EPISODE_ACTS[next]!;
        playSfx(nextAct.tone === "alert" ? "breach" : "alert");
        return next;
      });
    }, 5200);
    return () => window.clearInterval(timer);
  }, [autoPlay, playSfx]);

  const startCrisisSequence = () => {
    if (autoPlay) {
      setAutoPlay(false);
      playSfx("cut");
      return;
    }
    selectAct(0, false);
    setAutoPlay(true);
    toast.add({
      title: "EPISODE 19 CRISIS SEQUENCE ENGAGED",
      description: "Escalating automatically from ACT I (Standby) through ACT V (Berserk 400%).",
      tone: "warning",
    });
  };

  return (
    <div className="site-stack">
      {/* CINEMATIC EPISODE BROADCAST COMMAND BAR */}
      <section className="site-episode-bar nerv-bracketed" data-tone={act.tone}>
        <div className="site-row-between">
          <div className="site-stack-sm">
            <div className="site-row">
              <Badge tone={act.tone} variant="solid">
                {act.actCode} · {act.jpLabel}
              </Badge>
              <Badge tone={beatHigh ? "accent" : "neutral"} variant="outline">
                CLOCK #{String(beatIndex).padStart(4, "0")}
              </Badge>
              <span className="site-page-kicker" style={{ margin: 0 }}>
                EPISODE 19 // CENTRAL DOGMA · 80+ INSTRUMENTS · 5 VISUAL WORLDS
              </span>
            </div>
            <h1 className="site-episode-headline">{act.headline}</h1>
            <p className="site-page-desc" style={{ maxWidth: "74ch" }}>
              {act.briefing}
            </p>
          </div>

          <div className="site-stack-sm" style={{ alignItems: "flex-end" }}>
            <div className="site-row">
              <Button
                size="md"
                variant={autoPlay ? "outline" : "primary"}
                onClick={startCrisisSequence}
              >
                {autoPlay ? "■ HOLD CRISIS SEQUENCE" : "▶ SIMULATE EPISODE CRISIS"}
              </Button>
              <Button
                size="md"
                variant="danger"
                onClick={() => {
                  selectAct(4, false);
                  triggerEmergency();
                }}
              >
                ▲ FULLSCREEN TAKEOVER
              </Button>
            </div>
            <div className="site-row">
              <Link href="/components/" className="nerv-btn nerv-pressable" data-variant="outline" data-size="sm" style={{ textDecoration: "none" }}>
                80 COMPONENTS
              </Link>
              <Link href="/examples/" className="nerv-btn nerv-pressable" data-variant="outline" data-size="sm" style={{ textDecoration: "none" }}>
                15 EXAMPLES
              </Link>
              <Link href="/blocks/" className="nerv-btn nerv-pressable" data-variant="ghost" data-size="sm" style={{ textDecoration: "none" }}>
                7 BLOCKS
              </Link>
              <Link href="/typeset/" className="nerv-btn nerv-pressable" data-variant="ghost" data-size="sm" style={{ textDecoration: "none" }}>
                TYPESET
              </Link>
              <Link href="/docs/installation/" className="nerv-btn nerv-pressable" data-variant="ghost" data-size="sm" style={{ textDecoration: "none" }}>
                DOCS
              </Link>
            </div>
          </div>
        </div>

        {/* Interactive 5-Act Episode Progression Rail */}
        <div className="site-act-rail" role="tablist" aria-label="Episode crisis act">
          {EPISODE_ACTS.map((item, idx) => {
            const isCurrent = idx === actIndex;
            const isPassed = idx < actIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                data-active={isCurrent}
                data-passed={isPassed}
                data-tone={item.tone}
                className="site-act-btn nerv-pressable-wide"
                onClick={() => {
                  setAutoPlay(false);
                  selectAct(idx);
                }}
              >
                <span className="site-act-code">{item.actCode}</span>
                <strong className="site-act-name">{item.label}</strong>
                <span className="site-act-jp">{item.jpLabel}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* CRISIS ALERT MARQUEE & BANNER (ACTIVATED BY EPISODE ACT) */}
      {act.showAlertFlash && (
        <AlertFlash
          word={act.alertFlashWord}
          jpPlate={act.jpLabel}
          variant={act.id === "berserk" ? "danger" : "emergency"}
          rateHz={1.5}
        />
      )}

      {act.showAlertBanner && !bannerDismissed && (
        <EmergencyBanner
          tone={act.tone === "warning" ? "warning" : "alert"}
          code={act.actCode}
          title={act.headline}
          subtitle={act.briefing}
          action={
            <Button size="sm" variant="danger" onClick={triggerEmergency}>
              ENGAGE HONEYCOMB TAKEOVER
            </Button>
          }
          onDismiss={() => setBannerDismissed(true)}
        />
      )}

      {/* VISUAL CROWN JEWELS ABOVE THE FOLD: A.T. FIELD MONITOR + 3D PHASE HARMONICS */}
      <section className="site-grid-2">
        <Card
          title="A.T. FIELD MONITOR // 絶対領域"
          subtitle="Hover for phosphor trails · Click to inject shockwaves or Berserk contamination nuclei"
          headerAction={
            <SegmentedControl
              ariaLabel="A.T. Field monitor mode"
              value={activeHexMode}
              onValueChange={(v) => setHexOverride(v as HexFieldMode)}
              options={[
                { value: "holding", label: "HOLD" },
                { value: "neutralizing", label: "NEUT" },
                { value: "breaching", label: "BREACH" },
                { value: "spreading", label: "BERSERK" },
              ]}
            />
          }
        >
          <HexField mode={activeHexMode} strength={act.hexStrength} height={320} />
        </Card>

        <Card
          title="PHASE HARMONICS // 同調波形"
          subtitle={`Δφ = +${activeWavePhase}° · Multi-strand 3D ribbon + cross-section ellipses · Hover & click`}
          headerAction={
            <SegmentedControl
              ariaLabel="Phase harmonics preset"
              value={String(activeWavePhase)}
              onValueChange={(v) => setWaveOverride(Number(v))}
              options={[
                { value: "8", label: "8°" },
                { value: "29", label: "29°" },
                { value: "62", label: "62°" },
                { value: "84", label: "84°" },
              ]}
            />
          }
        >
          <Waveform phaseOffsetDeg={activeWavePhase} showHeader={false} height={320} />
        </Card>
      </section>

      {/* LIVE EPISODE TELEMETRY STRIP */}
      <section className="site-grid-4">
        <StatTile
          label="SYNCHRO RATIO"
          jpLabel="同調率"
          value={act.syncRate}
          unit="%"
          delta={act.syncDelta}
          tone={act.tone}
          caption="A10 NEURAL BUS"
          sparkline={[62, 68, 74, 82, 88, Number(act.syncRate) > 100 ? 100 : Number(act.syncRate)]}
        />
        <StatTile
          label="A.T. INTEGRITY"
          jpLabel="絶対領域"
          value={String(act.hexStrength)}
          unit="%"
          delta={activeHexMode.toUpperCase()}
          tone={act.hexStrength < 40 ? "alert" : act.hexStrength < 70 ? "warning" : "nominal"}
          caption="HEX BARRIER"
          sparkline={[92, 84, 72, 58, 44, act.hexStrength]}
        />
        <StatTile
          label="ENTRY PLUG DEPTH"
          jpLabel="深度計測"
          value={act.plugDepth.toFixed(1)}
          unit="M"
          delta={act.plugDepth <= -120 ? "CONTAMINATION" : "SAFE ZONE"}
          tone={act.plugDepth <= -120 ? "alert" : act.plugDepth <= -60 ? "warning" : "nominal"}
          caption={`HEARTBEAT ${act.bpm} BPM`}
        />
        <StatTile
          label="CORE OUTPUT"
          jpLabel="出力観測"
          value={act.coreOutput}
          unit="GW"
          delta={Number(act.coreOutput) >= 85 ? "OVERLOAD" : "NOMINAL"}
          tone={Number(act.coreOutput) >= 85 ? "alert" : "accent"}
          caption="INTERNAL REACTOR"
        />
      </section>

      {/* PRIMARY LIVING COMMAND THEATER (HIGH-IMPACT VISUALS) */}
      <section className="site-grid-cockpit">
        {/* LEFT COLUMN: Blood Type Spectrum, 3D TopoMap, Plug Depth + Ego Border + ECG, Core Output */}
        <div className="site-stack">
          <PatternSpectrum
            pattern={act.bloodPattern}
            designation={act.id === "berserk" ? "UNIT-01 // AWAKENED" : "ENTITY-14 // ZERUEL"}
            matchPct={act.bloodMatch}
            height={230}
          />

          <Card
            title="3D GEOFRONT PERIMETER // @mdrbx/nerv-ui/3d"
            subtitle="Interactive Three.js wireframe + marching-squares contour isolines reskinned across all 5 worlds"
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
            <TopoMap
              preset={activeTopo}
              height={340}
              zones={[{ id: "z1", x: 0, z: 0, radius: 0.45, tone: act.tone === "alert" ? "alert" : "accent" }]}
              spikes={act.tone === "alert" ? [{ id: "sp1", x: 0.24, z: -0.18, intensity: 1.4, tone: "alert" }] : []}
            />
          </Card>

          <PlugDepthGauge depth={act.plugDepth} bpm={act.bpm} height={285} />

          <div className="site-grid-2">
            <BarChart
              title="CORE OUTPUT"
              jpLabel="出力観測"
              subtitle="1995 cel-mint plate in Original · FUI in Modern"
              metaTags={[
                { label: "SOURCE", value: act.id === "berserk" ? "S² ENGINE" : "INTERNAL", tone: "accent" },
                { label: "HEAT", value: Number(act.coreOutput) >= 85 ? "CRITICAL" : "NOMINAL", tone: Number(act.coreOutput) >= 85 ? "alert" : "nominal" },
              ]}
              threshold={82}
              unit="%"
              data={[
                { label: "01", value: 44 },
                { label: "02", value: 62 },
                { label: "03", value: 76 },
                { label: "04", value: Number(act.coreOutput), tone: Number(act.coreOutput) >= 85 ? "alert" : "accent" },
                { label: "05", value: act.id === "berserk" ? 96 : 68, tone: act.id === "berserk" ? "alert" : "nominal" },
                { label: "06", value: 58 },
              ]}
            />
            <LineChart
              title="PHASE DRIFT MONITOR"
              jpLabel="位相偏差"
              subtitle="Signed axis + automatic breach boxes"
              min={-60}
              max={60}
              threshold={30}
              labels={["T-5", "T-4", "T-3", "T-2", "T-1", "NOW"]}
              series={[
                {
                  id: "eva01",
                  label: "EVA-01",
                  tone: act.tone === "alert" ? "alert" : "nominal",
                  values:
                    act.id === "berserk"
                      ? [6, 22, -38, 52, -48, 56]
                      : act.id === "code-666"
                        ? [4, 16, 36, -28, 42, -36]
                        : [2, 8, -6, 12, -4, 9],
                },
                { id: "ref", label: "REF", tone: "info", values: [0, 2, -2, 1, -1, 0] },
              ]}
            />
          </div>
        </div>

        {/* RIGHT COLUMN: Countdown, MAGI Triad, Shoot Mode Reticle, Surveillance */}
        <div className="site-stack">
          <Countdown
            key={act.id}
            initialSeconds={act.id === "berserk" ? 14 : 300}
            defaultTempo={act.countdownTempo}
          />

          <Card
            title="MAGI TRIAD CONSENSUS // 三賢人"
            headerAction={
              <SegmentedControl
                ariaLabel="System map mode"
                value={sysMapMode}
                onValueChange={(v) => setSysMapMode(v as "triad" | "fleet")}
                options={[
                  { value: "triad", label: "TRIAD" },
                  { value: "fleet", label: "FLEET" },
                ]}
              />
            }
          >
            <SystemMap mode={sysMapMode} triadNodes={act.triad} />
          </Card>

          <TargetingReticle
            mode={act.reticleMode}
            height={250}
            targetLabel={act.reticleMode === "shoot" ? "POSITRON CORE LOCK" : "SECTOR 07 SCAN"}
            readouts={[
              { label: "OUTPUT", value: `${act.coreOutput} GW` },
              { label: "ACT", value: act.actCode },
            ]}
          />

          <SurveillanceWall
            columns={2}
            feeds={[
              { id: "CAM-01", label: "CENTRAL DOGMA", status: "active", visualMode: "wireframe" },
              { id: "CAM-02", label: "PYLON BAY 03", status: act.tone === "alert" ? "warning" : "active", visualMode: "thermal" },
              { id: "CAM-03", label: "GEOFRONT GATE", status: act.id === "code-666" || act.id === "berserk" ? "signal-lost" : "active", visualMode: "radar" },
              { id: "CAM-04", label: "TERMINAL SHAFT", status: "active", visualMode: "lidar" },
            ]}
          />
        </div>
      </section>

      {/* BALANCED LOWER COMMAND DECK: Reactor Gauges / Lockout Stamp + Live MAGI Terminal */}
      <section className="site-grid-2">
        {act.id === "code-666" || act.id === "berserk" ? (
          <StatusStamp
            text="REFUSED"
            subtitle={act.id === "berserk" ? "PILOT CONTROL LOST // 400%" : "MAGI OVERRIDE DENIED"}
            tone="alert"
            repeat
            repeatRows={2}
            repeatCols={3}
            blink
          />
        ) : (
          <Card title="FIELD & REACTOR GAUGES">
            <div className="site-row" style={{ justifyContent: "space-around", height: "100%", alignItems: "center" }}>
              <Gauge value={Number(act.coreOutput)} label="CORE DRAW" unit="%" threshold={85} size={168} />
              <Gauge value={act.hexStrength} label="FIELD CHARGE" unit="%" threshold={35} alertWhen="below" variant="arc" tone="nominal" size={168} />
            </div>
          </Card>
        )}

        <TerminalConsole maxHeight={210} showLineNumbers style={{ height: "100%" }} />
      </section>

      {/* CANON COUNTERMEASURES & REBUILD ARSENAL THEATER */}
      <Card
        title="CANON COUNTERMEASURES & REBUILD ARSENAL // TV 1995 · EoE · 1.11 → 3.0+1.01"
        subtitle="Switch between the original TV/EoE subsystems and Rebuild WILLE / Sealing Pillar instruments"
        headerAction={
          <SegmentedControl
            ariaLabel="Canon arsenal tab"
            value={theaterTab}
            onValueChange={(v) => setTheaterTab(v as "tv" | "rebuild")}
            options={[
              { value: "tv", label: "TV 1995 & EoE SUITE" },
              { value: "rebuild", label: "REBUILD / WILLE SUITE" },
            ]}
          />
        }
      >
        {theaterTab === "tv" ? (
          <div className="site-stack">
            <SyncBlock key={act.syncScenario} scenario={act.syncScenario} channelCount={6} />
            <div className="site-grid-2">
              <DummyOverride mode={act.id === "code-666" ? "firewall-666" : "dummy"} defaultActive={act.tone === "alert"} />
              <HelixMonitor
                syncRatio={Number(act.syncRate)}
                contamination={act.id === "berserk" ? 0.42 : act.id === "code-666" ? 0.25 : 0.08}
                height={250}
              />
            </div>
            <Connectors sequence={act.connectorSeq} />
            <div className="site-grid-2">
              <LaunchSequence />
              <Card title="SEELE AUDIO COUNCIL // SOUND ONLY">
                <div className="nerv-monolith-row">
                  <SeeleMonolith number={1} speaking />
                  <SeeleMonolith number={2} />
                  <SeeleMonolith number={3} speaking={act.tone === "alert"} />
                </div>
              </Card>
            </div>
          </div>
        ) : (
          <div className="site-stack">
            <div className="site-grid-2">
              <WunderHud altitudeM={12400} mach={1.42} height={290} />
              <AntiLBarrier height={290} />
            </div>
            <div className="site-grid-2">
              <SealingGlyphs variant="pillar" sealed pillarCount={4} height={250} />
              <SealingGlyphs variant="ring" title="DSS CHOKER // PRISM" jpLabel="解除不能" sealed height={250} />
            </div>
            <LimiterRelease
              key={`${act.id}-${act.limiterReleased}`}
              protocol={act.id === "berserk" ? "code-777" : "beast"}
              defaultReleasedCount={act.limiterReleased}
            />
          </div>
        )}
      </Card>

      {/* FIVE VISUAL WORLDS INSTANT SWITCHER + CEREMONIAL TITLESCREEN */}
      <section className="site-grid-2">
        <Card title="FIVE BUILT-IN VISUAL WORLDS" subtitle="Click any world to transform every React primitive, Canvas, 3D mesh, and GPU shader live">
          <div className="site-stack-sm">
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
                    <span className="nerv-type-title" style={{ fontSize: "0.9rem", color: isActive ? "var(--nerv-accent)" : "var(--nerv-ink-strong)" }}>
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
        </Card>

        <div className="site-stack">
          <TitleScreen
            template="finale"
            aspect="16/9"
            palette="canonical"
            appearance="glow"
            blocks={[
              { role: "masthead", text: ["NEON", "GENESIS"] },
              { role: "hero", text: "EVANGELION" },
              { role: "label", text: `EPISODE : 19 // ${act.label}` },
              { role: "quote", text: "One system. Five visual worlds." },
            ]}
          />
          <CodeTabs
            title="QUICK INSTALL // @MDRBX/NERV-UI"
            tabs={[
              { id: "npm", label: "npm", code: "npm install @mdrbx/nerv-ui" },
              { id: "shadcn", label: "shadcn CLI (88 items)", code: "npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/nerv-all.json" },
              { id: "skill", label: "Agent Skill", code: "npx skills add https://github.com/mdrbx/nerv-ui --skill nerv-ui" },
            ]}
          />
        </div>
      </section>

      {/* GPU POST-PROCESSING CONTROL DECK + AREA TELEMETRY */}
      <div className="site-grid-2">
        <Card
          title="GPU POST-PROCESSING // @mdrbx/nerv-ui/post"
          subtitle="WebGPU → WebGL2 → Canvas 2D selective bloom, grain, vignette & CRT"
          headerAction={
            <div className="site-row">
              <Badge tone={fx === "gpu" ? "nominal" : "neutral"} variant={fx === "gpu" ? "solid" : "outline"}>
                {fx === "gpu" ? gpuBackend.toUpperCase() : "CSS MODE"}
              </Badge>
              <Button size="sm" variant={fx === "gpu" ? "ghost" : "primary"} onClick={() => setFx(fx === "gpu" ? "css" : "gpu")}>
                {fx === "gpu" ? "CSS" : "GPU"}
              </Button>
            </div>
          }
          footer={
            <>
              <span>EMITTERS: {bloomStats.emitterCount} · OCCLUDERS: {bloomStats.occluderCount}</span>
              <span>PROFILE: {theme.toUpperCase()}</span>
            </>
          }
        >
          <div className="site-stack-sm">
            <Slider label="SELECTIVE BLOOM" value={Math.round(effBloom * 100)} onValueChange={(v) => setOverrides({ ...overrides, bloom: v / 100 })} min={0} max={150} unit="%" />
            <Slider label="FILM GRAIN" value={Math.round(effGrain * 1000)} onValueChange={(v) => setOverrides({ ...overrides, grain: v / 1000 })} min={0} max={200} unit="‰" />
            <Slider label="OPTICAL VIGNETTE" value={Math.round(effVignette * 100)} onValueChange={(v) => setOverrides({ ...overrides, vignette: v / 100 })} min={0} max={100} unit="%" />
            <Slider label="CRT FRINGE" value={Math.round(effCrt * 100)} onValueChange={(v) => setOverrides({ ...overrides, crt: v / 100 })} min={0} max={100} unit="%" />
          </div>
        </Card>

        <AreaChart
          title="MAGI THROUGHPUT & RESERVES"
          jpLabel="帯域推移"
          subtitle="Interactive hover scrubber & curve toggle"
          stacked
          unit=" T/s"
          labels={["00:00", "04:00", "08:00", "12:00", "16:00", "20:00", "24:00"]}
          series={[
            { id: "m1", label: "MELCHIOR", tone: "accent", values: [24, 32, 46, 62, 54, 71, 66] },
            { id: "m2", label: "BALTHASAR", tone: "nominal", values: [18, 26, 30, 42, 38, 48, 52] },
            { id: "m3", label: "CASPER", tone: "info", values: [12, 16, 22, 28, 34, 39, 44] },
          ]}
        />
      </div>

      <Divider label="EXPLORE ALL 80 COMPONENTS · 15 FULL-PAGE EXAMPLES · 7 COPYABLE BLOCKS" />
    </div>
  );
}

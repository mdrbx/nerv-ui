import type { NervTheme } from "@mdrbx/nerv-ui";

export type ExampleGroup = "operations" | "applications";

export interface ExampleTemplateMeta {
  slug: string;
  code: string;
  title: string;
  jpLabel: string;
  group: ExampleGroup;
  recommendedTheme: NervTheme;
  description: string;
  previewSlug: string;
  components: string[];
}

export const EXAMPLE_TEMPLATES: ExampleTemplateMeta[] = [
  // ── NERV / WILLE TACTICAL OPERATIONS (8) ──
  {
    slug: "command-center",
    code: "EX-01",
    title: "Central Dogma Command Center",
    jpLabel: "発令所",
    group: "operations",
    recommendedTheme: "original",
    description: "Complete crisis war-room uniting A.T. Field HexField, 60 fps SyncBlock, Active Time Countdown, and 3D GeoFront TopoMap.",
    previewSlug: "hex-field",
    components: ["HexField", "SyncBlock", "Countdown", "TopoMap", "EmergencyBanner"],
  },
  {
    slug: "operation-yashima",
    code: "EX-02",
    title: "Operation Yashima // Positron Fire Control",
    jpLabel: "ヤシマ作戦",
    group: "operations",
    recommendedTheme: "original",
    description: "Nationwide 180 GW power-grid routing, Positron Rifle SHOOT MODE reticle, core capacitor draw, and firing countdown.",
    previewSlug: "targeting-reticle",
    components: ["TargetingReticle", "BarChart", "LaunchSequence", "Countdown", "PatternSpectrum"],
  },
  {
    slug: "entry-plug",
    code: "EX-03",
    title: "Entry Plug Biometrics & Sync Lab",
    jpLabel: "エントリープラグ",
    group: "operations",
    recommendedTheme: "original",
    description: "Pilot depth ladder (+20 to -∞), Ego Border stability, vertical ECG lifelines, 3D Phase Harmonics ribbon, and A10 DNA helix.",
    previewSlug: "plug-depth-gauge",
    components: ["PlugDepthGauge", "Waveform", "HelixMonitor", "LimiterRelease", "SyncBlock"],
  },
  {
    slug: "magi-intrusion",
    code: "EX-04",
    title: "MAGI Type-666 Intrusion War-Room",
    jpLabel: "防壁展開",
    group: "operations",
    recommendedTheme: "original",
    description: "End of Evangelion 5-MAGI siege: Type-666 firewall defense, Triad consensus slabs, React Flow register cascade, and REFUSED stamp wall.",
    previewSlug: "dummy-override",
    components: ["DummyOverride", "SystemMap", "LogicFlow", "StatusStamp", "TerminalConsole"],
  },
  {
    slug: "wille-wunder",
    code: "EX-05",
    title: "AAA Wunder // WILLE Tactical Bridge",
    jpLabel: "ヴィレ艦橋",
    group: "operations",
    recommendedTheme: "wille",
    description: "Rebuild 3.33 & 3.0+1.01 command deck featuring Spherical AR horizon HUD, Paris 720s Anti-L purification radar, DSS Choker ring, and Code 777.",
    previewSlug: "wunder-hud",
    components: ["WunderHud", "AntiLBarrier", "SealingGlyphs", "LimiterRelease"],
  },
  {
    slug: "surveillance",
    code: "EX-06",
    title: "Optical Surveillance & SEELE Comms",
    jpLabel: "監視・通信網",
    group: "operations",
    recommendedTheme: "original",
    description: "Multi-sensor intercept wall (radar, thermal, lidar, wireframe), SOUND ONLY council monoliths, kinetic AlertFlash, and REPL console.",
    previewSlug: "surveillance-wall",
    components: ["SurveillanceWall", "SeeleMonolith", "AlertFlash", "MonitorOverlay", "TerminalConsole"],
  },
  {
    slug: "pilots",
    code: "EX-07",
    title: "Pilot & Evangelion Unit Dossiers",
    jpLabel: "操縦者記録",
    group: "operations",
    recommendedTheme: "blueprint",
    description: "Archival operator profiles with clearance badges, plug assignments, neural sync meters, phase status stacks, and A10 helix diagnostics.",
    previewSlug: "unit-dossier",
    components: ["UnitDossier", "PhaseStatusStack", "HelixMonitor", "StatusStamp"],
  },
  {
    slug: "realtime",
    code: "EX-08",
    title: "Real-Time Signal & Telemetry Harness",
    jpLabel: "実時間計測",
    group: "operations",
    recommendedTheme: "modern",
    description: "High-frequency laboratory uniting SyncBlock physics, multi-strand 3D Waveform, Blood Type spectral analyzer, and multi-row Connectors.",
    previewSlug: "waveform",
    components: ["Waveform", "PatternSpectrum", "SyncBlock", "Connectors", "LineChart"],
  },

  // ── PRODUCTION APPLICATION TEMPLATES (7) ──
  {
    slug: "saas-agents",
    code: "EX-09",
    title: "AI Agent Fleet & SaaS Operations",
    jpLabel: "自律群制御",
    group: "applications",
    recommendedTheme: "modern",
    description: "Autonomous AI fleet topology with inter-tier buses, token AreaChart, utilization gauges, radial workload split, and virtualized DataGrid.",
    previewSlug: "system-map",
    components: ["SystemMap", "AreaChart", "Gauge", "PieChart", "DataGrid"],
  },
  {
    slug: "auth-clearance",
    code: "EX-10",
    title: "Zero-Trust Auth & Operator Enrollment",
    jpLabel: "認証端末",
    group: "applications",
    recommendedTheme: "modern",
    description: "Multi-step clearance verification terminal with Login & Enrollment tabs, Base UI validation, ClassifiedOverlay, and SealingGlyphs border.",
    previewSlug: "classified-overlay",
    components: ["Input", "Tabs", "Stepper", "ClassifiedOverlay", "SealingGlyphs"],
  },
  {
    slug: "payload-vault",
    code: "EX-11",
    title: "Encrypted File Vault & Asset Inventory",
    jpLabel: "機密保管庫",
    group: "applications",
    recommendedTheme: "mono",
    description: "Payload dropzone with accept/maxSizeBytes enforcement, sortable inventory DataGrid, quarantine veil, and transfer progress.",
    previewSlug: "file-upload",
    components: ["FileUpload", "DataGrid", "ClassifiedOverlay", "Progress", "Badge"],
  },
  {
    slug: "incident-report",
    code: "EX-12",
    title: "Post-Incident Telemetry Report",
    jpLabel: "事象報告書",
    group: "applications",
    recommendedTheme: "blueprint",
    description: "Daylight archival briefing pairing editorial typography with Core Output BarChart, signed LineChart, Blood Type spectrum, and approval stamps.",
    previewSlug: "bar-chart",
    components: ["BarChart", "LineChart", "PatternSpectrum", "StatusStamp", "Divider"],
  },
  {
    slug: "mission-form",
    code: "EX-13",
    title: "Mission Configuration & Settings Console",
    jpLabel: "構成入力",
    group: "applications",
    recommendedTheme: "modern",
    description: "Complete accessible Base UI settings form covering Input, Textarea, Select, Combobox, Checkbox, Switch, RadioGroup, Slider, and FAQ Accordion.",
    previewSlug: "slider",
    components: ["Input", "Select", "Combobox", "Slider", "Switch", "Accordion"],
  },
  {
    slug: "episode-splash",
    code: "EX-14",
    title: "Ceremonial Landing & Episode Splash",
    jpLabel: "導入画面",
    group: "applications",
    recommendedTheme: "original",
    description: "Broadcast-grade product launch stage pairing a Matisse-EB TitleScreen, launch sequence onboarding, 5-world selector, and feature monoliths.",
    previewSlug: "title-screen",
    components: ["TitleScreen", "LaunchSequence", "Card", "Button", "Badge"],
  },
  {
    slug: "system-states",
    code: "EX-15",
    title: "Empty, Degraded, Lockout & 404/500 States",
    jpLabel: "異常状態",
    group: "applications",
    recommendedTheme: "original",
    description: "Production resilience kit: REFUSED lockout wall, Dummy System override state, skeleton loading bay, emergency banners, and recovery CTA.",
    previewSlug: "status-stamp",
    components: ["StatusStamp", "DummyOverride", "EmergencyBanner", "Skeleton", "Button"],
  },
];

export function getExampleTemplate(slug: string): ExampleTemplateMeta | undefined {
  return EXAMPLE_TEMPLATES.find((e) => e.slug === slug);
}

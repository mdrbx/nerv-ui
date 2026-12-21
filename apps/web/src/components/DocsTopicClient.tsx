"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  NERV_BEAT_MS,
  NERV_MAX_FLASH_HZ,
  NERV_SFX_CUES,
  NERV_THEMES,
  NERV_THEME_META,
  useNervBeat,
  useNervShell,
  type NervSfxCue,
} from "@mdrbx/nerv-ui";
import { POST_THEME_PROFILES } from "@mdrbx/nerv-ui/post";
import { CodeTabs } from "./CodeTabs";
import { DocsShell } from "./DocsShell";

const V1_TO_V2_ROWS = [
  ["ThemeProvider", "NervShell", "Unified scoped root managing theme, density, FX, SFX, persistence, and runtime `tokens` overrides."],
  ["InputField", "Input", "Native useId label association + CSS // prefix + aria-invalid."],
  ["SelectMenu", "Select", "Powered by @base-ui/react/select + NervPortalScope."],
  ["Toggle", "Switch", "Powered by @base-ui/react/switch with keyboard focus."],
  ["NavigationTabs", "Tabs", "Powered by @base-ui/react/tabs with arrow-key navigation."],
  ["AccordionItem", "Accordion items={...}", "Declarative `items: AccordionItemDef[]` API powered by @base-ui/react/accordion."],
  ["SystemDialog", "Dialog / AlertDialog", "Split into general modal Dialog and destructive AlertDialog on Base UI."],
  ["ToastContainer / useToast", "NervToastProvider / useNervToast", "Accessible Base UI Toast live region with scoped portal."],
  ["ClassifiedOverlay (isUnlocked / text)", "ClassifiedOverlay (locked / classification)", "Boolean inverted (`isUnlocked` -> `locked`) and label renamed (`text` -> `classification`)."],
  ["Badge (label / size)", "Badge (children / variant / showGlyph)", "Children-first content with deterministic non-color shape glyphs for Mono & Blueprint."],
  ["Card (eyebrow / hud / video)", "Card (variant: chassis|telemetry|monolith|vote|episode)", "Five structural variants plus `bracketed` corner rails across all 5 themes."],
  ["EmergencyBanner (severity / text)", "EmergencyBanner (tone / title / subtitle)", "Unified semantic tones (`alert|warning|info|nominal`) with animated hazard bands."],
  ["SyncProgressBar", "Progress / Meter", "Split into Base UI Progress (determinate/indeterminate) and semantic Meter."],
  ["GradientStatusBar / PhaseStatusStack", "GradientStatusBar / PhaseStatusStack v2", "Zones use `{ id, label, weight, tone }`. Phase items use `{ id, label, value, status, readout }`."],
  ["DataGrid (data / int / float)", "DataGrid (rows / number / date)", "Upgraded with `searchable`, `selectable`, `virtualized`, `getRowStatus`, and `aria-sort`."],
  ["SegmentDisplay", "SevenSegment", "Pure beveled SVG 7-segment digits with ghost segments & halation."],
  ["CountdownTimer", "Countdown", "Shared-clock rAF 7-segment timer with INTERNAL/EXTERNAL power plates & tempo controls."],
  ["SyncRatioChart", "SyncBlock / Waveform / LineChart", "Upgraded to 60 fps SyncModel physics + multi-strand 3D Waveform + PhasePlot + Scope + OffsetStrips."],
  ["HexGridBackground", "HexField", "Interactive high-DPI Canvas A.T. Field with 5 modes, hover trails & Berserk contamination."],
  ["PatternAlert / CameraOverlayPlate", "PatternSpectrum / AlertFlash / EmergencyTakeover", "Blood Type spectral analyzer + camera plaque, WCAG-clamped marquee, and honeycomb takeover."],
  ["MagiSystemPanel", "SystemMap + LogicFlow", "Triad consensus slabs with scrolling hex + Agent Fleet topology + React Flow intrusion graph."],
  ["SurveillanceGrid", "SurveillanceWall", "Procedural multi-feed Canvas wall with per-feed modes and click-to-focus zoom."],
  ["TerminalDisplay", "TerminalConsole", "Interactive REPL + history plus optional `typewriter` streaming mode."],
  ["PilotCard", "UnitDossier", "Operator & unit dossier card with `imageUrl`, per-field tones, sync meter, and clearance plate."],
  ["SeeleMonolith (id / isSpeaking)", "SeeleMonolith (number / speaking)", "60 fps voice-cadence acoustic equalizer monolith with `number` and `speaking` props."],
  ["StatusStamp (rotation)", "StatusStamp (rotateDeg / repeat)", "Supports both single angled stamps and repeating tiled `REFUSED` walls."],
  ["TargetingContainer", "Card + MonitorOverlay", "Composes structural Card chassis with density-aware optical HUD overlay."],
  ['color="orange|cyan|green|red"', 'tone="accent|info|nominal|alert"', "Theme-agnostic semantic tones across all 5 visual worlds."],
  ["v1 CSS utilities (.hazard-stripes, nerv-text-shadow-*)", ".nerv-shell scoped (.nerv-hazard-tape, .nerv-glow-*, .nerv-blink)", "All utility classes and keyframes strictly scoped under `.nerv-shell`."],
  ["framer-motion (required peer)", "REMOVED (0 motion peer)", "Replaced by CSS transitions + unified 500 ms rAF NervClock."],
  ["@mdrbx/nerv-ui/tailwind.preset", "REMOVED (0 Tailwind dep)", "Replaced by standalone 100%-scoped @mdrbx/nerv-ui/styles.css."],
];

const SWATCH_TOKENS = [
  "--nerv-bg",
  "--nerv-surface",
  "--nerv-surface-2",
  "--nerv-border",
  "--nerv-accent",
  "--nerv-nominal",
  "--nerv-warning",
  "--nerv-alert",
  "--nerv-info",
  "--nerv-harmonic",
  "--nerv-ink",
];

export function DocsTopicClient({ slug }: { slug: string }) {
  const { theme, setTheme, sfxEnabled, setSfxEnabled, playSfx } = useNervShell();
  const { beatIndex, beatHigh } = useNervBeat(true);
  const [lastCue, setLastCue] = useState("--");

  const fireCue = (cue: NervSfxCue) => {
    if (!sfxEnabled) setSfxEnabled(true);
    setTimeout(() => playSfx(cue), 0);
    setLastCue(cue.toUpperCase());
  };

  if (slug === "installation") {
    return (
      <DocsShell>
        <header className="site-page-header nerv-bracketed">
          <span className="site-page-kicker">DOCS 01 // SETUP &amp; INTEGRATIONS</span>
          <h1 className="site-page-title">INSTALLATION</h1>
          <p className="site-page-desc">
            No Tailwind CSS configuration, Framer Motion dependency, or custom shader loader
            required. Install the npm package or pull source directly via the shadcn CLI.
          </p>
        </header>

        <CodeTabs
          title="PACKAGE INSTALLATION"
          tabs={[
            { id: "core", label: "Core Only", code: "npm install @mdrbx/nerv-ui" },
            { id: "all", label: "With Optional 3D + Flow", code: "npm install @mdrbx/nerv-ui three @xyflow/react" },
            { id: "shadcn", label: "shadcn Registry", code: "npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/nerv-ui.json\nnpx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/nerv-sync-block.json" },
          ]}
        />

        <CodeTabs
          title="NEXT.JS APP ROUTER (ZERO-FOUC SSR SETUP)"
          tabs={[
            {
              id: "layout",
              label: "app/layout.tsx",
              code: `import Script from "next/script";
import { getNervThemeInitScript } from "@mdrbx/nerv-ui/server";
import "@mdrbx/nerv-ui/styles.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Script id="nerv-theme-init" strategy="beforeInteractive">
          {getNervThemeInitScript({ storageKey: "nerv-app", defaultTheme: "original" })}
        </Script>
        {children}
      </body>
    </html>
  );
}`,
            },
            {
              id: "vite",
              label: "Vite / SPA main.tsx",
              code: `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { NervShell, NervToastProvider, NervTooltipProvider } from "@mdrbx/nerv-ui";
import "@mdrbx/nerv-ui/styles.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <NervShell defaultTheme="original" persistKey="nerv-spa" grid scanlines fxShortcut>
      <NervTooltipProvider>
        <NervToastProvider>
          <App />
        </NervToastProvider>
      </NervTooltipProvider>
    </NervShell>
  </StrictMode>
);`,
            },
          ]}
        />

        <Card title="STRICT CSS SCOPING GUARANTEE (.nerv-shell)">
          <div className="site-stack-sm">
            <p style={{ margin: 0, fontSize: "var(--nerv-text-sm)", color: "var(--nerv-ink-muted)" }}>
              Every single CSS selector in <code>@mdrbx/nerv-ui/styles.css</code> is verified by an
              automated scoping test suite to begin with <code>.nerv-shell</code>. Portaled overlays
              (Dialog, Select, Popover, Tooltip, Toast) mount inside <code>&lt;NervPortalScope&gt;</code>{" "}
              so your host application styles remain untouched.
            </p>
            <div className="site-host-proof">
              <strong>Host Chrome Proof (outside .nerv-shell tokens):</strong>
              <span>Rounded white host UI coexists cleanly next to NERV-UI consoles.</span>
            </div>
          </div>
        </Card>
      </DocsShell>
    );
  }

  if (slug === "theming") {
    return (
      <DocsShell>
        <header className="site-page-header nerv-bracketed">
          <span className="site-page-kicker">DOCS 02 // FIVE VISUAL WORLDS</span>
          <h1 className="site-page-title">THEMING &amp; TOKENS</h1>
          <p className="site-page-desc">
            Every React component, SVG chart, Canvas oscilloscope, Three.js terrain mesh, and GPU
            shader reads from one unified semantic token vocabulary. Switch themes live below.
          </p>
          <div className="site-row">
            {NERV_THEMES.map((t) => (
              <Button
                key={t}
                size="sm"
                variant={theme === t ? "primary" : "ghost"}
                onClick={() => setTheme(t)}
              >
                {NERV_THEME_META[t].jpLabel} · {NERV_THEME_META[t].label}
              </Button>
            ))}
          </div>
        </header>

        <Card title={`LIVE SEMANTIC SWATCHES // ${NERV_THEME_META[theme].label.toUpperCase()}`}>
          <div className="site-swatches">
            {SWATCH_TOKENS.map((token) => (
              <div key={token} className="site-swatch">
                <div className="site-swatch-chip" style={{ background: `var(${token})` }} />
                <span className="nerv-type-mono" style={{ fontSize: "0.68rem", color: "var(--nerv-ink-muted)" }}>
                  {token}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <CodeTabs
          title="CUSTOM 6TH THEME IN 15 LINES OF CSS"
          tabs={[
            {
              id: "css",
              label: "custom-theme.css",
              code: `.nerv-shell[data-theme="arctic"] {
  --nerv-bg: #050a0f;
  --nerv-bg-elevated: #09131c;
  --nerv-surface: #0c1926;
  --nerv-surface-2: #112233;
  --nerv-border: #254b6e;
  --nerv-accent: #38bdf8;
  --nerv-accent-ink: #04101a;
  --nerv-nominal: #34d399;
  --nerv-warning: #fbbf24;
  --nerv-alert: #fb7185;
  --nerv-ink: #e2f1ff;
  --nerv-ink-strong: #ffffff;
}`,
            },
            {
              id: "skins",
              label: "Canvas / 3D Skin API",
              code: `import { getNervCanvasSkin, useNervSkin } from "@mdrbx/nerv-ui";

function CustomCanvasInstrument() {
  const skin = useNervSkin(); // updates live when theme switches
  // skin.background, skin.accent, skin.nominal, skin.alert, skin.grid, skin.glowBlur
}`,
            },
          ]}
        />
      </DocsShell>
    );
  }

  if (slug === "motion-and-sound") {
    return (
      <DocsShell>
        <header className="site-page-header nerv-bracketed">
          <span className="site-page-kicker">DOCS 03 // UNIFIED CLOCK &amp; PROCEDURAL WEB AUDIO</span>
          <h1 className="site-page-title">MOTION &amp; SOUND</h1>
          <p className="site-page-desc">
            Every animated instrument subscribes to a single shared <code>requestAnimationFrame</code>{" "}
            clock locked to a {NERV_BEAT_MS} ms visual beat (2 Hz). Strobe rates are hard-clamped to{" "}
            {NERV_MAX_FLASH_HZ} Hz (WCAG 2.3.1), and procedural Web Audio SFX require zero MP3/WAV assets.
          </p>
        </header>

        <Card
          title="INTERACTIVE WEB AUDIO SYNTHESIZER // 8 ZERO-ASSET CUES"
          subtitle="SFX starts muted by default and unlocks cleanly on first operator gesture"
          headerAction={
            <div className="site-row">
              <Badge tone={beatHigh ? "accent" : "neutral"} variant={beatHigh ? "solid" : "outline"}>
                BEAT #{String(beatIndex).padStart(4, "0")}
              </Badge>
              <Badge variant="subtle">LAST: {lastCue}</Badge>
            </div>
          }
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(135px, 1fr))", gap: "var(--nerv-space-2)" }}>
            {NERV_SFX_CUES.map((cue, idx) => (
              <Button key={cue} variant="outline" onClick={() => fireCue(cue)}>
                0{idx + 1} · {cue.toUpperCase()}
              </Button>
            ))}
          </div>
        </Card>

        <CodeTabs
          title="SHARED CLOCK & WCAG CLAMP API"
          tabs={[
            {
              id: "clock",
              label: "Clock Hooks",
              code: `import { subscribeNervClock, useNervBeat, clampFlashHz } from "@mdrbx/nerv-ui";

// 2 Hz discrete React beat (never re-renders at 60 fps)
const { beatIndex, beatHigh } = useNervBeat(true);

// High-frequency 60 fps Canvas loop (zero React re-renders)
useEffect(() => subscribeNervClock((frame) => {
  drawFrame(frame.nowMs, frame.deltaMs, frame.beatPhase);
}), []);

// Hard WCAG 2.3.1 photosensitivity guard -> always <= 3 Hz
const safeHz = clampFlashHz(requestedHz);`,
            },
            {
              id: "sfx",
              label: "Web Audio SFX",
              code: `import { useNervSfx, setNervSfxVolume } from "@mdrbx/nerv-ui";

const { enabled, setEnabled, play } = useNervSfx();
setNervSfxVolume(0.25);
play("confirm"); // click | select | confirm | cut | tick | alert | breach | lockOn`,
            },
          ]}
        />
      </DocsShell>
    );
  }

  if (slug === "post-processing") {
    return (
      <DocsShell>
        <header className="site-page-header nerv-bracketed">
          <span className="site-page-kicker">DOCS 04 // @MDRBX/NERV-UI/POST</span>
          <h1 className="site-page-title">GPU POST-PROCESSING</h1>
          <p className="site-page-desc">
            Optional full-viewport optical finishing layer with automatic 3-tier cascade:{" "}
            <strong>WebGPU (WGSL) → WebGL2 (GLSL ES 3.00) → Canvas 2D</strong>. Zero external
            dependencies and zero custom Webpack/Turbopack shader loader configuration.
          </p>
        </header>

        <Card title="PER-THEME OPTICAL PROFILES (POST_THEME_PROFILES)">
          <div className="site-table-wrap">
            <table className="site-table">
              <thead>
                <tr>
                  <th>THEME</th>
                  <th>BLOOM</th>
                  <th>FILM GRAIN</th>
                  <th>VIGNETTE</th>
                  <th>CRT FRINGE</th>
                  <th>MODE</th>
                </tr>
              </thead>
              <tbody>
                {NERV_THEMES.map((t) => {
                  const p = POST_THEME_PROFILES[t];
                  return (
                    <tr key={t}>
                      <td style={{ color: "var(--nerv-accent)", fontWeight: 700 }}>{t.toUpperCase()}</td>
                      <td>{Math.round(p.bloomIntensity * 100)}%</td>
                      <td>{(p.grainIntensity * 1000).toFixed(0)}‰</td>
                      <td>{Math.round(p.vignetteIntensity * 100)}%</td>
                      <td>{Math.round(p.crtStrength * 100)}%</td>
                      <td>{p.lightMode ? "LIGHT" : "DARK"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="SELECTIVE DOM BLOOM DATA ATTRIBUTES">
          <div className="site-table-wrap">
            <table className="site-table">
              <thead>
                <tr>
                  <th>ATTRIBUTE</th>
                  <th>BEHAVIOR</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ color: "var(--nerv-accent)" }}>data-bloom=&quot;box&quot; | &quot;text&quot; | &quot;box text&quot;</td>
                  <td>Marks an element or live &lt;canvas&gt; as a selective phosphor bloom emitter.</td>
                </tr>
                <tr>
                  <td style={{ color: "var(--nerv-accent)" }}>data-bloom-skip</td>
                  <td>Punches an inner region out of the bloom buffer so dense text remains razor sharp.</td>
                </tr>
                <tr>
                  <td style={{ color: "var(--nerv-accent)" }}>data-bloom-occlude</td>
                  <td>Used on sticky headers/footers so background bloom never bleeds through fixed chrome.</td>
                </tr>
                <tr>
                  <td style={{ color: "var(--nerv-accent)" }}>data-bloom-cover</td>
                  <td>Used on full-viewport takeovers (e.g. EmergencyTakeover) to isolate bloom exclusively to the cover subtree.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>

        <CodeTabs
          title="MOUNTING NERVPOSTLAYER"
          tabs={[
            {
              id: "tsx",
              label: "App.tsx",
              code: `import { NervShell } from "@mdrbx/nerv-ui";
import { NervPostLayer } from "@mdrbx/nerv-ui/post";

export function App({ children }: { children: React.ReactNode }) {
  return (
    <NervShell defaultTheme="modern" defaultFx="gpu" fxShortcut>
      <NervPostLayer onBackendReady={(backend) => console.log("Active:", backend)} />
      <header data-bloom-occlude="">FIXED TOPBAR</header>
      <main>
        <div data-bloom="box">SELECTIVE PHOSPHOR EMITTER</div>
        {children}
      </main>
    </NervShell>
  );
}`,
            },
          ]}
        />
      </DocsShell>
    );
  }

  // Default / "migration-v2"
  return (
    <DocsShell>
      <header className="site-page-header nerv-bracketed">
        <span className="site-page-kicker">DOCS 05 // UPGRADING FROM v1.0.8 TO v2.0.0</span>
        <h1 className="site-page-title">MIGRATION GUIDE (v1 → v2)</h1>
        <p className="site-page-desc">
          NERV-UI v2.0 is a clean-break major release that removes Framer Motion and Tailwind CSS
          dependencies, introduces strict <code>.nerv-shell</code> scoping, moves all interactive
          primitives onto <code>@base-ui/react</code>, and expands from 1 dark look to 5 full visual
          worlds.
        </p>
      </header>

      <CodeTabs
        title="AUTOMATED AI MIGRATION SKILL (CLAUDE CODE / CODEX / CURSOR / ANTIGRAVITY)"
        tabs={[
          {
            id: "skill-cli",
            label: "Install Migration Skill",
            code: `# Install the dedicated v1 -> v2 migration skill for your coding agent
npx skills add https://github.com/mdrbx/nerv-ui --skill nerv-ui-migrate-v2

# Then prompt your agent:
# "Migrate this repository from @mdrbx/nerv-ui v1 to v2.0.0 using the nerv-ui-migrate-v2 skill."`,
          },
          {
            id: "both-skills",
            label: "Install Both Skills",
            code: `npx skills add https://github.com/mdrbx/nerv-ui --skill nerv-ui
npx skills add https://github.com/mdrbx/nerv-ui --skill nerv-ui-migrate-v2`,
          },
        ]}
      />

      <CodeTabs
        title="BEFORE (v1.0.8) vs AFTER (v2.0.0)"
        tabs={[
          {
            id: "v2",
            label: "v2.0.0 (Recommended)",
            code: `// 1. Uninstall framer-motion & remove tailwind.preset
// npm uninstall framer-motion && npm install @mdrbx/nerv-ui@^2.0.0

import { NervShell, Input, Select, Gauge, TerminalConsole, Button } from "@mdrbx/nerv-ui";
import "@mdrbx/nerv-ui/styles.css";

export default function App() {
  return (
    <NervShell defaultTheme="original" persistKey="ops" grid scanlines>
      <Input label="CALLSIGN" />
      <Select label="UNIT" options={[{ value: "01", label: "UNIT-01" }]} />
      <Gauge label="SYNC" value={78} tone="nominal" />
      <TerminalConsole />
      <Button variant="danger">OVERRIDE</Button>
    </NervShell>
  );
}`,
          },
          {
            id: "v1",
            label: "v1.0.8 (Legacy)",
            code: `// Required framer-motion + Tailwind preset
import { ThemeProvider, InputField, SelectMenu, Gauge, TerminalDisplay, Button } from "@mdrbx/nerv-ui";
import "@mdrbx/nerv-ui/styles.css";

export default function App() {
  return (
    <ThemeProvider>
      <InputField label="CALLSIGN" />
      <SelectMenu label="UNIT" options={[{ value: "01", label: "UNIT-01" }]} />
      <Gauge label="SYNC" value={78} color="green" />
      <TerminalDisplay lines={["ONLINE"]} color="green" />
      <Button variant="danger">OVERRIDE</Button>
    </ThemeProvider>
  );
}`,
          },
        ]}
      />

      <Card title="COMPLETE v1.0.8 → v2.0.0 SYMBOL MAPPING TABLE">
        <div className="site-table-wrap">
          <table className="site-table">
            <thead>
              <tr>
                <th>v1.0.8 SYMBOL / PROP</th>
                <th>v2.0.0 EQUIVALENT</th>
                <th>NOTES</th>
              </tr>
            </thead>
            <tbody>
              {V1_TO_V2_ROWS.map(([oldSym, newSym, notes]) => (
                <tr key={oldSym}>
                  <td style={{ color: "var(--nerv-ink-muted)" }}>{oldSym}</td>
                  <td style={{ color: "var(--nerv-accent)", fontWeight: 700 }}>{newSym}</td>
                  <td>{notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </DocsShell>
  );
}

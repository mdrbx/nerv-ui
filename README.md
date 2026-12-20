<div id="user-content-toc">
  <ul align="center" style="list-style: none;">
    <summary>
      <h1>NERV-UI v2.0</h1><br>
      <h2>One System. Five Worlds. 80+ Zero-Tailwind React FUI &amp; Command-Room Components, plus Portable Agent Skills.</h2>
      <p>Build original, high-contrast operational consoles, real-time oscilloscopes, 3D topographic perimeters, AI agent monitors, and crisis dashboards in React without Tailwind CSS or Framer Motion.</p>
    </summary>
  </ul>
</div>

<p align="center">
  <img src="banner.png" alt="NERV-UI v2.0 — Multi-Theme Neon Genesis Evangelion Inspired Design System" width="100%" />
</p>

<p align="center">
  <img src="docs/references/readme-surveillance-preview.gif" alt="NERV-UI live tactical surveillance and telemetry preview" width="100%" />
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@mdrbx/nerv-ui"><img src="https://img.shields.io/npm/v/@mdrbx/nerv-ui?style=flat-square&color=FF9100&labelColor=060405" alt="npm version" /></a>
  <img src="https://img.shields.io/badge/components-80%2B-42FFA8?style=flat-square&labelColor=060405" alt="80+ components" />
  <img src="https://img.shields.io/badge/themes-5_worlds-FF9100?style=flat-square&labelColor=060405" alt="5 themes" />
  <img src="https://img.shields.io/badge/examples-15_pages-00D4FF?style=flat-square&labelColor=060405" alt="15 example pages" />
  <img src="https://img.shields.io/badge/tailwind-0_deps-00D4FF?style=flat-square&labelColor=060405" alt="Zero Tailwind" />
  <img src="https://img.shields.io/badge/framer--motion-0_deps-FF3B1F?style=flat-square&labelColor=060405" alt="Zero Framer Motion" />
  <img src="https://img.shields.io/badge/border--radius-0px-FF3B1F?style=flat-square&labelColor=060405" alt="0px border radius" />
  <img src="https://img.shields.io/badge/license-MIT-FF9100?style=flat-square&labelColor=060405" alt="MIT license" />
</p>

<p align="center">
  <a href="https://mdrbx.github.io/nerv-ui/"><img src="https://img.shields.io/badge/EPISODE_CRISIS_DEMO-FF9100?style=for-the-badge&labelColor=060405" alt="Live Demo" /></a>
  &nbsp;
  <a href="https://mdrbx.github.io/nerv-ui/components/"><img src="https://img.shields.io/badge/80_COMPONENTS-42FFA8?style=for-the-badge&labelColor=060405" alt="Component Catalog" /></a>
  &nbsp;
  <a href="https://mdrbx.github.io/nerv-ui/examples/"><img src="https://img.shields.io/badge/15_EXAMPLES-00D4FF?style=for-the-badge&labelColor=060405" alt="15 Example Pages" /></a>
  &nbsp;
  <a href="https://mdrbx.github.io/nerv-ui/docs/"><img src="https://img.shields.io/badge/DOCUMENTATION-FF9100?style=for-the-badge&labelColor=060405" alt="Documentation" /></a>
  &nbsp;
  <a href="https://mdrbx.github.io/nerv-ui/docs/migration-v2/"><img src="https://img.shields.io/badge/MIGRATE_v1_→_v2-FF3B1F?style=for-the-badge&labelColor=060405" alt="Migration v1 to v2" /></a>
</p>

---

## `> START_IN_30_SECONDS`

**NERV-UI v2.0 is a production React/TypeScript FUI design system: a zero-Tailwind npm package, an 88-item shadcn CLI registry, 80+ documented visual components, 7 copyable composite blocks, 15 full-page application examples, and two portable coding-agent skills (`nerv-ui` & `nerv-ui-migrate-v2`).**

- **Want an AI coding agent to build with it?** Install [`nerv-ui`](#use_with_an_ai_coding_agent) in one command.
- **Upgrading an existing v1.x app to v2.0?** Install [`nerv-ui-migrate-v2`](#migrating_from_v1_to_v2) or read the [Migration Guide](https://mdrbx.github.io/nerv-ui/docs/migration-v2/).
- **Want the React package or shadcn source?** Jump to [Install in a React Project](#install_in_a_react_project).
- **Want to experience it live?** Open the [5-Act Episode Crisis Simulator](https://mdrbx.github.io/nerv-ui/) or browse the [80-component Visual Gallery](https://mdrbx.github.io/nerv-ui/components/).

---

### `> USE_WITH_AN_AI_CODING_AGENT`

Install the canonical NERV-UI v2.0 skill (or the automated v1 → v2 migration skill) for Claude Code, Codex, Cursor, Antigravity, or any `skills`-compatible coding agent:

```bash
# Build new v2.0 interfaces (87 verified public exports + recipes)
npx skills add https://github.com/mdrbx/nerv-ui --skill nerv-ui

# Automatically upgrade an existing @mdrbx/nerv-ui v1.x codebase to v2.0.0
npx skills add https://github.com/mdrbx/nerv-ui --skill nerv-ui-migrate-v2
```

You can also point any LLM directly at [`https://mdrbx.github.io/nerv-ui/llms.txt`](https://mdrbx.github.io/nerv-ui/llms.txt) and [`llms-full.txt`](https://mdrbx.github.io/nerv-ui/llms-full.txt).

> **Try this prompt (new app):** “Install `@mdrbx/nerv-ui` and build a multi-theme operations command center with `NervShell`, `HexField`, `Waveform`, `SystemMap`, `Countdown`, and `DataGrid`; support both `original` and `blueprint` themes and respect reduced motion.”

> **Try this prompt (v1 → v2 upgrade):** “Use the `nerv-ui-migrate-v2` skill to migrate this repo from `@mdrbx/nerv-ui` v1 to v2.0.0, remove `framer-motion` and the Tailwind preset, and verify with `tsc --noEmit` and a production build.”

<details>
<summary>Manual agent skill installation &amp; in-repo discovery</summary>

Clone the repository and copy the canonical skill directory to your agent's user-level skill path:

```bash
git clone --depth 1 https://github.com/mdrbx/nerv-ui.git /tmp/nerv-ui-skills

# Codex
mkdir -p ~/.codex/skills
cp -R /tmp/nerv-ui-skills/skills/nerv-ui ~/.codex/skills/nerv-ui
cp -R /tmp/nerv-ui-skills/skills/nerv-ui-migrate-v2 ~/.codex/skills/nerv-ui-migrate-v2

# Claude Code
mkdir -p ~/.claude/skills
cp -R /tmp/nerv-ui-skills/skills/nerv-ui ~/.claude/skills/nerv-ui
cp -R /tmp/nerv-ui-skills/skills/nerv-ui-migrate-v2 ~/.claude/skills/nerv-ui-migrate-v2
```

Inside this repository, compatible agents auto-discover both skills through [`.agents/skills/`](.agents/skills/) and [`.claude/skills/`](.claude/skills/) (symlinked directly to [`skills/`](skills/)).

</details>

---

### `> INSTALL_IN_A_REACT_PROJECT`

#### Option A — npm Package (Zero Tailwind, Zero Framer Motion)

```bash
npm install @mdrbx/nerv-ui
```

Optional peer dependencies **only** if using the 3D terrain or React Flow subpaths:

```bash
npm install three          # only for @mdrbx/nerv-ui/3d (TopoMap)
npm install @xyflow/react  # only for @mdrbx/nerv-ui/flow (LogicFlow)
```

```tsx
import {
  NervShell,
  NervTooltipProvider,
  NervToastProvider,
  HexField,
  Waveform,
  Countdown,
  Gauge,
  Button,
} from "@mdrbx/nerv-ui";
import { NervPostLayer } from "@mdrbx/nerv-ui/post";
import "@mdrbx/nerv-ui/styles.css";

export default function App() {
  return (
    <NervShell defaultTheme="original" defaultFx="gpu" persistKey="ops" grid scanlines fxShortcut>
      <NervPostLayer />
      <NervTooltipProvider>
        <NervToastProvider>
          <HexField mode="holding" height={300} />
          <Waveform phaseOffsetDeg={18} height={300} />
          <Countdown initialSeconds={300} />
          <Gauge value={78} label="SYNC RATE" tone="nominal" />
          <Button variant="danger" size="lg">
            INITIATE OVERRIDE
          </Button>
        </NervToastProvider>
      </NervTooltipProvider>
    </NervShell>
  );
}
```

<details>
<summary>Next.js App Router — Zero-FOUC SSR Theme Hydration</summary>

Import `getNervThemeInitScript` from the Server-Component-safe `@mdrbx/nerv-ui/server` subpath inside `app/layout.tsx`:

```tsx
import Script from "next/script";
import { getNervThemeInitScript } from "@mdrbx/nerv-ui/server";
import "@mdrbx/nerv-ui/styles.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Script id="nerv-theme-init" strategy="beforeInteractive">
          {getNervThemeInitScript({ storageKey: "ops", defaultTheme: "original" })}
        </Script>
        {children}
      </body>
    </html>
  );
}
```

</details>

#### Option B — shadcn CLI Registry (88 Copy-Paste Items)

Pull individual components, composite blocks, or the entire suite straight into your codebase with full source ownership (all transitive `registryDependencies` resolve automatically via canonical URLs):

```bash
# Core shell, 5-theme scoped CSS, clock, and Web Audio SFX
npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/nerv-ui.json

# Individual flagship instruments & composite blocks
npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/nerv-hex-field.json
npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/nerv-waveform.json
npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/nerv-sync-block.json
npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/magi-consensus-block.json

# Or install the entire 88-item v2.0 suite in one command
npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/nerv-all.json
```

---

## `> WHY_NERV_UI_V2`

- **Strictly scoped CSS (`100% .nerv-shell`)**: One standalone minified stylesheet (`121.5 KB` raw / **`17.35 KB` gzip**), verified by automated scoping & token-definition tests. Drop it inside any existing app with zero global resets and zero host style collisions — even across `document.body` portals via `<NervPortalScope>`.
- **Zero Tailwind & Zero Framer Motion**: No Tailwind preset, no PostCSS setup, no motion runtime bloat. Driven by pure CSS transitions and one shared 500 ms `requestAnimationFrame` clock (`NervClock`).
- **Accessible by construction**: All 32 interactive primitives are built on `@base-ui/react` with keyboard focus trapping, `useId` label wiring, `inert` redaction veils, `aria-sort` tables, non-color status glyphs (`● ▲ ■ ◆`), `prefers-reduced-motion` support, and a hard **WCAG 2.3.1 `<= 3 Hz`** strobe clamp. Zero `axe-core` violations.
- **True cross-medium theming**: Switching themes re-skins React DOM, SVG charts, 60 fps Canvas oscilloscopes, Three.js 3D terrain meshes, React Flow diagrams, and WebGPU/WebGL2 bloom shaders simultaneously.
- **Zero-plugin GPU Post-Processing**: `@mdrbx/nerv-ui/post` cascades automatically through **WebGPU (WGSL) → WebGL2 (GLSL ES 3.00) → Canvas 2D** with zero dependencies and zero Turbopack/Webpack shader loader configuration.

---

## `> FIVE_VISUAL_WORLDS`

Pass `theme` or `defaultTheme` to `<NervShell>` (or override individual tokens inline with `tokens={{ "--nerv-accent": "..." }}`).

| Theme | Kanji | Visual Identity | Scheme | Default FX |
| --- | --- | --- | --- | --- |
| **`original`** | 壱九九五 | 1995 broadcast obsidian, phosphor amber `#f08724`, broadcast vermilion `#f03824`, cel-mint energy plates `#5ee39b` | Dark | `css` |
| **`modern`** | 現代戦術 | Deep zinc FUI `#09090b`, Geist Sans/Mono, crisp architectural gold `#d5b465`, photographic GPU bloom | Dark | `css` |
| **`mono`** | 単色記録 | Zero-chroma archival monochrome `#060606` / `#f4f4f6`; deterministic shapes & text carry 100% of state | Dark | `off` |
| **`wille`** | 戦艦仕様 | Rebuild tactical navy `#040a14`, optical cyan `#22d3ee`, sync-magenta `#f43f8e`, signal emerald `#34d399` | Dark | `css` |
| **`blueprint`** | 設計図面 | Daylight archival drafting paper `#f5f1e6`, Prussian navy carbon ink `#0e2240`, ochre & vermilion ink | Light | `off` |

> Need a 6th world? Author `.nerv-shell[data-theme="arctic"] { ... }` in 15 lines of CSS — see [`docs/DESIGN_TOKENS.md`](docs/DESIGN_TOKENS.md).

---

## `> COMPONENT_CATALOG`

**80+ production components** across 8 categories (87 verified public exports). Browse every module with a **live interactive thumbnail preview** in the **[Visual Component Gallery](https://mdrbx.github.io/nerv-ui/components/)**, or see [`docs/COMPONENTS.md`](docs/COMPONENTS.md).

| Category | Count | Components |
| --- | :---: | --- |
| **Canon TV 1995, EoE & Rebuild** | 9 | `PatternSpectrum` (*Blood Type: Blue*), `PlugDepthGauge` (+ *Ego Border* & vertical ECG), `DummyOverride` (*Dummy System* & *Code 666*), `HelixMonitor` (3D A10 DNA), `LaunchSequence` (catapult rail), `SealingGlyphs` (*Hex Pillars* & *DSS Choker*), `AntiLBarrier` (Paris 720s radar), `LimiterRelease` (*The Beast / Code 777*), `WunderHud` (*AAA Wunder* AR bridge) |
| **Real-Time Sync & Crisis** | 11 | `SyncBlock`, `SyncProvider`, `PhasePlot`, `Scope` (tangled phase loss), `OffsetStrips` (limit-split ink + state tags), `Waveform` (multi-strand 3D ribbon + ellipses), `HexField` (hover trails + Berserk spread), `Connectors` (multi-row scrolling bus), `EmergencyHex`, `EmergencyTakeover`, `AlertFlash` (`<= 3 Hz`) |
| **3D, Flow & Signature Exclusives** | 12 | `TopoMap` (`@mdrbx/nerv-ui/3d` — matrices, spikes, zones, strata), `LogicFlow` (`@mdrbx/nerv-ui/flow`), `SystemMap` (MAGI Triad + Fleet SVG buses), `SurveillanceWall` (4 sensor modes), `MonitorOverlay`, `TargetingReticle` (`SHOOT MODE` Yashima), `TerminalConsole` (REPL + typewriter), `TitleScreen` (Matisse-EB 4-aspect stage), `SeeleMonolith` (60 fps Canvas EQ), `StatusStamp` (single + `REFUSED` wall), `UnitDossier`, `WireframeLoader` |
| **Telemetry & Morphing Charts** | 15 | `StatTile`, `StatusPlate`, `Progress`, `Meter`, `LevelBars`, `PhaseStatusStack`, `GradientStatusBar`, `BarChart` (morphs cel-mint ↔ FUI), `LineChart`, `AreaChart`, `Gauge` (`above`/`below` alerts), `PieChart` (azimuth bezel), `SevenSegment`, `Countdown` (dual-scale `MM:SS:CS` + power plates), `DataGrid` v2 (`aria-sort`, virtualized) |
| **Overlays & Portals** | 9 | `Dialog`, `AlertDialog`, `Drawer`, `Popover`, `Tooltip` (`NervTooltipProvider`), `DropdownMenu`, `NervToastProvider` / `useNervToast`, `CommandPalette` (`⌘K`), `ClassifiedOverlay` (native `inert`) |
| **Display & Navigation** | 11 | `Card` (5 variants + `bracketed`), `Badge` (non-color glyphs), `Accordion`, `Collapsible`, `Tabs`, `Breadcrumb`, `Pagination`, `Stepper`, `Divider`, `Skeleton`, `EmergencyBanner` |
| **Inputs & Forms** | 12 | `Button`, `Input`, `Textarea`, `Checkbox`, `Switch`, `RadioGroup`, `Slider`, `SegmentedControl`, `ToggleGroup`, `Select`, `Combobox`, `FileUpload` (`accept` + `maxSizeBytes` alerts) |
| **Foundation & GPU** | 2+ | `NervShell`, `NervPortalScope`, `getNervThemeInitScript` (`@mdrbx/nerv-ui/server`), `NervPostLayer` & `NervPostEngine` (`@mdrbx/nerv-ui/post`) |

---

## `> EXAMPLE_PAGES`

**15 full-page responsive application templates** across NERV/WILLE operations and real-world software interfaces — all live-switchable across all 5 themes.

| Code | Page | Recommended Theme | Description |
| --- | --- | --- | --- |
| `EX-01` | [**Central Dogma Command Center**](https://mdrbx.github.io/nerv-ui/examples/command-center/) | `original` | War-room uniting A.T. Field `HexField`, `SyncBlock`, `Countdown`, and 3D `TopoMap` |
| `EX-02` | [**Operation Yashima // Positron Fire Control**](https://mdrbx.github.io/nerv-ui/examples/operation-yashima/) | `original` | 180 GW national grid draw, Positron `SHOOT MODE` reticle, Blood Type Blue & firing chain |
| `EX-03` | [**Entry Plug Biometrics & Sync Lab**](https://mdrbx.github.io/nerv-ui/examples/entry-plug/) | `original` | Interactive depth slider (`+20` → `-180M`), Ego Border, vertical ECG, 3D `Waveform` & DNA helix |
| `EX-04` | [**MAGI Type-666 Intrusion War-Room**](https://mdrbx.github.io/nerv-ui/examples/magi-intrusion/) | `original` | End of Evangelion 5-MAGI siege, `CODE 666` firewall, Triad voting, `LogicFlow` & `REFUSED` wall |
| `EX-05` | [**AAA Wunder // WILLE Tactical Bridge**](https://mdrbx.github.io/nerv-ui/examples/wille-wunder/) | `wille` | Rebuild spherical AR pitch/roll HUD, Paris `720s` Anti-L radar, DSS Choker & Code 777 |
| `EX-06` | [**Optical Surveillance & SEELE Comms**](https://mdrbx.github.io/nerv-ui/examples/surveillance/) | `original` | Multi-sensor intercept wall (`radar`/`thermal`/`lidar`/`wireframe`), SEELE monoliths & REPL |
| `EX-07` | [**Pilot & Evangelion Unit Dossiers**](https://mdrbx.github.io/nerv-ui/examples/pilots/) | `blueprint` | Personnel profiles with clearance plates, sync meters, phase status stack & A10 helix |
| `EX-08` | [**Real-Time Signal & Telemetry Harness**](https://mdrbx.github.io/nerv-ui/examples/realtime/) | `modern` | 60 fps `SyncBlock`, 3D `Waveform`, Blood Type spectrum & multi-row scrolling `Connectors` |
| `EX-09` | [**AI Agent Fleet & SaaS Operations**](https://mdrbx.github.io/nerv-ui/examples/saas-agents/) | `modern` | Autonomous fleet topology with SVG buses, token `AreaChart`, gauges, donut & `DataGrid` |
| `EX-10` | [**Zero-Trust Auth & Operator Enrollment**](https://mdrbx.github.io/nerv-ui/examples/auth-clearance/) | `modern` | Sign-In & Enrollment tabs, `Stepper`, `ClassifiedOverlay` & `SealingGlyphs` perimeter |
| `EX-11` | [**Encrypted File Vault & Asset Inventory**](https://mdrbx.github.io/nerv-ui/examples/payload-vault/) | `mono` | `FileUpload` with MIME/size validation, classified vault veil & sortable asset `DataGrid` |
| `EX-12` | [**Post-Incident Telemetry Report**](https://mdrbx.github.io/nerv-ui/examples/incident-report/) | `blueprint` | Daylight archival briefing with Core Output `BarChart`, `LineChart`, spectrum & stamps |
| `EX-13` | [**Mission Configuration & Settings Console**](https://mdrbx.github.io/nerv-ui/examples/mission-form/) | `modern` | Full accessible Base UI form suite + interactive FAQ `Accordion` & gradient bar |
| `EX-14` | [**Ceremonial Landing & Episode Splash**](https://mdrbx.github.io/nerv-ui/examples/episode-splash/) | `original` | 16:9 Matisse-EB `TitleScreen`, feature monoliths & `LaunchSequence` onboarding |
| `EX-15` | [**Empty, Degraded, Lockout & 404/500 States**](https://mdrbx.github.io/nerv-ui/examples/system-states/) | `original` | `REFUSED` lockout wall, `DummyOverride`, empty scanning bay, skeletons & alert overlays |

> **[Explore all 15 examples →](https://mdrbx.github.io/nerv-ui/examples/)** · **[Explore 7 copyable blocks →](https://mdrbx.github.io/nerv-ui/blocks/)** · **[Open Typeset Studio →](https://mdrbx.github.io/nerv-ui/typeset/)**

---

## `> SUBPATH_ENTRY_POINTS`

| Import Path | Contents | Extra Peer Deps |
| --- | --- | --- |
| `@mdrbx/nerv-ui` | `NervShell`, 32 Base UI primitives, 15 telemetry/charts, 11 real-time/crisis, 9 exclusives, 9 canon TV/Rebuild displays, `SystemMap` | None (`react`, `react-dom`) |
| `@mdrbx/nerv-ui/styles.css` | Standalone `.nerv-shell`-scoped CSS for all 5 themes (`17.35 KB` gzip) | None |
| `@mdrbx/nerv-ui/themes/*.css` | Individual theme stylesheets (`original`, `modern`, `mono`, `wille`, `blueprint`) | None |
| `@mdrbx/nerv-ui/server` | SSR-safe `getNervThemeInitScript()` (zero-FOUC Next.js Server Component helper) | None |
| `@mdrbx/nerv-ui/post` | `NervPostLayer` & `NervPostEngine` (WebGPU → WebGL2 → Canvas 2D selective bloom, grain, vignette, CRT) | None |
| `@mdrbx/nerv-ui/3d` | `TopoMap` & `evaluateTerrainElevation` (Three.js wireframe, marching-squares contours, matrices, spikes, zones) | `three` |
| `@mdrbx/nerv-ui/flow` | `LogicFlow` (`@xyflow/react` stepped intrusion cascade) & `SystemMap` | `@xyflow/react` |
| `@mdrbx/nerv-ui/telemetry` | Dedicated telemetry & theme-morphing chart subpath | None |
| `@mdrbx/nerv-ui/clock` · `/sfx` · `/skins` | Shared 500 ms clock, WCAG `<= 3 Hz` clamp, 8-cue procedural Web Audio synth, 5-theme Canvas skins | None |

---

## `> DESIGN_TOKENS`

All tokens are strictly scoped under `.nerv-shell` and remapped automatically per `data-theme` and `data-density` (`compact | normal | comfortable`). Full reference in [`docs/DESIGN_TOKENS.md`](docs/DESIGN_TOKENS.md).

```text
SEMANTIC TOKEN        ORIGINAL (1995)   MODERN (ZINC)    WILLE (REBUILD)   BLUEPRINT (PAPER)
─────────────────────────────────────────────────────────────────────────────────────────────
--nerv-bg             #060405           #09090b          #040a14           #f5f1e6
--nerv-surface        #0d0708           #141417          #0a1526           #fbf9f4
--nerv-accent         #f08724           #d5b465          #22d3ee           #0e2240
--nerv-nominal        #5ee39b           #4ade80          #34d399           #15663e
--nerv-warning        #f5b731           #e5a93c          #fbbf24           #b45309
--nerv-alert          #f03824           #e0361c          #f43f8e           #b91c1c
--nerv-info           #4da6ff           #6b7ee6          #38bdf8           #1d4ed8
--nerv-harmonic       #c084fc           #a78bfa          #e879f9           #6d28d9

TYPOGRAPHY SLOT       DEFAULT FONT STACK                                   USAGE
─────────────────────────────────────────────────────────────────────────────────────────────
--nerv-font-mincho    Shippori Mincho B1, Noto Serif JP                    Title cards & kanji
--nerv-font-display   League Gothic / Geist (Modern)                       Compressed headers
--nerv-font-label     Barlow Condensed / Geist (Modern)                    HUD & telemetry labels
--nerv-font-mono      Share Tech Mono / Geist Mono (Modern)                Data, codes & consoles
--nerv-font-body      Newsreader / Geist (Modern)                          Editorial & briefings

MOTION & SAFETY       VALUE                                                GUARANTEE
─────────────────────────────────────────────────────────────────────────────────────────────
--nerv-beat           500ms (2 Hz master beat)                             Single rAF NervClock
NERV_MAX_FLASH_HZ     3 Hz hard clamp                                      WCAG 2.3.1 safe
prefers-reduced-motion Automatic suspension                                Full a11y compliance
```

---

## `> MIGRATING_FROM_V1_TO_V2`

Upgrading from `@mdrbx/nerv-ui@1.0.x`? Choose either path:

1. **Automated AI Migration (recommended)**:
   ```bash
   npx skills add https://github.com/mdrbx/nerv-ui --skill nerv-ui-migrate-v2
   ```
   Covers `ThemeProvider → NervShell`, removing `framer-motion` & `tailwind.preset`, `color → tone`, `ClassifiedOverlay` (`isUnlocked` → inverted `locked`), `AccordionItem → items`, `DataGrid` (`data → rows`), `TerminalDisplay → TerminalConsole`, `MagiSystemPanel → SystemMap`, `PatternAlert → PatternSpectrum`, and legacy CSS utility rewrites.
2. **Interactive Migration Guide**: browse the full side-by-side table at [mdrbx.github.io/nerv-ui/docs/migration-v2/](https://mdrbx.github.io/nerv-ui/docs/migration-v2/) or inspect [`skills/nerv-ui-migrate-v2/references/symbol-map.md`](skills/nerv-ui-migrate-v2/references/symbol-map.md).

---

## `> TECH_STACK`

| Technology | Version | Role |
| --- | --- | --- |
| React | 18 / 19 | Functional components, refs, hooks, Server-Component-safe `/server` subpath |
| TypeScript | 5.9 | Strict typing (`noUncheckedIndexedAccess`), full `.d.ts` / `.d.cts` bundles |
| `@base-ui/react` | 1.9 | Headless WAI-ARIA interactive primitives & scoped portals |
| LightningCSS | 1.33 | Standalone `.nerv-shell`-scoped CSS compilation & minification (`17.35 KB` gzip) |
| WebGPU / WebGL2 | Native | Zero-dependency WGSL + GLSL ES 3.00 selective bloom, grain, vignette & CRT |
| Three.js *(optional)* | 0.175+ | 3D topographic terrain mesh & marching-squares isolines (`/3d`) |
| `@xyflow/react` *(optional)* | 12 | Interactive register-stack intrusion graphs (`/flow`) |
| Vitest + `axe-core` | 5.1 | Unit, CSS scoping, token integrity, and accessibility verification |

---

## `> CONTRIBUTING`

```bash
git clone https://github.com/mdrbx/nerv-ui.git
cd nerv-ui
npm install

npm run dev             # Showcase & docs dev server at http://localhost:3000
npm run build:lib       # Build @mdrbx/nerv-ui (ESM + CJS + DTS + LightningCSS)
npm run build:registry  # Build 88 shadcn registry JSON manifests -> apps/web/public/r/
npm run build:llms      # Generate apps/web/public/llms.txt & llms-full.txt
npm run test            # Run Vitest + axe-core + .nerv-shell CSS scoping tests
npm run type-check      # Strict TypeScript check across library + web app
npm run check:skill     # Verify SKILL.md catalogue matches all 87 public v2 exports
npm run build:web       # Export static Next.js 16 showcase -> apps/web/out/
npm run check:links     # Validate every internal link across exported HTML pages
npm run test:fixture    # Pack .tgz tarball & build real Vite + Next.js consumer fixtures
```

See [CONTRIBUTING.md](CONTRIBUTING.md) and [DESIGN-REFERENCES.md](DESIGN-REFERENCES.md) for component architecture rules and visual guardrails.

---

## `> CREDITS_AND_INSPIRATION`

<p>NERV-UI is an independent, fan-inspired open-source React design system. It is not affiliated with, endorsed by, or sponsored by Khara, Inc., Gainax, or the owners of <em>Neon Genesis Evangelion</em> or its related marks.</p>

<p>MADE WITH [REDACTED] BY <a href="https://github.com/mdrbx">mdrbx</a></p>

---

## `> LICENSE`

MIT License. See [LICENSE](./LICENSE).

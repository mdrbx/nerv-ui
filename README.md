<div align="center">
  <h1>NERV-UI v2.0</h1>
  <h3>One System. Five Worlds. 80+ Zero-Tailwind React FUI &amp; Command-Room Components.</h3>
  <p>Accessible Base UI primitives · Real-time 60 fps Canvas instruments · Three.js 3D terrain · React Flow topology · Zero-plugin WebGPU/WebGL2 post-processing · shadcn Registry · Portable Agent Skill.</p>
</div>

<p align="center">
  <img src="banner.png" alt="NERV-UI v2.0 — Multi-Theme Command-Room Design System" width="100%" />
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@mdrbx/nerv-ui"><img src="https://img.shields.io/npm/v/@mdrbx/nerv-ui?style=flat-square&color=FF9100&labelColor=060405" alt="npm version" /></a>
  <img src="https://img.shields.io/badge/components-80%2B-42FFA8?style=flat-square&labelColor=060405" alt="80+ components" />
  <img src="https://img.shields.io/badge/themes-5_worlds-FF9100?style=flat-square&labelColor=060405" alt="5 themes" />
  <img src="https://img.shields.io/badge/tailwind-0_deps-00D4FF?style=flat-square&labelColor=060405" alt="Zero Tailwind" />
  <img src="https://img.shields.io/badge/framer--motion-0_deps-FF3B1F?style=flat-square&labelColor=060405" alt="Zero Framer Motion" />
  <img src="https://img.shields.io/badge/license-MIT-FF9100?style=flat-square&labelColor=060405" alt="MIT license" />
</p>

<p align="center">
  <a href="https://mdrbx.github.io/nerv-ui/"><img src="https://img.shields.io/badge/CONTROL_ROOM_DEMO-FF9100?style=for-the-badge&labelColor=060405" alt="Live Demo" /></a>
  &nbsp;
  <a href="https://mdrbx.github.io/nerv-ui/components/"><img src="https://img.shields.io/badge/80_COMPONENTS-42FFA8?style=for-the-badge&labelColor=060405" alt="Component Catalog" /></a>
  &nbsp;
  <a href="https://mdrbx.github.io/nerv-ui/blocks/"><img src="https://img.shields.io/badge/7_BLOCKS-00D4FF?style=for-the-badge&labelColor=060405" alt="Blocks" /></a>
  &nbsp;
  <a href="https://mdrbx.github.io/nerv-ui/docs/migration-v2/"><img src="https://img.shields.io/badge/MIGRATION_v2-FF3B1F?style=for-the-badge&labelColor=060405" alt="Migration v2" /></a>
</p>

---

## What's New in v2.0

- **5 Complete Visual Worlds** (`<NervShell defaultTheme="...">`):
  1. `original` (壱九九五) — 1995 broadcast obsidian, phosphor amber, vermilion & cel-mint energy plates
  2. `modern` (現代戦術) — Tactical deep zinc FUI, Geist Sans/Mono, crisp gold telemetry, photographic GPU bloom
  3. `mono` (単色記録) — Zero-chroma archival grayscale where deterministic shapes and labels carry state
  4. `wille` (戦艦仕様) — Rebuild tactical navy with optical cyan & sync-magenta rails
  5. `blueprint` (設計図面) — Daylight archival drafting paper light theme with carbon ink & vermilion stamps
- **Zero Tailwind CSS & Zero Framer Motion**: One standalone, minified, **100% `.nerv-shell`-scoped** stylesheet verified by automated CSS scoping & token tests — zero leakage into host apps, even across `document.body` portals via `<NervPortalScope>`.
- **32 Accessible Primitives on `@base-ui/react`**: Full WAI-ARIA keyboard navigation, focus trapping, `inert` redaction, `FileUpload` accept/size validation, and zero `axe-core` violations.
- **15 Telemetry & Theme-Morphing Charts**: `BarChart` (morphs between broadcast cel-mint plate and hairline FUI), `LineChart` (signed ruler + limit alarm boxes), `AreaChart`, military-bezel `Gauge` (`above`/`below` alerts) & `PieChart`, `SevenSegment`, dual-scale `Countdown` (`INTERNAL`/`EXTERNAL` & console mode lamps), `DataGrid` v2.
- **11 Real-Time Sync & Crisis Instruments**: Shared 60 fps `SyncModel` driving `PhasePlot`, `Scope` (harmonic tangling on phase loss), `OffsetStrips` (threshold-split coloring + stepped tags), `SyncBlock`, multi-strand 3D `Waveform`, interactive `HexField` A.T. barrier (hover trails + Berserk spread), multi-row scrolling `Connectors`, `AlertFlash` (`<= 3 Hz`), and `EmergencyTakeover`.
- **3D Terrain, Flow Topology & 9 Signature Exclusives**: Three.js `TopoMap` (`@mdrbx/nerv-ui/3d`, matrices, spikes, zones, strata), React Flow `LogicFlow` (`@mdrbx/nerv-ui/flow`), dual-mode `SystemMap` (MAGI Triad + Fleet SVG buses), `SurveillanceWall`, `TargetingReticle` (`SHOOT MODE` Yashima), `TerminalConsole` REPL, `TitleScreen`, 60 fps `SeeleMonolith`, `StatusStamp` (single + tiled `REFUSED` wall), `UnitDossier`, `MonitorOverlay`, and `WireframeLoader`.
- **9 Canon Evangelion Instruments (TV 1995, End of Evangelion & Rebuild 1.11 → 3.0+1.01)**: `PatternSpectrum` (*Blood Type: Blue*), `PlugDepthGauge` (+ *Ego Border* & vertical lifelines ECG), `DummyOverride` (*Dummy System* & *Code 666* 5-MAGI firewall), `HelixMonitor` (3D A10 DNA helix), `LaunchSequence` (catapult & battery-cell rail), `SealingGlyphs` (*Angel-Sealing Hex Pillars* & *DSS Choker*), `AntiLBarrier` (Paris `720s` purification radar), `LimiterRelease` (*The Beast* / *Code 777*), and `WunderHud` (*AAA Wunder* spherical AR bridge).
- **Zero-Plugin GPU Post-Processing (`@mdrbx/nerv-ui/post`)**: Automatic **WebGPU (WGSL) → WebGL2 (GLSL ES 3.00) → Canvas 2D** selective bloom, organic film grain, optical vignette, and CRT scanlines — zero external deps, zero custom bundler/Turbopack shader loaders.
- **Dual Distribution + AI-Native**: Install via `npm`, copy-paste individual components or 7 composite blocks via the **shadcn Registry** (`88 items` with canonical URLs), or pair with the **NERV-UI Agent Skill** & `llms.txt`.

---

## Start in 30 Seconds

### Option A — npm Package

```bash
npm install @mdrbx/nerv-ui
```

```tsx
import { NervShell, Card, Gauge, SyncBlock, Button } from "@mdrbx/nerv-ui";
import { NervPostLayer } from "@mdrbx/nerv-ui/post";
import "@mdrbx/nerv-ui/styles.css";

export default function App() {
  return (
    <NervShell defaultTheme="original" defaultFx="gpu" persistKey="ops" grid scanlines fxShortcut>
      <NervPostLayer />
      <main style={{ padding: 24, display: "grid", gap: 16 }}>
        <Card title="MAGI CONTROL PLANE" bracketed>
          <Gauge label="SYNC RATE" value={78} threshold={85} />
          <Button variant="danger">INITIATE OVERRIDE</Button>
        </Card>
        <SyncBlock scenario="drift" channelCount={6} />
      </main>
    </NervShell>
  );
}
```

Optional peers (only if using `/3d` or `/flow`):

```bash
npm install three          # for @mdrbx/nerv-ui/3d (TopoMap)
npm install @xyflow/react  # for @mdrbx/nerv-ui/flow (LogicFlow)
```

### Option B — shadcn Registry (Copy-Paste Ownership)

```bash
# Install core shell + tokens + styles
npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/nerv-ui.json

# Add any component or composite block
npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/nerv-sync-block.json
npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/agent-ops-block.json

# Or install the complete suite
npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/nerv-all.json
```

### Option C — AI Coding Agent Skill

```bash
npx skills add https://github.com/mdrbx/nerv-ui --skill nerv-ui
```

LLMs can also read [`https://mdrbx.github.io/nerv-ui/llms.txt`](https://mdrbx.github.io/nerv-ui/llms.txt) and [`llms-full.txt`](https://mdrbx.github.io/nerv-ui/llms-full.txt).

---

## Subpath Entry Points

| Import Path | Contents | Extra Peer Deps |
| --- | --- | --- |
| `@mdrbx/nerv-ui` | `NervShell`, 32 Base UI primitives, 15 telemetry/charts, 11 real-time/crisis, 9 exclusives, `SystemMap` | None (`react`, `react-dom`) |
| `@mdrbx/nerv-ui/styles.css` | Standalone `.nerv-shell`-scoped CSS for all 5 themes | None |
| `@mdrbx/nerv-ui/server` | SSR-safe `getNervThemeInitScript()` (Next.js Server Component safe) | None |
| `@mdrbx/nerv-ui/post` | `NervPostLayer` (WebGPU → WebGL2 → Canvas 2D selective bloom, grain, vignette, CRT) | None |
| `@mdrbx/nerv-ui/3d` | `TopoMap` (Three.js wireframe + marching-squares contour isolines) | `three` |
| `@mdrbx/nerv-ui/flow` | `LogicFlow` (React Flow intrusion stack) + `SystemMap` | `@xyflow/react` |
| `@mdrbx/nerv-ui/telemetry` | Dedicated telemetry & theme-morphing chart exports | None |
| `@mdrbx/nerv-ui/clock` · `/sfx` · `/skins` | Shared 500 ms clock, Web Audio 8-cue synth, Canvas skin tokens | None |

---

## Monorepo Development

```bash
npm install
npm run build:lib       # Build @mdrbx/nerv-ui (ESM + CJS + DTS + LightningCSS)
npm run build:registry  # Build 79 shadcn registry JSON manifests -> apps/web/public/r/
npm run build:llms      # Generate apps/web/public/llms.txt & llms-full.txt
npm run test            # Run Vitest + axe-core + CSS scoping regression tests
npm run type-check      # Type-check library + showcase app
npm run build:web       # Export static Next.js 16 showcase -> apps/web/out/
npm run check:skill     # Verify SKILL.md catalogue matches all public v2 exports
npm run check:links     # Validate every internal link across exported HTML pages
npm run test:fixture    # Pack .tgz tarball & build real Vite + Next.js consumer fixtures
```

---

## Upgrading from v1.0.8?

Read the complete **[v1 → v2 Migration Guide](https://mdrbx.github.io/nerv-ui/docs/migration-v2/)** covering every renamed symbol, prop change (`color` → `tone`), removal of `framer-motion` & Tailwind preset, and `<NervShell>` setup.

## License

MIT © [mdrbx](https://github.com/mdrbx)

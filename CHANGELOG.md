# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0] - 2026-12-18

### Breaking Changes

- **Zero Tailwind CSS & Zero Framer Motion**: Removed `framer-motion` peer dependency and `@mdrbx/nerv-ui/tailwind.preset`. All styling now ships in a single standalone, 100% `.nerv-shell`-scoped CSS bundle (`@mdrbx/nerv-ui/styles.css`).
- **Unified Scoped Shell**: Replaced `ThemeProvider` with `<NervShell>` (managing theme, density, FX, SFX, persistence, and CSS scoping) + `<NervPortalScope>` for portaled overlays.
- **Semantic Tones**: Replaced hardcoded color props (`color="orange|cyan|green|red"`) with theme-agnostic semantic tones (`tone="accent|info|nominal|alert|warning|harmonic|neutral"`) so every component works seamlessly across dark, grayscale (`mono`), and daylight light (`blueprint`) themes.
- **Clean Component Naming**: Normalized legacy names (`InputField` → `Input`, `SelectMenu` → `Select`, `Toggle` → `Switch`, `NavigationTabs` → `Tabs`, `SystemDialog` → `Dialog` / `AlertDialog`, `SegmentDisplay` → `SevenSegment`, `CountdownTimer` → `Countdown`, `HexGridBackground` → `HexField`, `MagiSystemPanel` → `SystemMap` + `LogicFlow`, `SurveillanceGrid` → `SurveillanceWall`, `TerminalDisplay` → `TerminalConsole`, `PilotCard` → `UnitDossier`, `useToast` → `useNervToast`). See `/docs/migration-v2/` for the full mapping table.

### Added

- **5 Built-In Visual Worlds**: `original` (1995 broadcast), `modern` (tactical deep zinc), `mono` (zero-chroma archival), `wille` (Rebuild tactical navy/cyan), and `blueprint` (daylight drafting paper).
- **32 Accessible Primitives on `@base-ui/react` (`1.9.0`)**: Full WAI-ARIA keyboard support, focus trapping, `inert` redaction, non-color status glyphs, and automated `axe-core` verification.
- **Unified 500 ms Clock & Procedural Web Audio SFX**: Single shared `requestAnimationFrame` clock (`@mdrbx/nerv-ui/clock`) with hard WCAG 2.3.1 `<= 3 Hz` flash clamp, plus 8 zero-asset Web Audio cues (`@mdrbx/nerv-ui/sfx`, OFF by default).
- **15 Telemetry & Theme-Morphing Charts**: `StatTile`, `StatusPlate`, `Progress`, `Meter`, `LevelBars`, `PhaseStatusStack`, `GradientStatusBar`, theme-morphing `BarChart`, signed-ruler `LineChart`, interactive `AreaChart`, `Gauge` v2, `PieChart` v2, SVG `SevenSegment`, shared-clock `Countdown`, and virtualized `DataGrid` v2.
- **11 Real-Time Sync & Crisis Instruments**: Shared 60 fps `SyncModel` + `PhasePlot`, `Scope`, `OffsetStrips`, `SyncBlock`, dual-phase `Waveform`, interactive `HexField` A.T. Field, beat-synced `Connectors`, `EmergencyHex`, `EmergencyTakeover` (`data-bloom-cover`), and `AlertFlash`.
- **3D, Flow & 9 Signature Exclusives**: Three.js `TopoMap` (`@mdrbx/nerv-ui/3d`), React Flow `LogicFlow` (`@mdrbx/nerv-ui/flow`), dual-mode `SystemMap` (MAGI Triad + AI Agent Fleet), `SurveillanceWall`, `MonitorOverlay`, `TargetingReticle`, `TerminalConsole` REPL, `TitleScreen` 4:3 `cqw` stage, `SeeleMonolith`, `StatusStamp`, `UnitDossier`, and zero-dep 3D `WireframeLoader`.
- **Zero-Plugin GPU Post-Processing (`@mdrbx/nerv-ui/post`)**: Automatic WebGPU (WGSL) → WebGL2 (GLSL ES 3.00) → Canvas 2D selective `[data-bloom]` bloom, organic film grain, vignette, and CRT scanline pipeline with per-theme `POST_THEME_PROFILES`.
- **Server-Safe Subpath (`@mdrbx/nerv-ui/server`)**: Zero-FOUC `getNervThemeInitScript()` safe for Next.js App Router Server Components.
- **79-Item shadcn Registry & Multi-Route Showcase**: Control Room Overview (`/`), 71 interactive component stages (`/components/[slug]`), 7 copyable composite blocks (`/blocks` + `nerv-all`), Typeset & TitleScreen Studio (`/typeset`), 5 multi-theme templates (`/examples`), full documentation + Migration Guide (`/docs`), `llms.txt` / `llms-full.txt`, and updated Agent Skill v2.

## [1.0.8] - 2026-08-28

### Added

- Portable NERV-UI agent skill with Codex and Claude Code project discovery paths, Hermes installation guidance, verified component references, and reusable recipes
- Packaged-consumer smoke test that installs the local npm tarball and builds real Vite and Next.js fixtures
- Complete static sitemap, SoftwareSourceCode structured data, and exported-site internal link validation
- `forwardRef` support on all components — every component now accepts `ref` and spreads native HTML attributes
- `useId()` for accessible label/input association in `InputField` and `SelectMenu`
- React Portal rendering for `SystemDialog` and `ToastContainer`
- `aria-busy` and `aria-disabled` on `Button` when `loading={true}`
- New form components: `Checkbox`, `Toggle`, `Textarea`, `RadioGroup`
- New UI primitives: `Tooltip`, `Badge`, `Skeleton`, `Divider`
- New navigation components: `Breadcrumb`, `Pagination`
- New overlay component: `Drawer`
- `ThemeProvider` for runtime theme customization via CSS custom properties
- Vitest test suite with tests for core components
- `CHANGELOG.md` and `CONTRIBUTING.md`
- `type-check` script in package.json

### Fixed

- Compile `dist/styles.css` during the library build so consumers receive standalone CSS without requiring Tailwind CSS
- Moved `next`, `@mdx-js/*`, `prism-react-renderer` from `dependencies` to `devDependencies` — consumers no longer install the entire doc site stack
- Moved `react`, `react-dom`, `framer-motion` from `dependencies` to `devDependencies` (already in `peerDependencies`)

### Changed

- Expanded package metadata, README discovery content, social metadata, and visibility documentation for npm, GitHub, and agent search
- Updated README: component count from 17 to 30+, imports use `@mdrbx/nerv-ui`, added installation section
- Updated `docs/COMPONENTS.md` with Phase 3-5 component documentation
- All code examples use `from "@mdrbx/nerv-ui"` instead of `from "@/components"`

## [1.0.0] - 2025-06-01

### Added

- Phase 1 — 11 core interface components: `EmergencyBanner`, `TerminalDisplay`, `TargetingContainer`, `HexGridBackground`, `Button`, `InputField`, `SelectMenu`, `SyncProgressBar`, `DataGrid`, `SystemDialog`, `NavigationTabs`
- Phase 2 — 6 advanced components: `TitleScreen`, `MagiSystemPanel`, `SyncRatioChart`, `CountdownTimer`, `SeeleMonolith`, `ClassifiedOverlay`
- Phase 3 — Toast system (`ToastProvider`, `ToastContainer`, `useToast`), `WireframeLoader`, `Card`, `Accordion`
- Phase 4 — Chart components: `BarChart`, `Gauge`, `PieChart`
- Phase 5 — Video-reference components: `StatusStamp`, `SegmentDisplay`, `SurveillanceGrid`, `PatternAlert`, `TargetingReticle`, `PilotCard`
- NERV color palette and typography via Tailwind CSS 4 `@theme`
- Tailwind preset (`tailwind.preset.js`)
- Dual CJS/ESM build via tsup
- GitHub Pages documentation site with MDX
- GitHub Actions CI/CD for deployment

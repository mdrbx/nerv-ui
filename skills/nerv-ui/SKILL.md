---
name: nerv-ui
description: Build original, accessible React command-center and FUI interfaces with @mdrbx/nerv-ui v2.0 (5 visual worlds: Original, Modern, Mono, Wille, Blueprint). Use for dashboards, real-time telemetry consoles, AI agent monitors, surveillance walls, authentication terminals, or sharp industrial HUD applications in React, Vite, or Next.js.
compatibility: React 18 or 19 project with Node.js and npm. Zero Tailwind CSS and zero Framer Motion required. Optional peers: three (for /3d) and @xyflow/react (for /flow).
---

# NERV-UI v2.0

Use this skill when a React application needs an original, high-contrast command-center or FUI interface with typed, accessible, theme-reactive components. Prefer the published `@mdrbx/nerv-ui` package (or its shadcn registry) over recreating lookalike primitives.

Do not use it for a non-React app, a soft rounded consumer marketing page, or when asked to copy a copyrighted screen verbatim. Create original labels, telemetry data, layouts, and operational copy.

## Detect and install

Supports React 18 and 19 in Vite, Next.js App Router, Remix, or any standard React build. **Zero Tailwind CSS** and **zero Framer Motion** required.

```bash
npm install @mdrbx/nerv-ui
```

Optional peers only when using 3D terrain or React Flow diagrams:

```bash
npm install three          # only for @mdrbx/nerv-ui/3d (TopoMap)
npm install @xyflow/react  # only for @mdrbx/nerv-ui/flow (LogicFlow)
```

Or pull individual components / composite blocks via shadcn CLI:

```bash
npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/nerv-ui.json
npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/nerv-sync-block.json
```

Import the strictly scoped stylesheet once and wrap your NERV-UI region in `<NervShell>`:

```tsx
import { NervShell, NervTooltipProvider, NervToastProvider } from "@mdrbx/nerv-ui";
import "@mdrbx/nerv-ui/styles.css";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <NervShell defaultTheme="original" persistKey="ops-app" grid scanlines fxShortcut>
      <NervTooltipProvider>
        <NervToastProvider>{children}</NervToastProvider>
      </NervTooltipProvider>
    </NervShell>
  );
}
```

For Next.js App Router, inject zero-FOUC theme hydration from the Server-Component-safe subpath `@mdrbx/nerv-ui/server`:

```tsx
import Script from "next/script";
import { getNervThemeInitScript } from "@mdrbx/nerv-ui/server";
// Inside RootLayout <body>:
<Script id="nerv-theme-init" strategy="beforeInteractive">
  {getNervThemeInitScript({ storageKey: "ops-app", defaultTheme: "original" })}
</Script>
```

Add `"use client"` on interactive Next.js pages or layout wrappers that render stateful hooks or `<NervShell>`.

## Five built-in visual worlds

Choose `defaultTheme` to fit the user's operational context:
- `original`: 1995 broadcast obsidian, phosphor amber, vermilion alert, cel-mint telemetry.
- `modern`: Tactical deep zinc FUI, Geist Sans/Mono, crisp gold telemetry, photographic GPU bloom.
- `mono`: Zero-chroma archival grayscale where deterministic shapes and text carry all state.
- `wille`: Rebuild tactical navy with optical cyan and sync-magenta rails.
- `blueprint`: Daylight archival drafting paper light theme with carbon ink and vermilion stamps.

## Design rules

- Wrap NERV-UI subtrees in `<NervShell>`. Every CSS selector is scoped under `.nerv-shell` so host chrome stays untouched, and portaled overlays inherit theme tokens automatically via `<NervPortalScope>`.
- Use semantic `tone` props (`"accent" | "nominal" | "warning" | "alert" | "info" | "harmonic" | "neutral"`) instead of hardcoded hex colors so every screen switches cleanly across all 5 themes (including daylight `blueprint` and zero-chroma `mono`).
- Never flash or strobe faster than 3 Hz (WCAG 2.3.1). Prefer the shared `subscribeNervClock` / `useNervBeat` clock and `AlertFlash` / `EmergencyTakeover`, which clamp rates automatically.
- Respect `prefers-reduced-motion`, preserve visible keyboard focus, native labels (`useId`), and non-color status cues (`Badge` glyphs).
- Keep Web Audio SFX (`sfx` prop) OFF by default unless the user opts in.
- Optionally mount `<NervPostLayer />` from `@mdrbx/nerv-ui/post` (zero external deps, automatic WebGPU → WebGL2 → Canvas 2D cascade) and annotate sticky headers with `data-bloom-occlude=""` and selective glow emitters with `data-bloom="box"`.

## Reliable building blocks

<!-- catalog:start -->
Accordion, AlertDialog, AlertFlash, AntiLBarrier, AreaChart, Badge, BarChart, Breadcrumb, Button, Card, Checkbox, ClassifiedOverlay, Collapsible, Combobox, CommandPalette, Connectors, Countdown, DataGrid, Dialog, Divider, Drawer, DropdownMenu, DummyOverride, EmergencyBanner, EmergencyHex, EmergencyTakeover, FileUpload, Gauge, GradientStatusBar, HelixMonitor, HexField, Input, LaunchSequence, LevelBars, LimiterRelease, LineChart, LogicFlow, Meter, MonitorOverlay, NervPortalScope, NervPostEngine, NervPostLayer, NervShell, NervToastProvider, NervTooltipProvider, OffsetStrips, Pagination, PatternSpectrum, PhasePlot, PhaseStatusStack, PieChart, PlugDepthGauge, Popover, Progress, RadioGroup, Scope, SealingGlyphs, SeeleMonolith, SegmentedControl, Select, SevenSegment, Skeleton, Slider, StatTile, StatusPlate, StatusStamp, Stepper, SurveillanceWall, Switch, SyncBlock, SyncProvider, SystemMap, Tabs, TargetingReticle, TerminalConsole, Textarea, TitleScreen, ToggleGroup, Tooltip, TopoMap, UnitDossier, Waveform, WireframeLoader, WunderHud, useNervToast, useOptionalSyncModel, useSyncModel
<!-- catalog:end -->

Read [the recipes](references/recipes.md) before composing dashboards, real-time sync consoles, agent monitors, or authentication terminals. Read [the component catalogue](references/component-catalog.md) when selecting components and subpaths.

## Skill installation

The canonical skill sources live in `skills/` (exposed in-repo via symlinks at `.agents/skills/` and `.claude/skills/`):

```bash
# Build new interfaces with NERV-UI v2.0
npx skills add https://github.com/mdrbx/nerv-ui --skill nerv-ui

# Migrate an existing v1.x codebase to v2.0.0 automatically
npx skills add https://github.com/mdrbx/nerv-ui --skill nerv-ui-migrate-v2
```

## Verification

After implementation, run type-check and build. Verify `@mdrbx/nerv-ui/styles.css` is imported once, the UI is wrapped in `<NervShell>`, every imported symbol matches an exported v2 name, keyboard navigation works across Base UI controls, and the interface remains clear in both `blueprint` (light) and `mono` (grayscale) themes as well as with `prefers-reduced-motion`.

---
name: nerv-ui-migrate-v2
description: Migrate an existing React, Vite, or Next.js application from @mdrbx/nerv-ui v1.x (1.0.x) to @mdrbx/nerv-ui v2.0.0. Use when upgrading a codebase that imports ThemeProvider, InputField, SelectMenu, Toggle, NavigationTabs, SystemDialog, SyncProgressBar, SegmentDisplay, CountdownTimer, SyncRatioChart, HexGridBackground, PatternAlert, MagiSystemPanel, SurveillanceGrid, TerminalDisplay, PilotCard, TargetingContainer, framer-motion, or @mdrbx/nerv-ui/tailwind.preset.
compatibility: React 18 or 19 codebase currently depending on @mdrbx/nerv-ui@^1.x. Works in Vite, Next.js App Router, Pages Router, or Remix with zero Tailwind CSS and zero Framer Motion required after migration.
---

# NERV-UI Migration Skill (v1.x → v2.0.0)

Use this skill to perform a clean, deterministic, zero-regression upgrade of any React codebase from `@mdrbx/nerv-ui@1.x` to `@mdrbx/nerv-ui@2.0.0`.

NERV-UI v2.0.0 is a clean-break major version:
- **Zero Tailwind CSS** and **zero Framer Motion** dependencies (replaced by a standalone, 100% `.nerv-shell`-scoped CSS bundle + unified 500 ms `NervClock`).
- **All interactive primitives rebuilt on `@base-ui/react`** with scoped `document.body` portals (`<NervPortalScope>`).
- **5 built-in visual worlds** (`original`, `modern`, `mono`, `wille`, `blueprint`) driven by semantic `tone` tokens instead of hardcoded `color` names.

Read [the exhaustive symbol & prop map](references/symbol-map.md) and [before/after migration recipes](references/before-after.md) before editing files.

---

## Step 1 — Preflight inventory

Before changing code, scan the repository for every v1 touchpoint:

1. Check `package.json` for `@mdrbx/nerv-ui`, `framer-motion`, and Tailwind CSS config files referencing `@mdrbx/nerv-ui/tailwind.preset`.
2. Search all `.ts`, `.tsx`, `.js`, `.jsx`, and `.css` files for:
   - Imports from `@mdrbx/nerv-ui`
   - Legacy v1 CSS classes: `.hazard-stripes`, `nerv-text-shadow-`, `nerv-border-glow-`, `.camera-overlay-`, `--color-nerv-`
   - Legacy `color="orange" | "cyan" | "green" | "red" | "magenta"` props passed to NERV-UI components.

Confirm whether the host app uses `framer-motion` or Tailwind CSS for its **own** non-NERV components before uninstalling them.

---

## Step 2 — Upgrade packages & remove v1 build glue

```bash
npm install @mdrbx/nerv-ui@^2.0.0
```

- If `framer-motion` was only installed for NERV-UI v1, remove it:
  ```bash
  npm uninstall framer-motion
  ```
- Remove any `presets: [require("@mdrbx/nerv-ui/tailwind.preset")]` or `@import "@mdrbx/nerv-ui/tailwind.preset"` entry from `tailwind.config.*` or global CSS.
- Install optional peers **only** if the migrated app uses 3D terrain or React Flow diagrams:
  ```bash
  npm install three          # only if using TopoMap (@mdrbx/nerv-ui/3d)
  npm install @xyflow/react  # only if using LogicFlow (@mdrbx/nerv-ui/flow)
  ```
- Ensure `@mdrbx/nerv-ui/styles.css` is imported **once** at the application entry point (e.g., `app/layout.tsx` or `src/main.tsx`).

---

## Step 3 — Replace `ThemeProvider` with `NervShell` (+ Zero-FOUC SSR)

1. Replace `<ThemeProvider>` with `<NervShell defaultTheme="original" persistKey="app-nerv" grid scanlines>`.
   - If v1 passed runtime token overrides via `<ThemeProvider theme={{ ... }}>`, pass them via `<NervShell tokens={{ "--nerv-accent": "..." }}>` (renaming `--color-nerv-*` keys to `--nerv-*`).
2. Wrap the inner subtree with `<NervTooltipProvider>` and `<NervToastProvider>` if the app uses tooltips or toasts (replacing `ToastContainer`).
3. **Next.js App Router only**: add `"use client"` to the shell wrapper component and inject the zero-FOUC init script in `app/layout.tsx` using the Server-Component-safe subpath `@mdrbx/nerv-ui/server`:

```tsx
import Script from "next/script";
import { getNervThemeInitScript } from "@mdrbx/nerv-ui/server";
import "@mdrbx/nerv-ui/styles.css";

// Inside RootLayout <body>:
<Script id="nerv-theme-init" strategy="beforeInteractive">
  {getNervThemeInitScript({ storageKey: "app-nerv", defaultTheme: "original" })}
</Script>
```

---

## Step 4 — Apply component renames & watch high-risk prop traps

Consult [references/symbol-map.md](references/symbol-map.md) for every single symbol. Pay special attention to these **breaking prop inversions and schema changes** (silent logic bugs if missed):

1. **`ClassifiedOverlay` boolean inversion**:
   - v1 `isUnlocked={bool}` → v2 **`locked={!bool}`** (INVERTED!)
   - v1 `text="..."` → v2 `classification="..."`
2. **`AccordionItem` removed**:
   - Replace `<Accordion><AccordionItem id="a" title="T">...</AccordionItem></Accordion>` with `<Accordion items={[{ value: "a", title: "T", content: ... }]} />`.
3. **Semantic `tone` replaces hardcoded `color`**:
   - `"orange"` → `"accent"` (or `"warning"`)
   - `"green"` → `"nominal"`
   - `"red"` → `"alert"`
   - `"cyan"` → `"info"`
   - `"magenta"` → `"harmonic"`
4. **`DataGrid` schema**:
   - `data={rows}` → `rows={rows}`
   - Column `type`: `"int" | "float"` → `"number"`, `"datetime"` → `"date"`
5. **`PhaseStatusStack` & `GradientStatusBar` schemas**:
   - `PhaseStatusStack`: `items` → `phases`, `status: "ok" | "danger"` → `"nominal" | "alert"`, numeric `value` + optional `readout`.
   - `GradientStatusBar`: zones use `{ id: string, label: string, weight: number, tone: NervTone }`.
6. **`SeeleMonolith` & `StatusStamp` prop renames**:
   - `SeeleMonolith`: `id` → `number`, `isSpeaking` → `speaking`.
   - `StatusStamp`: `rotation` → `rotateDeg` (`repeat`, `repeatRows`, `repeatCols`, `subtitle`, `blink` are all supported in v2).
7. **`TerminalDisplay` → `TerminalConsole`**:
   - `lines` changed from `string[]` to `TerminalLine[]` (`{ id: string, text: string, timestamp?: string, tone?: NervTone }`).
   - Add `interactive={false}` and `typewriter` if reproducing v1 read-only streaming logs.
8. **`Badge`, `Card`, `EmergencyBanner`, `Toast`**:
   - `Badge`: `label="OK"` → `<Badge tone="nominal">OK</Badge>`.
   - `Card`: `variant="hud" | "video" | "alert"` → `variant="chassis" | "telemetry" | "monolith" | "vote" | "episode"` (add `bracketed` for HUD corners).
   - `EmergencyBanner`: `severity` → `tone`, `text` → `title`, `subtext` → `subtitle`.
   - `useToast()` → `useNervToast()` (`toast.add({ title, description, tone })`).
9. **`PatternAlert` & `CameraOverlayPlate`**:
   - For blood-type classification + `LIVE` optical camera framing, migrate to `<PatternSpectrum pattern="blue" cameraPlaque />`.
   - For strobe alert ribbons or full-screen emergency takeovers, migrate to `<AlertFlash />` or `<EmergencyTakeover />`.
10. **`MagiSystemPanel` & `SyncRatioChart`**:
    - `MagiSystemPanel` → `<SystemMap mode="triad" />` (plus `<LogicFlow />` from `@mdrbx/nerv-ui/flow` for intrusion graphs).
    - `SyncRatioChart` → `<SyncBlock />` (or `<Waveform />` / `<LineChart />`).

---

## Step 5 — Migrate v1 CSS utilities & tokens

Replace legacy v1 global classes and tokens with `.nerv-shell`-scoped equivalents:

| v1 CSS class / token | v2 `.nerv-shell` equivalent |
| --- | --- |
| `.hazard-stripes` | `.nerv-hazard-tape` (add `.nerv-hazard-animated` for motion) |
| `.nerv-text-shadow-*` | `text-shadow: var(--nerv-text-glow)` |
| `.nerv-border-glow-*` | `box-shadow: var(--nerv-glow)` or `var(--nerv-alert-glow)` |
| `--color-nerv-orange` | `var(--nerv-accent)` |
| `--color-nerv-green` | `var(--nerv-nominal)` |
| `--color-nerv-red` | `var(--nerv-alert)` |
| `--color-nerv-cyan` | `var(--nerv-info)` |
| `--color-nerv-bg` / `--color-nerv-surface` | `var(--nerv-bg)` / `var(--nerv-surface)` |

Because v2 scopes every rule under `.nerv-shell`, verify that every migrated NERV component renders **inside** `<NervShell>`.

---

## Step 6 — Verification gate (mandatory before finishing)

Run and confirm every check passes cleanly:

1. **Zero remaining v1 imports or presets**: grep the repo for `ThemeProvider`, `InputField`, `SelectMenu`, `NavigationTabs`, `SystemDialog`, `SyncProgressBar`, `SegmentDisplay`, `CountdownTimer`, `SyncRatioChart`, `HexGridBackground`, `PatternAlert`, `MagiSystemPanel`, `SurveillanceGrid`, `TerminalDisplay`, `PilotCard`, `TargetingContainer`, `AccordionItem`, `tailwind.preset`, and `isUnlocked`.
2. **Type-check & build**: run `tsc --noEmit` and the project's production build (`vite build` / `next build`).
3. **Runtime visual & accessibility sanity check**:
   - Confirm overlays (`Dialog`, `Select`, `Popover`, `Tooltip`, `Toast`) inherit theme tokens inside `<NervPortalScope>`.
   - Verify keyboard navigation across migrated Base UI forms/tabs/dialogs.
   - Check that `defaultTheme="original"` preserves the classic v1 aesthetic, and test switching to `modern` or `blueprint` (light) if the app exposes a theme switcher.

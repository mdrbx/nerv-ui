# NERV-UI v1.0.x → v2.0.0 Complete Symbol & Prop Map

Use this reference to translate every v1 symbol, prop, hook, and CSS utility into its exact v2.0.0 equivalent.

## 1. Renamed / Replaced Components & Hooks

| v1.0.x Symbol | v2.0.0 Equivalent | Subpath | Key Prop / Schema Changes |
| --- | --- | --- | --- |
| `ThemeProvider` | `NervShell` | `@mdrbx/nerv-ui` | Adds `theme`/`defaultTheme` (`original\|modern\|mono\|wille\|blueprint`), `density`, `fx`, `sfx`, `persistKey`, `grid`, `scanlines`, `tokens`. |
| `InputField` | `Input` | `@mdrbx/nerv-ui` | Native `useId` label wiring, `clearable`, `size` (`sm\|md\|lg`), `error`, `hint`. Drop `color`. |
| `SelectMenu` | `Select` | `@mdrbx/nerv-ui` | Base UI Select + `NervPortalScope`. `options: { value, label, disabled? }[]`, `onValueChange`. |
| `Toggle` | `Switch` | `@mdrbx/nerv-ui` | Base UI Switch. `checked`/`defaultChecked`, `onCheckedChange`. |
| `NavigationTabs` | `Tabs` | `@mdrbx/nerv-ui` | Base UI Tabs. `items: { value, label, content, disabled? }[]`, `defaultValue`/`value`. |
| `AccordionItem` | `Accordion` (`items`) | `@mdrbx/nerv-ui` | Remove `<AccordionItem>` JSX children and pass `items: { value, title, content, disabled? }[]`. |
| `SystemDialog` | `Dialog` / `AlertDialog` | `@mdrbx/nerv-ui` | General modals use `Dialog`. Destructive confirmations use `AlertDialog` (`onConfirm`, `onCancel`). |
| `ToastContainer` / `useToast` | `NervToastProvider` / `useNervToast` | `@mdrbx/nerv-ui` | Wrap app in `<NervToastProvider>`, then trigger with `toast.add({ title, description, tone })`. |
| `SyncProgressBar` | `Progress` / `Meter` | `@mdrbx/nerv-ui` | Indeterminate/task progress → `Progress`. Scalar range with `low`/`high`/`optimum` → `Meter`. |
| `SegmentDisplay` | `SevenSegment` | `@mdrbx/nerv-ui` | `value: string`, `height?: number`, `tone?: NervTone`. |
| `CountdownTimer` | `Countdown` | `@mdrbx/nerv-ui` | `initialSeconds`, `powerSource`/`defaultPowerSource` (`internal\|external`), `tempo`/`defaultTempo`, `digitHeight`. |
| `SyncRatioChart` | `SyncBlock` / `Waveform` / `LineChart` | `@mdrbx/nerv-ui` | Full multi-channel sync suite (`SyncBlock`), 3D harmonic ribbon (`Waveform`), or signed chart (`LineChart`). |
| `HexGridBackground` | `HexField` | `@mdrbx/nerv-ui` | `mode="background"` for decorative backdrop, or `holding\|neutralizing\|breaching\|spreading` for interactive monitor. |
| `PatternAlert` / `CameraOverlayPlate` | `PatternSpectrum` / `AlertFlash` / `EmergencyTakeover` | `@mdrbx/nerv-ui` | Blood Type spectral analyzer + `LIVE` plaque (`PatternSpectrum`), `<= 3 Hz` ribbon (`AlertFlash`), honeycomb takeover (`EmergencyTakeover`). |
| `MagiSystemPanel` | `SystemMap` + `LogicFlow` | `@mdrbx/nerv-ui` / `/flow` | `SystemMap mode="triad"` for 3-brain consensus slabs (`BALTHASAR-2`, `MELCHIOR-1`, `CASPER-3`), and `LogicFlow` for register graphs. |
| `SurveillanceGrid` | `SurveillanceWall` | `@mdrbx/nerv-ui` | `feeds: SurveillanceFeed[]` with optional `visualMode` (`radar\|thermal\|lidar\|wireframe`), `columns`, click-to-expand. |
| `TerminalDisplay` | `TerminalConsole` | `@mdrbx/nerv-ui` | `lines: TerminalLine[]` (`{ id, text, timestamp?, tone? }`), `interactive`, `typewriter`, `showLineNumbers`, `showCursor`, `onCommand`. |
| `PilotCard` | `UnitDossier` | `@mdrbx/nerv-ui` | `code`, `name`, `role`, `status`, `plugNumber`, `clearance`, `imageUrl`, `syncRatio`, `fields: { label, value, tone? }[]`. |
| `TargetingContainer` | `Card` + `MonitorOverlay` | `@mdrbx/nerv-ui` | Render `<Card bracketed>` with `<MonitorOverlay density="normal" showCrosshairs />` inside a `position: relative` container. |

## 2. Kept Components With Prop Changes

| Component | v1.0.x Prop(s) | v2.0.0 Prop(s) | Notes |
| --- | --- | --- | --- |
| `ClassifiedOverlay` | `isUnlocked`, `text` | **`locked` (INVERTED)**, `classification`, `reason` | **Critical**: `isUnlocked={open}` becomes `locked={!open}`. Uses native HTML `inert`. |
| `Badge` | `label`, `color`, `size`, `removable` | `children`, `tone`, `variant` (`solid\|outline\|subtle`), `showGlyph` | Deterministic geometric glyphs (`● ▲ ■ ◆`) keep `mono`/`blueprint` legible. |
| `Card` | `variant="hud\|video\|alert"`, `eyebrow`, `rounded` | `variant="chassis\|telemetry\|monolith\|vote\|episode"`, `subtitle`, `bracketed`, `tone` | Always sharp `0px` corners. |
| `EmergencyBanner` | `severity`, `text`, `subtext`, `visible` | `tone` (`alert\|warning\|info\|nominal`), `title`, `subtitle`, `code`, `action`, `onDismiss` | Conditionally render instead of `visible` prop. |
| `DataGrid` | `data`, `type="int\|float\|datetime"` | `rows`, `type="number\|date"`, `searchable`, `selectable`, `virtualized`, `getRowStatus` | Full `aria-sort` keyboard table. |
| `PhaseStatusStack` | `items`, `status="ok\|danger"` | `phases`, `status="nominal\|warning\|alert\|inactive"`, numeric `value` + `readout` | -- |
| `GradientStatusBar` | `zones: { start, end, color }[]`, `min`, `max` | `zones: { id, label, weight, tone }[]`, `value` (0–100) | -- |
| `SeeleMonolith` | `id`, `isSpeaking` | `number`, `speaking` | Smooth 60 fps Canvas voice-cadence equalizer. |
| `StatusStamp` | `rotation` | `rotateDeg`, `text`/`label`, `subtitle`, `repeat`, `repeatRows`, `repeatCols`, `blink` | Full tiled `REFUSED` wall restored via `repeat`. |
| `TargetingReticle` | `mode` | `mode="tracking\|shoot"`, `targetLabel`, `readouts`, `onLockChange` | Circular 1:1 vernier rings + Operation Yashima `shoot` mode. |
| `MonitorOverlay` | `density` | `density="sparse\|normal\|dense"`, `showCrosshairs`, `variant="monitor\|alert"` | Full-height optical scan sweep. |
| `Gauge` | `color` | `tone`, `variant="needle\|arc"`, `threshold`, `alertWhen="above\|below"` | Use `alertWhen="below"` for charge/battery gauges. |
| `FileUpload` | `maxSize` | `maxSizeBytes`, `sublabel`, `accept`, `onFilesChange`, `onReject` | Built-in rejection alerts. |
| `Divider` | `variant="dashed\|dotted"` | `dashed?: boolean`, `label`, `orientation` | -- |
| `Skeleton` | `variant`, `lines` | `width`, `height` | Compose multiple `<Skeleton />` lines in a flex column. |
| `TitleScreen` | `blocks` | `template` (`finale\|episode\|stacked\|eyecatch\|freeform`), `aspect` (`4/3\|16/9\|21/9\|1/1`), `palette`, `appearance` | Authentic Matisse-EB `scaleX(0.78)` compression across all aspect ratios. |

## 3. Color → Tone Translation

| v1 `color` | v2 `tone` | Meaning |
| --- | --- | --- |
| `"orange"` / `"amber"` | `"accent"` or `"warning"` | Primary operational highlight / caution |
| `"green"` | `"nominal"` | Healthy / locked / approved |
| `"red"` | `"alert"` | Critical / breach / refused |
| `"cyan"` / `"blue"` | `"info"` | Diagnostic / pattern blue / optical info |
| `"magenta"` / `"purple"` | `"harmonic"` | Secondary harmonic / sync phase |
| `"gray"` / `"white"` | `"neutral"` | Muted / inactive |

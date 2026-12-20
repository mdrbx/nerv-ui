# NERV-UI v2.0 Component Catalogue

All core components are imported from `@mdrbx/nerv-ui`. Heavy or specialized subsystems live in dedicated subpaths (`@mdrbx/nerv-ui/3d`, `@mdrbx/nerv-ui/flow`, `@mdrbx/nerv-ui/post`, `@mdrbx/nerv-ui/server`).

## Foundation & GPU
- `NervShell` (`@mdrbx/nerv-ui`): Scoped `.nerv-shell` root managing 5 themes (`original`, `modern`, `mono`, `wille`, `blueprint`), density, FX, SFX, persistence, and optional runtime `tokens` overrides.
- `NervPortalScope` (`@mdrbx/nerv-ui`): Propagates parent theme/density/FX tokens into portaled `document.body` overlays.
- `getNervThemeInitScript` (`@mdrbx/nerv-ui/server`): SSR-safe zero-FOUC hydration script with synchronous MutationObserver `.nerv-shell` stamping.
- `NervPostLayer` / `NervPostEngine` (`@mdrbx/nerv-ui/post`): Zero-plugin WebGPU → WebGL2 → Canvas 2D selective bloom, organic film grain, vignette, and CRT post-processing.

## Inputs & Forms (Base UI backed)
- `Button`: Variants `primary | solid | outline | ghost | danger | nominal`, sizes `sm | md | lg`, `loading` with `aria-busy`.
- `Input` / `Textarea`: Native `useId` label wiring, CSS `//` prefix, validation error states, optional character count.
- `Checkbox` / `Switch` / `RadioGroup`: Accessible keyboard-navigable state controls.
- `Slider` / `SegmentedControl` / `ToggleGroup`: Precision scalar control, inline radio switcher, multi-select circuit bank.
- `Select` / `Combobox`: Portal-scoped dropdown selector and searchable single/multi-chip combobox.
- `FileUpload`: Drag-and-drop accessible dropzone with `accept` and `maxSizeBytes` validation plus accessible rejection alerts.

## Display & Navigation
- `Card`: 5 variants (`chassis | telemetry | monolith | vote | episode`), optional `bracketed` corners and semantic `tone`.
- `Badge`: Non-color status glyphs (`●`, `▲`, `■`, `◆`) ensuring `mono` and `blueprint` clarity.
- `Accordion` / `Collapsible` / `Tabs`: Base UI disclosure & arrow-navigable tab decks.
- `Breadcrumb` / `Pagination` / `Stepper` / `Divider` / `Skeleton` / `EmergencyBanner`.

## Overlays & Portals
- `Dialog` / `AlertDialog` / `Drawer`: Focus-trapped modal dialog, destructive confirmation, and left/right/bottom tactical drawer.
- `Popover` / `Tooltip` (`NervTooltipProvider`) / `DropdownMenu`.
- `NervToastProvider` + `useNervToast`: Live-region notifications.
- `CommandPalette`: Global `⌘K / Ctrl+K` fuzzy command launcher.
- `ClassifiedOverlay`: Clearance lock veil using native HTML `inert` and grid stacking (zero clipping).

## Telemetry & Theme-Morphing Charts (`@mdrbx/nerv-ui` or `@mdrbx/nerv-ui/telemetry`)
- `StatTile` / `StatusPlate` (`aria-live`) / `Progress` / `Meter` / `LevelBars` / `PhaseStatusStack` / `GradientStatusBar`.
- `BarChart` (morphs into broadcast cel-mint energy plate in `original` and hairline FUI elsewhere).
- `LineChart` (signed ruler + limit alarm boxes), `AreaChart` (stacked/overlapping + curve & range switcher).
- `Gauge` (`needle | arc`, calibrated military bezel, `alertWhen="above" | "below"`), `PieChart` (`donut | pie` with 36-tick azimuth bezel), `SevenSegment` (vector SVG), `Countdown` (dual-scale `MM:SS` + `:CS` + `INTERNAL/EXTERNAL` & console mode lamps), `DataGrid` (`aria-sort`, search, selection, virtualization).

## Real-Time Synchronization & Crisis
- `SyncProvider`, `createSyncEngine`, `useSyncModel`, `useOptionalSyncModel`, `PhasePlot`, `Scope` (60 fps Canvas with harmonic tangling on phase loss), `OffsetStrips` (per-segment threshold coloring + stepped `LOCK/DRIFT/OUT` state tags), `SyncBlock` (complete composite).
- `Waveform`: Multi-strand 3D spectral harmonic ribbon oscilloscope with phase-locked vertical cross-section ellipses, counter-phase crimson echo bundle, `-5..+5` calibration rails, pointer hover perturbation, and click resonance impulses (`strands`, `echoStrands`, `showEllipses`, `interactive`).
- `HexField`: Interactive high-DPI Canvas A.T. Field (`holding | neutralizing | breaching | spreading | background`) with amber hazard chevron framing (`showFrame`, `jpBanner`), blue→emerald spectral gradient, persistent hover trails, organic Berserk contamination spread, and sector callout placards (`sectors`).
- `Connectors`: Multi-row beat-synced sideways-scrolling chevron connector wall (`rows`, `scrolling`, `seating | locked | severing | idle`).
- `EmergencyHex`, `EmergencyTakeover` (full-viewport interlocking honeycomb sweep with `data-bloom-cover` + Escape dismissal), `AlertFlash` (3 broadcast looks, hard-clamped `<= 3 Hz`).

## 3D, Flow & Signature Exclusives
- `TopoMap` / `evaluateTerrainElevation` (`@mdrbx/nerv-ui/3d`, requires `three`): 3D topographic wireframe + marching-squares contours + custom 2D `matrix` heightmaps + `spikes` + `zones` + `stackedLayers` + drag orbit/zoom.
- `LogicFlow` (`@mdrbx/nerv-ui/flow`, requires `@xyflow/react`): Pannable register-stack intrusion cascade.
- `SystemMap` (`@mdrbx/nerv-ui` & `@mdrbx/nerv-ui/flow`): Interlocking MAGI Triad consensus slabs with scrolling computing hex + Fleet topology with inter-tier SVG buses.
- `SurveillanceWall` (4 procedural sensor modes: `radar | thermal | lidar | wireframe`), `MonitorOverlay` (`density` grid + full-height sweep), `TargetingReticle` (circular rotating verniers + Operation Yashima `shoot` mode), `TerminalConsole` (REPL + `typewriter`), `TitleScreen` (Matisse-EB 78%X compression across 4 aspect ratios), `SeeleMonolith` (60 fps voice-cadence Canvas EQ), `StatusStamp` (single + tiled repeating `REFUSED` wall), `UnitDossier` (`imageUrl`, `plugNumber`, `clearance`, per-field tones), `WireframeLoader`.

## Canon Evangelion Instruments (TV 1995, End of Evangelion & Rebuild 1.11 → 3.0+1.01)
- `PatternSpectrum`: Blood-Type spectral wavelength analyzer (`PATTERN: BLUE | ORANGE | RED | GREEN`), human baseline envelope, and `LIVE` camera plaque.
- `PlugDepthGauge`: Three-column Entry Plug monitor with `+20..-∞` depth ladder, destabilizing Ego Border harmonic rings, and 3 vertical scrolling lifelines ECG channels.
- `DummyOverride`: Dual-mode cascading `DUMMY SYSTEM` override matrix (Ep. 18–19) and *End of Evangelion* `CODE 666` 5-MAGI firewall defense.
- `HelixMonitor`: 3D perspective-projected rotating A10 Nerve / DNA double helix with depth-shaded base-pair rungs and mutation highlights.
- `LaunchSequence`: Vertical linked-rail catapult launch checklist with sequential lock releases and battery-cell reserve bars.
- `SealingGlyphs`: Procedural Angel-Sealing Hex Glyphs (`strip`, monolithic `pillar`, rotating `ring` DSS Choker prism).
- `AntiLBarrier`: Rebuild 3.0+1.01 Paris Operation hexagonal purification radar with click-to-deploy auxiliary sealing pillars (`720s` window).
- `LimiterRelease`: Rebuild 2.22/3.33 `THE BEAST` & `CODE 777` articulated inhibitor rod ejection console escalating overload toward `400%`.
- `WunderHud`: Rebuild 3.33/3.0+1.01 AAA Wunder spherical AR bridge HUD with interactive pitch/roll horizon, scrolling altitude/Mach ladders, main engine boost, and NHG fleet bar.

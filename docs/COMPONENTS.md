# NERV-UI v2.0 Components Reference

For live interactive multi-theme stages, copyable code, and props tables, browse the [Interactive Component Catalog](https://mdrbx.github.io/nerv-ui/components/) or read [`apps/web/public/llms-full.txt`](../apps/web/public/llms-full.txt).

## Categories (80+ Modules)

- **Foundation & GPU (4)**: `NervShell`, `NervPortalScope`, `getNervThemeInitScript` (`@mdrbx/nerv-ui/server`), `NervPostLayer` / `NervPostEngine` (`@mdrbx/nerv-ui/post`)
- **Inputs & Forms (12)**: `Button`, `Input`, `Textarea`, `Checkbox`, `Switch`, `RadioGroup`, `Slider`, `SegmentedControl`, `ToggleGroup`, `Select`, `Combobox`, `FileUpload`
- **Display & Navigation (11)**: `Card`, `Badge`, `Accordion`, `Collapsible`, `Tabs`, `Breadcrumb`, `Pagination`, `Stepper`, `Divider`, `Skeleton`, `EmergencyBanner`
- **Overlays & Portals (9)**: `Dialog`, `AlertDialog`, `Drawer`, `Popover`, `Tooltip` (`NervTooltipProvider`), `DropdownMenu`, `NervToastProvider` / `useNervToast`, `CommandPalette`, `ClassifiedOverlay`
- **Telemetry & Theme-Morphing Charts (15)**: `StatTile`, `StatusPlate`, `Progress`, `Meter`, `LevelBars`, `PhaseStatusStack`, `GradientStatusBar`, `BarChart`, `LineChart`, `AreaChart`, `Gauge`, `PieChart`, `SevenSegment`, `Countdown`, `DataGrid`
- **Real-Time Sync & Crisis (12)**: `SyncProvider`, `createSyncEngine`, `useSyncModel`, `useOptionalSyncModel`, `PhasePlot`, `Scope`, `OffsetStrips`, `SyncBlock`, `Waveform`, `HexField`, `Connectors`, `EmergencyHex`, `EmergencyTakeover`, `AlertFlash`
- **3D, Flow & Signature Exclusives (12)**: `TopoMap` / `evaluateTerrainElevation` (`@mdrbx/nerv-ui/3d`), `LogicFlow` (`@mdrbx/nerv-ui/flow`), `SystemMap`, `SurveillanceWall`, `MonitorOverlay`, `TargetingReticle`, `TerminalConsole`, `TitleScreen`, `SeeleMonolith`, `StatusStamp`, `UnitDossier`, `WireframeLoader`
- **Canon TV 1995, End of Evangelion & Rebuild 1.11–3.0+1.01 (9)**: `PatternSpectrum`, `PlugDepthGauge`, `DummyOverride`, `HelixMonitor`, `LaunchSequence`, `SealingGlyphs`, `AntiLBarrier`, `LimiterRelease`, `WunderHud`

## 7 Copyable Composite Blocks (`apps/web/public/r/`)

- `nerv-sync-block` — Multi-Channel Synchronization Suite
- `magi-consensus-block` — MAGI Triad Voting + LogicFlow Intrusion + REPL
- `tactical-topo-block` — 3D Topographic Radar + Reticle + Perimeter Sensors
- `surveillance-deck-block` — Multi-Feed Intercept Wall + Countdown + AlertFlash
- `agent-ops-block` — Autonomous AI Agent Fleet Monitor + DataGrid v2
- `auth-terminal-block` — Zero-Trust Clearance Terminal + ClassifiedOverlay
- `incident-warroom-block` — Crisis War-Room + HexField + Connectors + Takeover
- `nerv-all` — Meta-item automatically installing the entire v2.0 ecosystem (88 items)

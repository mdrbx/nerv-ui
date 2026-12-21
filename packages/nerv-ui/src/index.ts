// NERV-UI v2.0 — Core & Primitives Exports

export { NervShell, NervPortalScope } from "./shell";
export type { NervShellProps } from "./shell";

export {
  NERV_THEMES,
  NERV_DENSITIES,
  NERV_FX_MODES,
  NERV_TONES,
  NERV_THEME_META,
  NERV_CANVAS_SKINS,
  NervShellContext,
  getNervCanvasSkin,
  getNervThemeInitScript,
  isNervTheme,
  isNervDensity,
  isNervFxMode,
  useNervShell,
  useNervTheme,
  useNervSkin,
  useNervDensity,
  useNervFx,
  useNervSfx,
} from "./theme";
export type {
  NervTheme,
  NervDensity,
  NervFxMode,
  NervTone,
  NervThemeMeta,
  NervCanvasSkin,
  NervShellContextValue,
  NervInitScriptOptions,
} from "./theme";

export {
  NERV_BEAT_MS,
  NERV_MAX_FLASH_HZ,
  clampFlashHz,
  safeFlashPeriodMs,
  subscribeNervClock,
  resetNervClock,
  usePrefersReducedMotion,
  useNervBeat,
} from "./clock";
export type { NervClockFrame, NervClockListener } from "./clock";

export {
  NERV_SFX_CUES,
  isNervSfxEnabled,
  setNervSfxEnabled,
  setNervSfxVolume,
  getNervSfxVolume,
  subscribeNervSfx,
  playNervSfx,
  resetNervSfx,
} from "./sfx";
export type { NervSfxCue } from "./sfx";

export { NERV_FONT_CSS_VARS, NERV_GOOGLE_FONTS_URL } from "./fonts";

export * from "./components";
export * from "./telemetry";
export * from "./realtime";
export * from "./command";
export * from "./canon";
export { SystemMap } from "./flow/SystemMap";
export type {
  SystemMapProps,
  TriadNode,
  TriadVoteState,
  FleetNode,
} from "./flow/SystemMap";

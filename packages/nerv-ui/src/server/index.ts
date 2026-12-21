/**
 * Server-safe exports usable inside Next.js Server Components (layout.tsx, route handlers, etc.)
 * without triggering "use client" boundaries.
 */

export {
  NERV_THEMES,
  NERV_DENSITIES,
  NERV_FX_MODES,
  NERV_TONES,
  NERV_THEME_META,
  isNervTheme,
  isNervDensity,
  isNervFxMode,
} from "../theme/types";
export type {
  NervTheme,
  NervDensity,
  NervFxMode,
  NervTone,
  NervThemeMeta,
} from "../theme/types";

export { NERV_CANVAS_SKINS, getNervCanvasSkin } from "../theme/skins";
export type { NervCanvasSkin } from "../theme/skins";

export { getNervThemeInitScript } from "../theme/init-script";
export type { NervInitScriptOptions } from "../theme/init-script";

export { NERV_FONT_CSS_VARS, NERV_GOOGLE_FONTS_URL } from "../fonts";
export { NERV_BEAT_MS, NERV_MAX_FLASH_HZ, clampFlashHz, safeFlashPeriodMs } from "../clock/core";

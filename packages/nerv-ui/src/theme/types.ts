export const NERV_THEMES = [
  "original",
  "modern",
  "mono",
  "wille",
  "blueprint",
] as const;

export type NervTheme = (typeof NERV_THEMES)[number];

export const NERV_DENSITIES = ["compact", "normal", "comfortable"] as const;
export type NervDensity = (typeof NERV_DENSITIES)[number];

export const NERV_FX_MODES = ["off", "css", "gpu"] as const;
export type NervFxMode = (typeof NERV_FX_MODES)[number];

export const NERV_TONES = [
  "accent",
  "nominal",
  "warning",
  "alert",
  "info",
  "harmonic",
  "neutral",
] as const;
export type NervTone = (typeof NERV_TONES)[number];

export interface NervThemeMeta {
  id: NervTheme;
  label: string;
  jpLabel: string;
  tagline: string;
  colorScheme: "dark" | "light";
  defaultFx: NervFxMode;
  supportsHalation: boolean;
}

export const NERV_THEME_META: Record<NervTheme, NervThemeMeta> = {
  original: {
    id: "original",
    label: "Original",
    jpLabel: "壱九九五",
    tagline: "1995 broadcast obsidian, phosphor amber, vermilion & cel-mint",
    colorScheme: "dark",
    defaultFx: "css",
    supportsHalation: true,
  },
  modern: {
    id: "modern",
    label: "Modern",
    jpLabel: "現代戦術",
    tagline: "Deep zinc tactical FUI with Geist typography & gold telemetry",
    colorScheme: "dark",
    defaultFx: "gpu",
    supportsHalation: true,
  },
  mono: {
    id: "mono",
    label: "Mono",
    jpLabel: "単色記録",
    tagline: "Zero-chroma archival grayscale where shape & text carry state",
    colorScheme: "dark",
    defaultFx: "off",
    supportsHalation: false,
  },
  wille: {
    id: "wille",
    label: "Wille",
    jpLabel: "戦艦仕様",
    tagline: "Rebuild tactical navy with optical cyan & sync-magenta rails",
    colorScheme: "dark",
    defaultFx: "css",
    supportsHalation: true,
  },
  blueprint: {
    id: "blueprint",
    label: "Blueprint",
    jpLabel: "設計図面",
    tagline: "Daylight archival drafting paper, carbon ink & vermilion stamps",
    colorScheme: "light",
    defaultFx: "off",
    supportsHalation: false,
  },
};

export function isNervTheme(value: unknown): value is NervTheme {
  return typeof value === "string" && (NERV_THEMES as readonly string[]).includes(value);
}

export function isNervDensity(value: unknown): value is NervDensity {
  return typeof value === "string" && (NERV_DENSITIES as readonly string[]).includes(value);
}

export function isNervFxMode(value: unknown): value is NervFxMode {
  return typeof value === "string" && (NERV_FX_MODES as readonly string[]).includes(value);
}

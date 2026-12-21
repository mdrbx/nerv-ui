import type { NervTheme } from "./types";

/**
 * Calibrated visual skin for Canvas 2D, SVG geometry, and Three.js renderers
 * that cannot directly read CSS custom properties inside render loops.
 */
export interface NervCanvasSkin {
  theme: NervTheme;
  colorScheme: "dark" | "light";
  background: string;
  surface: string;
  grid: string;
  axis: string;
  ink: string;
  inkMuted: string;
  accent: string;
  nominal: string;
  warning: string;
  alert: string;
  info: string;
  harmonic: string;
  strokeWidth: number;
  glowBlur: number;
  hexFillAlpha: number;
  hexStrokeAlpha: number;
  topoContourPrimary: string;
  topoContourSecondary: string;
  topoPeak: string;
  monoFont: string;
}

export const NERV_CANVAS_SKINS: Record<NervTheme, NervCanvasSkin> = {
  original: {
    theme: "original",
    colorScheme: "dark",
    background: "#060405",
    surface: "#0d0708",
    grid: "rgba(240, 135, 36, 0.16)",
    axis: "rgba(240, 135, 36, 0.45)",
    ink: "#f4e8dc",
    inkMuted: "rgba(244, 232, 220, 0.58)",
    accent: "#f08724",
    nominal: "#5ee39b",
    warning: "#f5b731",
    alert: "#e31c18",
    info: "#4c96ff",
    harmonic: "#e056fd",
    strokeWidth: 1.4,
    glowBlur: 10,
    hexFillAlpha: 0.14,
    hexStrokeAlpha: 0.62,
    topoContourPrimary: "#f08724",
    topoContourSecondary: "#5ee39b",
    topoPeak: "#e31c18",
    monoFont: '"Share Tech Mono", monospace',
  },
  modern: {
    theme: "modern",
    colorScheme: "dark",
    background: "#09090b",
    surface: "#141417",
    grid: "rgba(255, 255, 255, 0.08)",
    axis: "rgba(255, 255, 255, 0.22)",
    ink: "#f4f4f6",
    inkMuted: "#9f9fa9",
    accent: "#d5b465",
    nominal: "#4ade80",
    warning: "#e5a93c",
    alert: "#e0361c",
    info: "#6b7ee6",
    harmonic: "#a78bfa",
    strokeWidth: 1.2,
    glowBlur: 6,
    hexFillAlpha: 0.1,
    hexStrokeAlpha: 0.42,
    topoContourPrimary: "#d5b465",
    topoContourSecondary: "#6b7ee6",
    topoPeak: "#e0361c",
    monoFont: '"Geist Mono", monospace',
  },
  mono: {
    theme: "mono",
    colorScheme: "dark",
    background: "#080808",
    surface: "#131313",
    grid: "rgba(255, 255, 255, 0.09)",
    axis: "rgba(255, 255, 255, 0.26)",
    ink: "#e8e8e8",
    inkMuted: "#969696",
    accent: "#f2f2f2",
    nominal: "#cfcfcf",
    warning: "#d8d8d8",
    alert: "#ffffff",
    info: "#b5b5b5",
    harmonic: "#8c8c8c",
    strokeWidth: 1.2,
    glowBlur: 0,
    hexFillAlpha: 0.09,
    hexStrokeAlpha: 0.48,
    topoContourPrimary: "#e8e8e8",
    topoContourSecondary: "#7a7a7a",
    topoPeak: "#ffffff",
    monoFont: '"Geist Mono", monospace',
  },
  wille: {
    theme: "wille",
    colorScheme: "dark",
    background: "#040912",
    surface: "#0b1629",
    grid: "rgba(56, 232, 255, 0.14)",
    axis: "rgba(56, 232, 255, 0.4)",
    ink: "#e4f2ff",
    inkMuted: "rgba(208, 232, 255, 0.62)",
    accent: "#38e8ff",
    nominal: "#3ef2a5",
    warning: "#ffb020",
    alert: "#ff3b30",
    info: "#6ea8ff",
    harmonic: "#ff4da6",
    strokeWidth: 1.35,
    glowBlur: 9,
    hexFillAlpha: 0.13,
    hexStrokeAlpha: 0.56,
    topoContourPrimary: "#38e8ff",
    topoContourSecondary: "#ff4da6",
    topoPeak: "#ff3b30",
    monoFont: '"Share Tech Mono", monospace',
  },
  blueprint: {
    theme: "blueprint",
    colorScheme: "light",
    background: "#f3efe6",
    surface: "#fbf9f4",
    grid: "rgba(19, 74, 142, 0.13)",
    axis: "rgba(20, 19, 17, 0.36)",
    ink: "#1a1917",
    inkMuted: "#544f47",
    accent: "#134a8e",
    nominal: "#146c43",
    warning: "#a85000",
    alert: "#c42318",
    info: "#215ea8",
    harmonic: "#7d2c8d",
    strokeWidth: 1.25,
    glowBlur: 0,
    hexFillAlpha: 0.08,
    hexStrokeAlpha: 0.42,
    topoContourPrimary: "#134a8e",
    topoContourSecondary: "#544f47",
    topoPeak: "#c42318",
    monoFont: '"Courier Prime", monospace',
  },
};

export function getNervCanvasSkin(theme: NervTheme): NervCanvasSkin {
  return NERV_CANVAS_SKINS[theme];
}

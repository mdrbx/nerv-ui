# NERV-UI v2.0 // Design Tokens & Scoped CSS Architecture

NERV-UI v2.0 ships a standalone stylesheet (`@mdrbx/nerv-ui/styles.css`) compiled by LightningCSS, with no Tailwind CSS or runtime CSS-in-JS required.

Every selector in the stylesheet is strictly scoped under `.nerv-shell` (enforced by automated tests in `packages/nerv-ui/src/styles/styles.scoping.test.ts`), guaranteeing zero global resets and zero leakage into host application styles.

---

## 1. Five Built-In Themes (`data-theme`)

Apply via `<NervShell theme="original | modern | mono | wille | blueprint">`, or load an individual theme stylesheet from `@mdrbx/nerv-ui/themes/<name>.css`.

| Theme | Palette Character | Color Scheme | Default FX | Halation |
| --- | --- | --- | --- | --- |
| `original` | 1995 broadcast obsidian, phosphor amber `#ff9900`, broadcast vermilion `#ff2a1f`, cel-mint `#42e695` | Dark | `css` | On |
| `modern` | Deep zinc `#09090b`, Geist Sans/Mono, warm architectural gold `#d5b465`, matte crimson `#e0361c` | Dark | `css` | On |
| `mono` | Zero-chroma archival monochrome `#060606` / `#f4f4f6`, non-color geometric signifiers (`● ▲ ■ ◆`) | Dark | `off` | Off |
| `wille` | Rebuild tactical naval `#040a14`, electric cyan `#22d3ee`, hot magenta `#f43f8e`, signal green `#34d399` | Dark | `css` | On |
| `blueprint` | Daylight technical drafting paper `#f5f1e6`, deep Prussian navy ink `#0e2240`, ochre & vermilion ink | Light | `off` | Off |

---

## 2. Semantic Color Tokens (`--nerv-*`)

Never hardcode colors inside components. Every React primitive, SVG chart, Canvas skin (`NERV_CANVAS_SKINS`), Three.js mesh, and GPU post-processing profile (`POST_THEME_PROFILES`) reads from this vocabulary:

| Token Group | Custom Properties |
| --- | --- |
| **Surfaces** | `--nerv-bg`, `--nerv-bg-elevated`, `--nerv-surface`, `--nerv-surface-2`, `--nerv-surface-hover`, `--nerv-surface-active`, `--nerv-overlay` |
| **Ink / Text** | `--nerv-ink`, `--nerv-ink-strong`, `--nerv-ink-muted`, `--nerv-ink-subtle` |
| **Semantic Tones** | `--nerv-accent`, `--nerv-accent-ink`, `--nerv-accent-soft`, `--nerv-nominal`, `--nerv-nominal-ink`, `--nerv-nominal-soft`, `--nerv-warning`, `--nerv-warning-ink`, `--nerv-warning-soft`, `--nerv-alert`, `--nerv-alert-text`, `--nerv-alert-ink`, `--nerv-alert-soft`, `--nerv-info`, `--nerv-info-ink`, `--nerv-info-soft`, `--nerv-harmonic`, `--nerv-harmonic-soft` |
| **Structure** | `--nerv-border`, `--nerv-border-strong`, `--nerv-border-soft`, `--nerv-border-width`, `--nerv-radius`, `--nerv-focus-ring`, `--nerv-grid-color` |
| **Glow / Halation** | `--nerv-accent-glow`, `--nerv-nominal-glow`, `--nerv-warning-glow`, `--nerv-alert-glow`, `--nerv-info-glow`, `--nerv-text-glow` |

---

## 3. Density Scale (`data-density="compact" | "normal" | "comfortable"`)

Defined in `packages/nerv-ui/src/styles/tokens.css`:

- Spacing ramp: `--nerv-space-1`, `--nerv-space-2`, `--nerv-space-3`, `--nerv-space-4`, `--nerv-space-5`, `--nerv-space-6`, `--nerv-space-8`
- Control heights: `--nerv-control-sm`, `--nerv-control-md`, `--nerv-control-lg`
- Type scale: `--nerv-text-2xs`, `--nerv-text-xs`, `--nerv-text-sm`, `--nerv-text-base`, `--nerv-text-md`, `--nerv-text-lg`, `--nerv-text-xl`, `--nerv-text-2xl`, `--nerv-text-3xl`

---

## 4. Typography & Motion Tokens

- **Fonts (9 slots with fallback stacks)**: `--nerv-font-mincho` (Shippori Mincho B1), `--nerv-font-display` (League Gothic / Geist), `--nerv-font-label` (Barlow Condensed / Geist), `--nerv-font-title`, `--nerv-font-body`, `--nerv-font-mono` (Share Tech Mono / Geist Mono), `--nerv-font-wide` (Archivo), `--nerv-font-type` (Courier Prime).
- **Unified Motion**: `--nerv-beat: 500ms` (2 Hz master beat), `--nerv-dur-fast: 110ms`, `--nerv-dur-med: 180ms`, `--nerv-dur-slow: 320ms`, `--nerv-ease-out: cubic-bezier(0.23, 1, 0.32, 1)`.
- **Photosensitivity Guard**: all repeating alert flashes are hard-clamped to `<= 3 Hz` (`NERV_MAX_FLASH_HZ = 3`, WCAG 2.3.1), and all animations suspend under `@media (prefers-reduced-motion: reduce)`.

---

## 5. Runtime Custom Overrides & 6th Theme

You can override tokens inline on `<NervShell tokens={{ "--nerv-accent": "#38bdf8" }}>` or author a complete custom theme in CSS:

```css
.nerv-shell[data-theme="arctic"] {
  --nerv-bg: #050a0f;
  --nerv-surface: #0c1926;
  --nerv-border: #254b6e;
  --nerv-accent: #38bdf8;
  --nerv-nominal: #34d399;
  --nerv-alert: #fb7185;
  --nerv-ink: #e2f1ff;
}
```

# NERV-UI v2.0 // Five Visual Worlds & Theming

Pass `theme` (controlled) or `defaultTheme` (uncontrolled) to `<NervShell>`, or override individual CSS custom properties inline via `tokens={{ "--nerv-accent": "..." }}`.

Switching themes re-skins React DOM, SVG charts, 60 fps Canvas oscilloscopes, Three.js 3D terrain meshes, React Flow diagrams, and WebGPU/WebGL2 post-processing shaders simultaneously.

---

## Built-In Themes (`data-theme`)

| Theme | Kanji | Visual Identity | Scheme | Default FX |
| --- | --- | --- | --- | --- |
| **`original`** | 壱九九五 | 1995 broadcast obsidian, phosphor amber `#f08724`, broadcast vermilion `#f03824`, cel-mint energy plates `#5ee39b` | Dark | `css` |
| **`modern`** | 現代戦術 | Deep zinc FUI `#09090b`, Geist Sans/Mono, crisp architectural gold `#d5b465`, photographic GPU bloom | Dark | `css` |
| **`mono`** | 単色記録 | Zero-chroma archival monochrome `#060606` / `#f4f4f6`, where deterministic shapes and text carry all state | Dark | `off` |
| **`wille`** | 戦艦仕様 | Rebuild tactical navy `#040a14`, optical cyan `#22d3ee`, sync-magenta `#f43f8e`, signal emerald `#34d399` | Dark | `css` |
| **`blueprint`** | 設計図面 | Daylight archival drafting paper `#f5f1e6`, Prussian navy carbon ink `#0e2240`, ochre & vermilion ink | Light | `off` |

Individual theme stylesheets are also available via `@mdrbx/nerv-ui/themes/<name>.css` if you only need a subset.

---

## Next.js App Router (SSR Hydration Without Flash)

Import `getNervThemeInitScript` from the Server-Component-safe `@mdrbx/nerv-ui/server` subpath inside `app/layout.tsx`:

```tsx
import Script from "next/script";
import { getNervThemeInitScript } from "@mdrbx/nerv-ui/server";
import "@mdrbx/nerv-ui/styles.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Script id="nerv-theme-init" strategy="beforeInteractive">
          {getNervThemeInitScript({ storageKey: "ops", defaultTheme: "original" })}
        </Script>
        {children}
      </body>
    </html>
  );
}
```

---

## Authoring a Custom Theme

Create a 6th world in ~15 lines of CSS scoped under `.nerv-shell`:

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

For the full list of color, density, typography, and motion custom properties, see [`docs/DESIGN_TOKENS.md`](DESIGN_TOKENS.md) or the [live Theming docs](https://mdrbx.github.io/nerv-ui/docs/theming/).

# NERV-UI v2.0 // Architecture, Entry Points & Stack

## Core Design Principles

- **Strictly scoped CSS (`100% .nerv-shell`)**: One standalone minified stylesheet (`~17 KB` gzip), verified by automated scoping & token-definition tests. Drop it inside any existing app with no global resets and no host style collisions, including across `document.body` portals via `<NervPortalScope>`.
- **Standalone CSS & Motion**: No Tailwind CSS preset, PostCSS setup, or external motion runtime required. Driven by CSS transitions and a single shared 500 ms `requestAnimationFrame` clock (`NervClock`).
- **Accessible by construction**: All 32 interactive primitives are built on `@base-ui/react` with keyboard focus trapping, `useId` label wiring, `inert` redaction veils, `aria-sort` tables, non-color status glyphs (`● ▲ ■ ◆`), `prefers-reduced-motion` support, and a hard **WCAG 2.3.1 `<= 3 Hz`** strobe clamp. Zero `axe-core` violations.
- **Cross-medium theming**: Switching themes updates DOM, SVG charts, 60 fps Canvas oscilloscopes, Three.js 3D terrain meshes, React Flow diagrams, and WebGPU/WebGL2 bloom shaders together.
- **Built-in GPU Post-Processing**: `@mdrbx/nerv-ui/post` cascades automatically through **WebGPU (WGSL) → WebGL2 (GLSL ES 3.00) → Canvas 2D** with embedded shaders and no bundler plugin setup.

---

## Framework Compatibility (React & shadcn)

- **Interactive components (`.tsx`)** are written for **React 18 / 19** (`@base-ui/react` + React hooks). Installing via **npm** or copying source via the **shadcn CLI** works across any React host framework (Vite, Next.js App Router / Pages Router, Remix, React Router, or Astro React islands).
- **Standalone CSS (`@mdrbx/nerv-ui/styles.css` & `/themes/*.css`)** is plain CSS scoped to `.nerv-shell` and can be used independently in non-React pages if you only want the visual tokens and surface classes.

---

## Subpath Entry Points

| Import Path | Contents | Extra Peer Deps |
| --- | --- | --- |
| `@mdrbx/nerv-ui` | `NervShell`, 32 Base UI primitives, 15 telemetry/charts, 11 real-time/crisis, 9 exclusives, 9 canon TV/Rebuild displays, `SystemMap` | None (`react`, `react-dom`) |
| `@mdrbx/nerv-ui/styles.css` | Standalone `.nerv-shell`-scoped CSS for all 5 themes | None |
| `@mdrbx/nerv-ui/themes/*.css` | Individual theme stylesheets (`original`, `modern`, `mono`, `wille`, `blueprint`) | None |
| `@mdrbx/nerv-ui/server` | SSR-safe `getNervThemeInitScript()` (Next.js Server Component helper) | None |
| `@mdrbx/nerv-ui/post` | `NervPostLayer` & `NervPostEngine` (WebGPU → WebGL2 → Canvas 2D selective bloom, grain, vignette, CRT) | None |
| `@mdrbx/nerv-ui/3d` | `TopoMap` & `evaluateTerrainElevation` (Three.js wireframe, marching-squares contours, matrices, spikes, zones) | `three` |
| `@mdrbx/nerv-ui/flow` | `LogicFlow` (`@xyflow/react` stepped intrusion cascade) & `SystemMap` | `@xyflow/react` |
| `@mdrbx/nerv-ui/telemetry` | Dedicated telemetry & theme-morphing chart subpath | None |
| `@mdrbx/nerv-ui/clock` · `/sfx` · `/skins` | Shared 500 ms clock, WCAG `<= 3 Hz` clamp, 8-cue procedural Web Audio synth, 5-theme Canvas skins | None |

---

## Tech Stack

| Technology | Version | Role |
| --- | --- | --- |
| React | 18 / 19 | Functional components, refs, hooks, Server-Component-safe `/server` subpath |
| TypeScript | 5.9 | Strict typing (`noUncheckedIndexedAccess`), full `.d.ts` / `.d.cts` bundles |
| `@base-ui/react` | 1.9 | Headless WAI-ARIA interactive primitives & scoped portals |
| LightningCSS | 1.33 | Standalone `.nerv-shell`-scoped CSS compilation & minification |
| WebGPU / WebGL2 | Native | Embedded WGSL + GLSL ES 3.00 selective bloom, grain, vignette & CRT |
| Three.js *(optional)* | 0.175+ | 3D topographic terrain mesh & marching-squares isolines (`/3d`) |
| `@xyflow/react` *(optional)* | 12 | Interactive register-stack intrusion graphs (`/flow`) |
| Vitest + `axe-core` | 5.1 | Unit, CSS scoping, token integrity, and accessibility verification |

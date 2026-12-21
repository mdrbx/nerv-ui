<div id="user-content-toc">
  <ul align="center" style="list-style: none;">
    <summary>
      <h1>NERV-UI v2.0</h1><br>
      <h2>One System. Five Worlds. 80+ FUI &amp; Command-Room Components.</h2>
      <p>High-contrast operational consoles, real-time oscilloscopes, 3D topographic perimeters, AI agent monitors, and crisis dashboards, with portable Agent Skills and an 88-item shadcn registry.</p>
    </summary>
  </ul>
</div>

<p align="center">
  <img src="https://raw.githubusercontent.com/mdrbx/nerv-ui/master/banner.png" alt="NERV-UI v2.0: Multi-Theme Neon Genesis Evangelion Inspired Design System" width="100%" />
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/mdrbx/nerv-ui/master/docs/references/readme-surveillance-preview.gif" alt="NERV-UI live tactical surveillance and telemetry preview" width="100%" />
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@mdrbx/nerv-ui"><img src="https://img.shields.io/npm/v/@mdrbx/nerv-ui?style=flat-square&color=FF9100&labelColor=060405" alt="npm version" /></a>
  <img src="https://img.shields.io/badge/components-80%2B-42FFA8?style=flat-square&labelColor=060405" alt="80+ components" />
  <img src="https://img.shields.io/badge/themes-5_worlds-FF9100?style=flat-square&labelColor=060405" alt="5 themes" />
  <img src="https://img.shields.io/badge/examples-15_pages-00D4FF?style=flat-square&labelColor=060405" alt="15 example pages" />
  <img src="https://img.shields.io/badge/border--radius-0px-FF3B1F?style=flat-square&labelColor=060405" alt="0px border radius" />
  <img src="https://img.shields.io/badge/license-MIT-FF9100?style=flat-square&labelColor=060405" alt="MIT license" />
</p>

<p align="center">
  <a href="https://mdrbx.github.io/nerv-ui/"><img src="https://img.shields.io/badge/EPISODE_CRISIS_DEMO-FF9100?style=for-the-badge&labelColor=060405" alt="Live Demo" /></a>
  &nbsp;
  <a href="https://mdrbx.github.io/nerv-ui/components/"><img src="https://img.shields.io/badge/80_COMPONENTS-42FFA8?style=for-the-badge&labelColor=060405" alt="Component Catalog" /></a>
  &nbsp;
  <a href="https://mdrbx.github.io/nerv-ui/examples/"><img src="https://img.shields.io/badge/15_EXAMPLES-00D4FF?style=for-the-badge&labelColor=060405" alt="15 Example Pages" /></a>
  &nbsp;
  <a href="https://mdrbx.github.io/nerv-ui/docs/"><img src="https://img.shields.io/badge/DOCUMENTATION-FF9100?style=for-the-badge&labelColor=060405" alt="Documentation" /></a>
  &nbsp;
  <a href="https://mdrbx.github.io/nerv-ui/docs/migration-v2/"><img src="https://img.shields.io/badge/MIGRATE_v1_→_v2-FF3B1F?style=for-the-badge&labelColor=060405" alt="Migration v1 to v2" /></a>
</p>

---

## `> QUICK_START`

> **Stack note:** Interactive components ship as typed React 18/19 (`.tsx`) modules built on `@base-ui/react`, usable across Vite, Next.js, Remix, or Astro React islands via npm or shadcn CLI source copy. The compiled stylesheet (`@mdrbx/nerv-ui/styles.css`) is standalone `.nerv-shell`-scoped CSS.

### 1. Install via npm

```bash
npm install @mdrbx/nerv-ui
```

```tsx
import { NervShell, HexField, Waveform, Connectors, Countdown, Button } from "@mdrbx/nerv-ui";
import { NervPostLayer } from "@mdrbx/nerv-ui/post";
import "@mdrbx/nerv-ui/styles.css";

export default function App() {
  return (
    <NervShell defaultTheme="original" defaultFx="gpu" persistKey="ops" grid scanlines fxShortcut>
      <NervPostLayer />
      <HexField mode="holding" height={300} />
      <Waveform phaseOffsetDeg={18} height={300} />
      <Connectors sequence="seating" />
      <Countdown initialSeconds={300} />
      <Button variant="danger" size="lg">INITIATE OVERRIDE</Button>
    </NervShell>
  );
}
```

Optional peers **only** if using the 3D terrain or flow subpaths: `npm install three` (`@mdrbx/nerv-ui/3d`) or `npm install @xyflow/react` (`@mdrbx/nerv-ui/flow`).

### 2. Or copy source via shadcn CLI (88 items)

```bash
# Core shell, 5-theme scoped CSS, clock, and Web Audio SFX
npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/nerv-ui.json

# Individual instruments or composite blocks
npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/nerv-connectors.json
npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/nerv-sync-block.json

# Entire 88-item v2.0 suite
npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/nerv-all.json
```

### 3. Or pair with an AI coding agent

```bash
# Build new v2.0 interfaces
npx skills add https://github.com/mdrbx/nerv-ui --skill nerv-ui

# Upgrade an existing v1.x app to v2.0.0
npx skills add https://github.com/mdrbx/nerv-ui --skill nerv-ui-migrate-v2
```

---

## `> DOCUMENTATION`

Every topic lives in its own focused document under [`docs/`](https://github.com/mdrbx/nerv-ui/tree/master/docs/):

| Guide | Contents |
| --- | --- |
| [**Five Visual Worlds & Theming**](https://github.com/mdrbx/nerv-ui/blob/master/docs/THEMES.md) | `original`, `modern`, `mono`, `wille`, `blueprint`, Next.js App Router SSR hydration, and custom themes |
| [**Component Catalog (80+ Modules)**](https://github.com/mdrbx/nerv-ui/blob/master/docs/COMPONENTS.md) | Full 8-category inventory (including 9 canon TV/EoE/Rebuild displays) and 7 copyable composite blocks |
| [**15 Example Pages**](https://github.com/mdrbx/nerv-ui/blob/master/docs/EXAMPLES.md) | Live NERV/WILLE consoles, SaaS/AI ops dashboards, auth, forms, vault, and Typeset Studio |
| [**Architecture, Entry Points & Stack**](https://github.com/mdrbx/nerv-ui/blob/master/docs/ARCHITECTURE.md) | `.nerv-shell` CSS scoping, WebGPU/WebGL2 post-processing, subpath exports, accessibility, and stack |
| [**Design Tokens & CSS**](https://github.com/mdrbx/nerv-ui/blob/master/docs/DESIGN_TOKENS.md) | Semantic color, density, typography, and motion custom properties |
| [**AI Agent Skills & `llms.txt`**](https://github.com/mdrbx/nerv-ui/blob/master/docs/AGENT_SKILLS.md) | `nerv-ui` & `nerv-ui-migrate-v2` skills, manual Claude Code/Codex setup, prompts, and machine manifests |
| [**Migrating from v1 to v2**](https://github.com/mdrbx/nerv-ui/blob/master/docs/MIGRATION_V2.md) | Automated upgrade path, breaking prop traps, and symbol translation reference |
| [**Contributing**](https://github.com/mdrbx/nerv-ui/blob/master/CONTRIBUTING.md) | Local dev scripts, monorepo layout, component invariants, and verification suite |

---

## `> CREDITS_&_LICENSE`

NERV-UI is an independent, fan-inspired open-source design system. It is not affiliated with, endorsed by, or sponsored by Khara, Inc., Gainax, or the owners of *Neon Genesis Evangelion* or its related marks.

MADE WITH [REDACTED] BY [mdrbx](https://github.com/mdrbx) · MIT License ([LICENSE](https://github.com/mdrbx/nerv-ui/blob/master/LICENSE)).

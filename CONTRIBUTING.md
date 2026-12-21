# Contributing to NERV-UI v2.0

## Getting Started

```bash
git clone https://github.com/mdrbx/nerv-ui.git
cd nerv-ui
npm install

npm run dev             # Showcase & docs dev server at http://localhost:3000
npm run build:lib       # Build @mdrbx/nerv-ui (ESM + CJS + DTS + LightningCSS)
npm run build:registry  # Build 88 shadcn registry manifests -> apps/web/public/r/
npm run build:llms      # Generate apps/web/public/llms.txt & llms-full.txt
npm run test            # Run Vitest + axe-core + .nerv-shell CSS scoping tests
npm run type-check      # Strict TypeScript check across library + web app
npm run check:skill     # Verify SKILL.md catalogue matches all public v2 exports
npm run build:web       # Export static Next.js 16 showcase -> apps/web/out/
npm run check:links     # Validate all internal links across exported HTML pages
npm run test:fixture    # Pack .tgz tarball & build real Vite + Next.js consumer fixtures
```

---

## Monorepo Layout

```text
packages/
├── nerv-ui/                 # @mdrbx/nerv-ui library source
│   └── src/
│       ├── shell/           # NervShell & NervPortalScope
│       ├── theme/           # 5 themes, types, Canvas skins, SSR init script
│       ├── clock/           # Unified 500 ms rAF clock & WCAG <= 3 Hz clamp
│       ├── sfx/             # Procedural Web Audio API 8-cue synth
│       ├── components/      # 32 accessible Base UI primitives
│       ├── telemetry/       # 15 telemetry & theme-morphing charts
│       ├── realtime/        # SyncModel, Waveform, HexField, Connectors, Crisis
│       ├── command/         # SurveillanceWall, Reticle, TitleScreen, Monolith, etc.
│       ├── canon/           # 9 iconic TV 1995 / EoE / Rebuild displays
│       ├── three/           # @mdrbx/nerv-ui/3d (TopoMap)
│       ├── flow/            # @mdrbx/nerv-ui/flow (LogicFlow, SystemMap)
│       ├── post/            # @mdrbx/nerv-ui/post (WebGPU -> WebGL2 -> 2D bloom)
│       └── styles/          # 100% .nerv-shell-scoped CSS compiled by LightningCSS
└── registry/                # shadcn registry generator -> apps/web/public/r/
apps/
└── web/                     # Next.js 16 static showcase, catalog, 15 examples, docs
skills/
├── nerv-ui/                 # Canonical Agent Skill for building with v2.0
└── nerv-ui-migrate-v2/      # Canonical Agent Skill for migrating v1.x -> v2.0
```

---

## Component Patterns

Every component in `packages/nerv-ui/src/` **must** follow these invariants:

1. **Zero Tailwind CSS & Zero Framer Motion**: Use pure CSS classes scoped strictly under `.nerv-shell` (verified automatically by `packages/nerv-ui/src/styles/styles.scoping.test.ts`), semantic `--nerv-*` custom properties, and the shared `subscribeNervClock` / `useNervBeat` clock.
2. **All 5 Visual Worlds**: Never hardcode hex colors inside JSX or CSS. Use semantic tokens (`--nerv-accent`, `--nerv-nominal`, `--nerv-warning`, `--nerv-alert`, `--nerv-info`, `--nerv-harmonic`) and `useNervShell().skin` for Canvas / WebGL instruments so `original`, `modern`, `mono`, `wille`, and daylight `blueprint` all stay crisp.
3. **`forwardRef` + Exported TypeScript Props**: Accept `ref`, spread native `HTMLAttributes`, and export all public prop & data types from the module barrel.
4. **Accessibility & Safety**:
   - Build interactive primitives on `@base-ui/react` and wrap portals in `<NervPortalScope>`.
   - Encode status with non-color cues (`●`, `▲`, `■`, `◆` or text) so `mono` and `blueprint` remain unambiguous.
   - Respect `@media (prefers-reduced-motion: reduce)` and never exceed `NERV_MAX_FLASH_HZ = 3` (WCAG 2.3.1).
   - Keep Web Audio SFX opt-in (`useNervSfx()`).
   - Ensure zero `axe-core` violations in Vitest.

---

## Adding a New Component

1. Implement the component in the appropriate `packages/nerv-ui/src/<domain>/` folder and export it from that folder's `index.ts` and `packages/nerv-ui/src/index.ts`.
2. Add `.nerv-shell`-scoped CSS rules in `packages/nerv-ui/src/styles/` using only defined `--nerv-*` tokens.
3. Register the component in:
   - `packages/registry/registry.config.json` (`npm run build:registry` auto-updates `nerv-all`)
   - `apps/web/src/lib/catalog.ts`
   - `apps/web/src/components/CatalogPreview.tsx` and `CatalogCardPreview.tsx`
   - `skills/nerv-ui/SKILL.md` (`<!-- catalog:start --> ... <!-- catalog:end -->`) and `skills/nerv-ui/references/component-catalog.md`
4. Add unit + `axe-core` coverage in Vitest and run the full verification suite:
   ```bash
   npm run build:lib && npm run build:registry && npm run build:llms && npm run type-check && npm run test && npm run check:skill && npm run build:web && npm run check:links
   ```

See [DESIGN-REFERENCES.md](DESIGN-REFERENCES.md) for visual craft guardrails.

# Migrating from NERV-UI v1.0.x to v2.0.0

NERV-UI v2.0.0 is a clean-break major version that drops the required `framer-motion` peer and Tailwind preset in favor of standalone `.nerv-shell`-scoped CSS, `@base-ui/react` primitives, semantic `tone` tokens, and 5 built-in themes.

---

## Option 1: Automated AI Migration Skill (Recommended)

Install the migration skill and let your coding agent perform the full inventory, symbol/prop rewrite, CSS token migration, and build verification:

```bash
npx skills add https://github.com/mdrbx/nerv-ui --skill nerv-ui-migrate-v2
```

Canonical skill files:
- [`skills/nerv-ui-migrate-v2/SKILL.md`](../skills/nerv-ui-migrate-v2/SKILL.md)
- [`skills/nerv-ui-migrate-v2/references/symbol-map.md`](../skills/nerv-ui-migrate-v2/references/symbol-map.md)
- [`skills/nerv-ui-migrate-v2/references/before-after.md`](../skills/nerv-ui-migrate-v2/references/before-after.md)

---

## Option 2: Interactive Web Guide

Browse the complete side-by-side table and code diffs at [mdrbx.github.io/nerv-ui/docs/migration-v2/](https://mdrbx.github.io/nerv-ui/docs/migration-v2/).

---

## Key Breaking Changes at a Glance

- **Dependencies**: Remove `framer-motion` (if unused outside NERV-UI) and `@mdrbx/nerv-ui/tailwind.preset`. Import `@mdrbx/nerv-ui/styles.css` once at the root.
- **Root shell**: Replace `<ThemeProvider>` with `<NervShell defaultTheme="original">`. Wrap tooltips/toasts in `<NervTooltipProvider>` and `<NervToastProvider>`.
- **Semantic tones**: Replace hardcoded `color="orange|green|red|cyan|magenta"` with `tone="accent|nominal|alert|info|harmonic"`.
- **High-risk prop traps**:
  - `ClassifiedOverlay`: `isUnlocked={bool}` is inverted to `locked={!bool}`, and `text` is renamed to `classification`.
  - `AccordionItem`: removed. Pass `items={[{ value, title, content }]}` to `<Accordion>`.
  - `DataGrid`: `data` renamed to `rows`, column types `"int" | "float"` unified to `"number"`.
  - `PhaseStatusStack` / `GradientStatusBar`: `items` → `phases`, zones use `{ id, label, weight, tone }`.
  - `TerminalDisplay` → `TerminalConsole`, `MagiSystemPanel` → `SystemMap`, `PatternAlert` → `PatternSpectrum`, `PilotCard` → `UnitDossier`, `SurveillanceGrid` → `SurveillanceWall`.
- **CSS utilities**: Legacy global classes (`.hazard-stripes`, `--color-nerv-*`) are replaced by `.nerv-shell`-scoped equivalents (`.nerv-hazard-tape`, `--nerv-*`).

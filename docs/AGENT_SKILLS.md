# NERV-UI v2.0 // AI Coding Agent Skills & LLMs Reference

NERV-UI ships two portable Agent Skills (`nerv-ui` and `nerv-ui-migrate-v2`) plus machine-readable `llms.txt` and `llms-full.txt` manifests.

---

## One-Command Skill Install

Works with Claude Code, Codex, Cursor, Antigravity, and any `skills`-compatible coding agent:

```bash
# Build new v2.0 interfaces (87 verified public exports + recipes)
npx skills add https://github.com/mdrbx/nerv-ui --skill nerv-ui

# Automatically upgrade an existing @mdrbx/nerv-ui v1.x codebase to v2.0.0
npx skills add https://github.com/mdrbx/nerv-ui --skill nerv-ui-migrate-v2
```

---

## Example Prompts

> **New application:** “Install `@mdrbx/nerv-ui` and build a multi-theme operations command center with `NervShell`, `HexField`, `Waveform`, `SystemMap`, `Countdown`, and `DataGrid`. Support both `original` and `blueprint` themes and respect reduced motion.”

> **Upgrade from v1 to v2:** “Use the `nerv-ui-migrate-v2` skill to migrate this repo from `@mdrbx/nerv-ui` v1 to v2.0.0, remove `framer-motion` and the Tailwind preset, and verify with `tsc --noEmit` and a production build.”

---

## Machine-Readable Manifests

Point any LLM or documentation indexer directly at:

- [`https://mdrbx.github.io/nerv-ui/llms.txt`](https://mdrbx.github.io/nerv-ui/llms.txt)
- [`https://mdrbx.github.io/nerv-ui/llms-full.txt`](https://mdrbx.github.io/nerv-ui/llms-full.txt)
- [`https://mdrbx.github.io/nerv-ui/r/registry.json`](https://mdrbx.github.io/nerv-ui/r/registry.json)

---

## Manual Installation & In-Repo Discovery

Clone the repository and copy the canonical skill directories into your agent's user-level skills folder:

```bash
git clone --depth 1 https://github.com/mdrbx/nerv-ui.git /tmp/nerv-ui-skills

# Codex
mkdir -p ~/.codex/skills
cp -R /tmp/nerv-ui-skills/skills/nerv-ui ~/.codex/skills/nerv-ui
cp -R /tmp/nerv-ui-skills/skills/nerv-ui-migrate-v2 ~/.codex/skills/nerv-ui-migrate-v2

# Claude Code
mkdir -p ~/.claude/skills
cp -R /tmp/nerv-ui-skills/skills/nerv-ui ~/.claude/skills/nerv-ui
cp -R /tmp/nerv-ui-skills/skills/nerv-ui-migrate-v2 ~/.claude/skills/nerv-ui-migrate-v2
```

Inside this repository, compatible agents auto-discover both skills through [`.agents/skills/`](../.agents/skills/) and [`.claude/skills/`](../.claude/skills/), which symlink directly to [`skills/`](../skills/).

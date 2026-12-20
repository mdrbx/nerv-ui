import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const barrelFiles = [
  "packages/nerv-ui/src/shell/index.ts",
  "packages/nerv-ui/src/components/index.ts",
  "packages/nerv-ui/src/telemetry/index.ts",
  "packages/nerv-ui/src/realtime/index.ts",
  "packages/nerv-ui/src/realtime/sync/index.ts",
  "packages/nerv-ui/src/command/index.ts",
  "packages/nerv-ui/src/canon/index.ts",
  "packages/nerv-ui/src/three/index.ts",
  "packages/nerv-ui/src/flow/index.ts",
  "packages/nerv-ui/src/post/index.ts",
];

// Extract only React component / provider / hook value exports (PascalCase or use*)
const exportedSet = new Set();
for (const rel of barrelFiles) {
  const src = readFileSync(resolve(root, rel), "utf8");
  for (const match of src.matchAll(/^export\s*\{([^}]+)\}/gm)) {
    for (const raw of match[1].split(",")) {
      const name = raw.trim().split(/\s+as\s+/)[0].trim();
      if (!name) continue;
      if (/^[A-Z][A-Za-z0-9]*$/.test(name) || /^use[A-Z]/.test(name)) {
        // Exclude ALL_CAPS constants like POST_THEME_PROFILES or WGSL_*
        if (!/^[A-Z0-9_]+$/.test(name)) {
          exportedSet.add(name);
        }
      }
    }
  }
}

const skill = readFileSync(resolve(root, "skills/nerv-ui/SKILL.md"), "utf8");
const catalogue = skill.match(/<!-- catalog:start -->\s*([\s\S]*?)\s*<!-- catalog:end -->/)?.[1];

if (!catalogue) {
  throw new Error("SKILL.md is missing its <!-- catalog:start --> ... <!-- catalog:end --> markers.");
}

const exportsList = [...exportedSet].sort();
const documented = catalogue
  .split(",")
  .map((name) => name.trim())
  .filter(Boolean);

const missing = documented.filter((name) => !exportedSet.has(name));
const undocumented = exportsList.filter((name) => !documented.includes(name));

if (missing.length || undocumented.length) {
  throw new Error(
    `Skill catalogue divergence.\n  Missing from package exports: ${missing.join(", ") || "none"}\n  Undocumented in SKILL.md: ${undocumented.join(", ") || "none"}`
  );
}

console.log(`✓ Skill catalogue matches all ${exportsList.length} public v2 component/provider/hook exports.`);

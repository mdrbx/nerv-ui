import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..", "..", "..");
const configPath = resolve(__dirname, "..", "registry.config.json");
const outDir = resolve(repoRoot, "apps/web/public/r");

const config = JSON.parse(readFileSync(configPath, "utf-8"));
mkdirSync(outDir, { recursive: true });

const baseUrl = String(config.homepage || "https://mdrbx.github.io/nerv-ui").replace(/\/+$/, "");
const localItemNames = new Set(config.items.map((item) => item.name));

function resolveRegistryDep(dep) {
  if (/^https?:\/\//i.test(dep)) return dep;
  if (localItemNames.has(dep)) {
    return `${baseUrl}/r/${dep}.json`;
  }
  return dep;
}

function rewriteImportsForRegistry(content, targetPath) {
  if (!targetPath.endsWith(".ts") && !targetPath.endsWith(".tsx")) {
    return content;
  }
  // Components copied into components/nerv/components/*.tsx use ../theme, ../shell, ../utils/cx
  // which map 1:1 with components/nerv/{theme,shell,utils} — keep relative paths intact!
  return content;
}

const manifestItems = [];

for (const item of config.items) {
  const files = item.files.map((fileDef) => {
    const absPath = resolve(repoRoot, fileDef.source);
    const raw = readFileSync(absPath, "utf-8");
    const content = rewriteImportsForRegistry(raw, fileDef.target);
    const type = fileDef.target.endsWith(".css")
      ? "registry:style"
      : item.type === "registry:lib"
        ? "registry:lib"
        : "registry:component";

    return {
      path: fileDef.target,
      type,
      target: fileDef.target,
      content,
    };
  });

  // For the meta-bundle `nerv-all`, include every other item automatically so no transitive dependency is ever dropped
  const rawDeps =
    item.name === "nerv-all"
      ? config.items.filter((i) => i.name !== "nerv-all").map((i) => i.name)
      : item.registryDependencies ?? [];

  const resolvedDeps = rawDeps.map(resolveRegistryDep);

  const itemPayload = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: item.name,
    type: item.type,
    title: item.title,
    description: item.description,
    dependencies: item.dependencies ?? [],
    registryDependencies: resolvedDeps,
    files,
  };

  writeFileSync(
    resolve(outDir, `${item.name}.json`),
    JSON.stringify(itemPayload, null, 2),
    "utf-8"
  );

  manifestItems.push({
    name: item.name,
    type: item.type,
    title: item.title,
    description: item.description,
    dependencies: item.dependencies ?? [],
    registryDependencies: resolvedDeps,
  });
}

const manifest = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: config.name,
  homepage: config.homepage,
  items: manifestItems,
};

writeFileSync(
  resolve(outDir, "registry.json"),
  JSON.stringify(manifest, null, 2),
  "utf-8"
);

console.log(`✓ Built shadcn registry (${manifestItems.length} item(s)) -> apps/web/public/r/`);

import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const pkgDir = resolve(import.meta.dirname, "..");
const repoRoot = resolve(pkgDir, "../..");

const RAW_BASE = "https://raw.githubusercontent.com/mdrbx/nerv-ui/master/";
const BLOB_BASE = "https://github.com/mdrbx/nerv-ui/blob/master/";
const TREE_BASE = "https://github.com/mdrbx/nerv-ui/tree/master/";

const rootReadme = readFileSync(resolve(repoRoot, "README.md"), "utf8");

// Convert relative image src and relative markdown links to absolute GitHub URLs for npmjs.com
let pkgReadme = rootReadme
  .replace(/src="(?!https?:\/\/|data:)([^"]+)"/g, (_, relPath) => {
    const clean = relPath.replace(/^\.\//, "");
    return `src="${RAW_BASE}${clean}"`;
  })
  .replace(/\]\((?!https?:\/\/|mailto:|#)([^)]+)\)/g, (_, relPath) => {
    const clean = relPath.replace(/^\.\//, "");
    const base = clean.endsWith("/") ? TREE_BASE : BLOB_BASE;
    return `](${base}${clean})`;
  });

writeFileSync(resolve(pkgDir, "README.md"), pkgReadme, "utf8");
copyFileSync(resolve(repoRoot, "LICENSE"), resolve(pkgDir, "LICENSE"));

console.log("✓ Synced packages/nerv-ui/README.md (with absolute GitHub asset/doc URLs) & LICENSE");

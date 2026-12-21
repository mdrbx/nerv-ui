import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "lightningcss";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(__dirname, "..");

const targets = [
  { in: "src/styles/index.css", out: "dist/styles.css" },
  { in: "src/styles/themes/original.css", out: "dist/themes/original.css" },
  { in: "src/styles/themes/modern.css", out: "dist/themes/modern.css" },
  { in: "src/styles/themes/mono.css", out: "dist/themes/mono.css" },
  { in: "src/styles/themes/wille.css", out: "dist/themes/wille.css" },
  { in: "src/styles/themes/blueprint.css", out: "dist/themes/blueprint.css" },
];

for (const target of targets) {
  const inputPath = resolve(pkgRoot, target.in);
  const outputPath = resolve(pkgRoot, target.out);

  const { code } = bundle({
    filename: inputPath,
    minify: true,
    sourceMap: false,
  });

  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, code);
  console.log(`✓ Built ${target.out} (${(code.length / 1024).toFixed(1)} KB)`);
}

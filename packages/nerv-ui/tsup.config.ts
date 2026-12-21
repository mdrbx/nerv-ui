import { defineConfig } from "tsup";
import { readFile, writeFile } from "node:fs/promises";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "server/index": "src/server/index.ts",
    "telemetry/index": "src/telemetry/index.ts",
    "three/index": "src/three/index.ts",
    "flow/index": "src/flow/index.ts",
    "post/index": "src/post/index.ts",
    "clock/index": "src/clock/index.ts",
    "sfx/index": "src/sfx/index.ts",
    "theme/skins": "src/theme/skins.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  sourcemap: true,
  splitting: true,
  treeshake: true,
  target: "es2022",
  external: [
    "react",
    "react-dom",
    "react/jsx-runtime",
    "@base-ui/react",
    "three",
    "@xyflow/react",
  ],
  outExtension({ format }) {
    return {
      js: format === "cjs" ? ".cjs" : ".js",
    };
  },
  async onSuccess() {
    const clientEntries = [
      "dist/index.js",
      "dist/index.cjs",
      "dist/telemetry/index.js",
      "dist/telemetry/index.cjs",
      "dist/three/index.js",
      "dist/three/index.cjs",
      "dist/flow/index.js",
      "dist/flow/index.cjs",
      "dist/post/index.js",
      "dist/post/index.cjs",
      "dist/clock/index.js",
      "dist/clock/index.cjs",
      "dist/sfx/index.js",
      "dist/sfx/index.cjs",
    ];
    for (const file of clientEntries) {
      const content = await readFile(file, "utf-8");
      if (!content.startsWith('"use client"') && !content.startsWith("'use client'")) {
        await writeFile(file, `"use client";\n${content}`, "utf-8");
      }
    }
  },
});

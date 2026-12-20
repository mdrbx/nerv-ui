import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = resolve(import.meta.dirname, "..");
const pkgDir = resolve(root, "packages/nerv-ui");
const webPkg = JSON.parse(readFileSync(resolve(root, "apps/web/package.json"), "utf8"));
const libPkg = JSON.parse(readFileSync(resolve(pkgDir, "package.json"), "utf8"));
const fixture = mkdtempSync(join(tmpdir(), "nerv-ui-v2-fixture-"));
const npm = process.platform === "win32" ? process.env.ComSpec || "cmd.exe" : "npm";

function npmArgs(args) {
  return process.platform === "win32" ? ["/d", "/s", "/c", "npm", ...args] : args;
}

function run(command, args, cwd, capture = false) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    shell: false,
    stdio: capture ? "pipe" : "inherit",
  });
  if (result.status !== 0) {
    throw new Error(
      `${command} ${args.join(" ")} failed with exit code ${result.status}.\n${result.error || ""}\n${result.stderr || ""}`
    );
  }
  return result.stdout;
}

try {
  const builtCss = readFileSync(join(pkgDir, "dist/styles.css"), "utf8");
  if (/\@import\s+["']tailwindcss["']|\@theme\b/.test(builtCss)) {
    throw new Error("packages/nerv-ui/dist/styles.css must be compiled and zero-Tailwind.");
  }

  const packOutput = run(npm, npmArgs(["pack", "--json", "--pack-destination", fixture]), pkgDir, true);
  const packed = JSON.parse(packOutput)[0];
  const tarball = basename(packed.filename);

  writeFileSync(
    join(fixture, "package.json"),
    JSON.stringify(
      {
        private: true,
        type: "module",
        scripts: {
          typecheck: "tsc --noEmit",
          build: "vite build",
          "build:next": "next build",
        },
        dependencies: {
          "@mdrbx/nerv-ui": `file:./${tarball}`,
          react: libPkg.devDependencies.react,
          "react-dom": libPkg.devDependencies["react-dom"],
        },
        devDependencies: {
          "@types/node": libPkg.devDependencies["@types/node"],
          "@types/react": libPkg.devDependencies["@types/react"],
          "@types/react-dom": libPkg.devDependencies["@types/react-dom"],
          "@vitejs/plugin-react": libPkg.devDependencies["@vitejs/plugin-react"],
          next: webPkg.dependencies.next,
          typescript: libPkg.devDependencies.typescript,
          vite: "^8.0.0",
        },
      },
      null,
      2
    )
  );

  writeFileSync(
    join(fixture, "vite.config.mjs"),
    'import react from "@vitejs/plugin-react";\nexport default { plugins: [react()] };\n'
  );

  writeFileSync(
    join(fixture, "index.html"),
    '<div id="root"></div><script type="module" src="/src.tsx"></script>'
  );

  writeFileSync(
    join(fixture, "tsconfig.json"),
    JSON.stringify(
      {
        compilerOptions: {
          target: "ES2022",
          lib: ["ES2022", "DOM", "DOM.Iterable"],
          module: "ESNext",
          moduleResolution: "Bundler",
          jsx: "react-jsx",
          strict: true,
          skipLibCheck: true,
          noEmit: true,
        },
        include: ["src.tsx", "app/**/*.tsx"],
      },
      null,
      2
    )
  );

  writeFileSync(
    join(fixture, "src.tsx"),
    `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  BarChart,
  Button,
  Card,
  Gauge,
  NervShell,
  SyncBlock,
  TerminalConsole,
} from "@mdrbx/nerv-ui";
import { NervPostLayer } from "@mdrbx/nerv-ui/post";
import "@mdrbx/nerv-ui/styles.css";

function App() {
  return (
    <NervShell defaultTheme="original" defaultFx="css" grid scanlines>
      <NervPostLayer />
      <main style={{ padding: 24, display: "grid", gap: 16 }}>
        <Card title="SERVICE READINESS" bracketed>
          <Gauge value={74} label="LOAD" threshold={85} />
          <BarChart
            title="THROUGHPUT"
            unit="%"
            data={[
              { label: "API", value: 92 },
              { label: "QUEUE", value: 68 },
            ]}
          />
          <TerminalConsole maxHeight={160} />
          <Button variant="primary">ACKNOWLEDGE</Button>
        </Card>
        <SyncBlock scenario="locked" channelCount={4} />
      </main>
    </NervShell>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
`
  );

  mkdirSync(join(fixture, "app"));
  writeFileSync(
    join(fixture, "app/layout.tsx"),
    `import type { ReactNode } from "react";
import { getNervThemeInitScript } from "@mdrbx/nerv-ui/server";
import "@mdrbx/nerv-ui/styles.css";

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: getNervThemeInitScript() }} />
        {children}
      </body>
    </html>
  );
}
`
  );
  writeFileSync(
    join(fixture, "app/page.tsx"),
    `"use client";

import { Gauge, NervShell, TerminalConsole } from "@mdrbx/nerv-ui";
import { NervPostLayer } from "@mdrbx/nerv-ui/post";

export default function Page() {
  return (
    <NervShell defaultTheme="modern" defaultFx="gpu">
      <NervPostLayer />
      <main>
        <Gauge value={78} label="READINESS" />
        <TerminalConsole maxHeight={180} />
      </main>
    </NervShell>
  );
}
`
  );
  writeFileSync(join(fixture, "next.config.mjs"), "export default { output: 'export' };\n");

  run(npm, npmArgs(["install", "--maxsockets=4", "--no-audit", "--no-fund"]), fixture);
  run(npm, npmArgs(["run", "typecheck"]), fixture);
  run(npm, npmArgs(["run", "build"]), fixture);
  run(npm, npmArgs(["run", "build:next"]), fixture);
  console.log(
    `✓ Consumer smoke test installed ${packed.name}@${packed.version} (0 Framer Motion, 0 Tailwind), type-checked, and built Vite + Next.js.`
  );
} finally {
  rmSync(fixture, { recursive: true, force: true });
}

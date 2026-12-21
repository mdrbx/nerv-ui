import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const registryConfig = JSON.parse(
  readFileSync(resolve(root, "packages/registry/registry.config.json"), "utf8")
);
const pkg = JSON.parse(
  readFileSync(resolve(root, "packages/nerv-ui/package.json"), "utf8")
);
const outDir = resolve(root, "apps/web/public");
mkdirSync(outDir, { recursive: true });

const siteBase = "https://mdrbx.github.io/nerv-ui";

const llmsTxt = `# NERV-UI v${pkg.version}

> Multi-theme, zero-Tailwind React FUI & command-room design system in 5 visual worlds (Original, Modern, Mono, Wille, Blueprint), built on @base-ui/react with 100% .nerv-shell CSS scoping, a unified 500 ms clock, procedural Web Audio SFX, Three.js 3D terrain, React Flow topology, and zero-plugin WebGPU/WebGL2 post-processing.

## Quick Install
- npm: \`npm install @mdrbx/nerv-ui\` (zero Tailwind, zero Framer Motion)
- Optional peers: \`npm install three\` (for \`@mdrbx/nerv-ui/3d\`), \`npm install @xyflow/react\` (for \`@mdrbx/nerv-ui/flow\`)
- Stylesheet: \`import "@mdrbx/nerv-ui/styles.css";\`
- shadcn Registry (all items): \`npx shadcn@latest add ${siteBase}/r/nerv-all.json\`
- Agent Skill (Build v2): \`npx skills add https://github.com/mdrbx/nerv-ui --skill nerv-ui\`
- Agent Skill (Migrate v1 -> v2): \`npx skills add https://github.com/mdrbx/nerv-ui --skill nerv-ui-migrate-v2\`

## Key Documentation & Pages
- [Control Room Overview](${siteBase}/): 5-Act Episode Crisis Simulator command center
- [Component Catalog](${siteBase}/components/): 80 interactive visual-preview component stages
- [Copyable Blocks](${siteBase}/blocks/): 7 drop-in composite blocks
- [Typeset & TitleScreen Studio](${siteBase}/typeset/): Interactive 9-font typography & multi-aspect title card studio
- [Application Examples](${siteBase}/examples/): 15 full-page templates across 5 themes
- [Documentation](${siteBase}/docs/): Quick start & subpath architecture
- [Installation Guide](${siteBase}/docs/installation/): Vite, Next.js SSR zero-FOUC, shadcn CLI
- [Theming (5 Worlds)](${siteBase}/docs/theming/): Original, Modern, Mono, Wille, Blueprint & custom themes
- [Motion & Web Audio](${siteBase}/docs/motion-and-sound/): Shared 500 ms clock, WCAG <= 3 Hz clamp, 8 synth cues
- [GPU Post-Processing](${siteBase}/docs/post-processing/): WebGPU -> WebGL2 -> Canvas 2D selective bloom & CRT
- [Migration Guide v1 -> v2](${siteBase}/docs/migration-v2/): Complete v1.0.8 to v2.0.0 upgrade table
- [Full LLM Reference](${siteBase}/llms-full.txt): Complete API, tokens, and registry manifest

## Subpath Entry Points
- \`@mdrbx/nerv-ui\`: NervShell, 32 Base UI primitives, 15 telemetry & chart components, 11 real-time/crisis instruments, 9 signature exclusives, 9 canon TV/EoE/Rebuild displays, SystemMap
- \`@mdrbx/nerv-ui/styles.css\`: Standalone scoped stylesheet (.nerv-shell)
- \`@mdrbx/nerv-ui/server\`: SSR-safe \`getNervThemeInitScript()\` (Next.js Server Component safe)
- \`@mdrbx/nerv-ui/post\`: \`NervPostLayer\` & \`POST_THEME_PROFILES\` (WebGPU -> WebGL2 -> Canvas 2D, 0 deps)
- \`@mdrbx/nerv-ui/3d\`: \`TopoMap\` (Three.js wireframe + marching-squares contour isolines)
- \`@mdrbx/nerv-ui/flow\`: \`LogicFlow\` (@xyflow/react intrusion diagram) & \`SystemMap\`
- \`@mdrbx/nerv-ui/telemetry\`: Telemetry & theme-morphing charts subpath
- \`@mdrbx/nerv-ui/clock\`, \`@mdrbx/nerv-ui/sfx\`, \`@mdrbx/nerv-ui/skins\`: Low-level engine subpaths

## Registry Manifest (${registryConfig.items.length} items)
- Registry JSON: ${siteBase}/r/registry.json
`;

const registryList = registryConfig.items
  .map(
    (item) =>
      `- **${item.name}** (${item.type}): ${item.description}\n  Install: \`npx shadcn@latest add ${siteBase}/r/${item.name}.json\``
  )
  .join("\n");

const llmsFullTxt = `${llmsTxt}
---

## Five Built-In Themes (\`<NervShell defaultTheme="...">\`)
1. \`original\` (壱九九五): 1995 broadcast obsidian, phosphor amber (#ff9100), vermilion (#ff3b1f), cel-mint (#42ffa8).
2. \`modern\` (現代戦術): Deep zinc tactical FUI, Geist Sans/Mono, crisp gold telemetry, photographic GPU bloom.
3. \`mono\` (単色記録): Zero-chroma archival grayscale where deterministic shapes and labels carry all state.
4. \`wille\` (戦艦仕様): Rebuild tactical navy with optical cyan and sync-magenta instrumentation.
5. \`blueprint\` (設計図面): Daylight archival drafting paper light theme with carbon ink and vermilion stamps.

## Minimal Next.js App Router Setup
\`\`\`tsx
// app/layout.tsx (Server Component)
import Script from "next/script";
import { getNervThemeInitScript } from "@mdrbx/nerv-ui/server";
import "@mdrbx/nerv-ui/styles.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Script id="nerv-theme-init" strategy="beforeInteractive">
          {getNervThemeInitScript({ storageKey: "nerv-app", defaultTheme: "original" })}
        </Script>
        {children}
      </body>
    </html>
  );
}
\`\`\`

## Selective GPU Bloom Attributes (\`@mdrbx/nerv-ui/post\`)
- \`data-bloom="box" | "text" | "box text"\`: Marks an element or live \`<canvas>\` as a selective bloom emitter.
- \`data-bloom-skip\`: Punches an inner text block out of the bloom mask.
- \`data-bloom-occlude\`: Prevents background bloom from bleeding behind sticky headers/footers.
- \`data-bloom-cover\`: Isolates bloom exclusively to a full-viewport takeover (e.g., \`EmergencyTakeover\`).

## Complete shadcn Registry Catalog (${registryConfig.items.length} items)
${registryList}
`;

writeFileSync(resolve(outDir, "llms.txt"), llmsTxt, "utf8");
writeFileSync(resolve(outDir, "llms-full.txt"), llmsFullTxt, "utf8");
console.log(
  `✓ Generated apps/web/public/llms.txt & llms-full.txt (${registryConfig.items.length} registry items)`
);

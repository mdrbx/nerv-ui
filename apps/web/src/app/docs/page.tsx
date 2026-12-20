"use client";

import Link from "next/link";
import { Badge, Card } from "@mdrbx/nerv-ui";
import { CodeTabs } from "../../components/CodeTabs";
import { DocsShell } from "../../components/DocsShell";

export default function DocsIntroPage() {
  return (
    <DocsShell>
      <header className="site-page-header nerv-bracketed">
        <span className="site-page-kicker">DOCUMENTATION // @MDRBX/NERV-UI v2.0.0</span>
        <h1 className="site-page-title">INTRODUCTION</h1>
        <p className="site-page-desc">
          NERV-UI v2.0 is a multi-theme, zero-Tailwind React FUI &amp; command-center design system.
          Every primitive is backed by <code>@base-ui/react</code>, every stylesheet rule is strictly
          scoped under <code>.nerv-shell</code>, and all 71+ components adapt instantaneously across
          five complete visual worlds.
        </p>
      </header>

      <div className="site-grid-3">
        <Card title="ZERO RUNTIME BLOAT" tone="nominal">
          Zero Tailwind CSS dependency, zero Framer Motion runtime, zero CSS-in-JS. One standalone
          minified stylesheet (~88 KB) + tree-shakable ESM/CJS entry points.
        </Card>
        <Card title="FIVE VISUAL WORLDS" tone="accent">
          Original (1995 broadcast), Modern (tactical deep zinc), Mono (zero-chroma archival), Wille
          (Rebuild navy/cyan), and Blueprint (daylight drafting paper).
        </Card>
        <Card title="NPM + SHADCN + AI" tone="info">
          Install as a versioned npm package, copy individual components via shadcn CLI, or pair
          with our portable Agent Skill and <code>llms.txt</code> manifest.
        </Card>
      </div>

      <CodeTabs
        title="QUICK START (30 SECONDS)"
        tabs={[
          {
            id: "install",
            label: "1. Install",
            code: "npm install @mdrbx/nerv-ui",
          },
          {
            id: "app",
            label: "2. Render",
            code: `import { NervShell, Card, Gauge, SyncBlock, Button } from "@mdrbx/nerv-ui";
import "@mdrbx/nerv-ui/styles.css";

export default function App() {
  return (
    <NervShell defaultTheme="original" persistKey="ops-desk" grid scanlines fxShortcut>
      <main style={{ padding: 24, display: "grid", gap: 16 }}>
        <Card title="CONTROL PLANE // ONLINE" bracketed>
          <Gauge label="SYNC LOAD" value={78} threshold={85} />
          <Button variant="primary">ENGAGE SYSTEM</Button>
        </Card>
        <SyncBlock scenario="drift" channelCount={6} />
      </main>
    </NervShell>
  );
}`,
          },
        ]}
      />

      <Card title="MODULAR SUBPATH EXPORTS">
        <div className="site-table-wrap">
          <table className="site-table">
            <thead>
              <tr>
                <th>IMPORT PATH</th>
                <th>CONTENTS</th>
                <th>EXTRA PEER DEPS</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ color: "var(--nerv-accent)" }}>@mdrbx/nerv-ui</td>
                <td>NervShell, Base UI primitives, Telemetry, Real-Time Sync, Signature Exclusives, SystemMap</td>
                <td>None (react, react-dom)</td>
              </tr>
              <tr>
                <td style={{ color: "var(--nerv-accent)" }}>@mdrbx/nerv-ui/styles.css</td>
                <td>Complete scoped stylesheet (.nerv-shell) for all 5 themes</td>
                <td>None</td>
              </tr>
              <tr>
                <td style={{ color: "var(--nerv-accent)" }}>@mdrbx/nerv-ui/server</td>
                <td>SSR-safe getNervThemeInitScript() for zero-FOUC theme hydration</td>
                <td>None (Server Component safe)</td>
              </tr>
              <tr>
                <td style={{ color: "var(--nerv-accent)" }}>@mdrbx/nerv-ui/post</td>
                <td>NervPostLayer WebGPU -&gt; WebGL2 -&gt; Canvas 2D selective bloom, grain &amp; CRT</td>
                <td>None (zero shader plugins)</td>
              </tr>
              <tr>
                <td style={{ color: "var(--nerv-accent)" }}>@mdrbx/nerv-ui/3d</td>
                <td>TopoMap 3D wireframe &amp; marching-squares topographic terrain</td>
                <td>three (optional peer)</td>
              </tr>
              <tr>
                <td style={{ color: "var(--nerv-accent)" }}>@mdrbx/nerv-ui/flow</td>
                <td>LogicFlow register-stack intrusion diagram + SystemMap</td>
                <td>@xyflow/react (optional peer)</td>
              </tr>
              <tr>
                <td style={{ color: "var(--nerv-accent)" }}>@mdrbx/nerv-ui/telemetry</td>
                <td>Dedicated telemetry &amp; theme-morphing chart subpath</td>
                <td>None</td>
              </tr>
              <tr>
                <td style={{ color: "var(--nerv-accent)" }}>@mdrbx/nerv-ui/clock · /sfx · /skins</td>
                <td>Unified 500 ms clock, Web Audio synth, and Canvas skin tokens</td>
                <td>None</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      <div className="site-row-between">
        <Badge tone="nominal" variant="subtle">
          READY TO UPGRADE FROM v1.0.8?
        </Badge>
        <div className="site-row">
          <Link href="/docs/installation/" className="nerv-btn nerv-pressable" data-variant="primary" data-size="md" style={{ textDecoration: "none" }}>
            INSTALLATION GUIDE →
          </Link>
          <Link href="/docs/migration-v2/" className="nerv-btn nerv-pressable" data-variant="outline" data-size="md" style={{ textDecoration: "none" }}>
            MIGRATION v1 → v2 →
          </Link>
        </div>
      </div>
    </DocsShell>
  );
}

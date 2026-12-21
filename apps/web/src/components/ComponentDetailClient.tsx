"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Badge,
  Breadcrumb,
  Card,
  NERV_THEMES,
  NERV_THEME_META,
  NervShell,
  SegmentedControl,
  useNervShell,
  type NervTheme,
} from "@mdrbx/nerv-ui";
import { CATALOG_ITEMS, getCatalogItem } from "../lib/catalog";
import { CatalogPreview } from "./CatalogPreview";
import { CodeTabs } from "./CodeTabs";

export function ComponentDetailClient({ slug }: { slug: string }) {
  const router = useRouter();
  const { theme: globalTheme } = useNervShell();
  const [stageTheme, setStageTheme] = useState<"inherit" | NervTheme>("inherit");
  const item = getCatalogItem(slug);

  if (!item) {
    return (
      <Card title="COMPONENT NOT FOUND" tone="alert">
        <p>No component matches slug &quot;{slug}&quot;.</p>
        <Link href="/components/">← Return to Catalog</Link>
      </Card>
    );
  }

  const idx = CATALOG_ITEMS.findIndex((c) => c.slug === slug);
  const prev = idx > 0 ? CATALOG_ITEMS[idx - 1] : null;
  const next = idx < CATALOG_ITEMS.length - 1 ? CATALOG_ITEMS[idx + 1] : null;

  const effectiveTheme = stageTheme === "inherit" ? globalTheme : stageTheme;

  const npmCmd =
    item.importPath === "@mdrbx/nerv-ui/3d"
      ? "npm install @mdrbx/nerv-ui three"
      : item.importPath === "@mdrbx/nerv-ui/flow"
        ? "npm install @mdrbx/nerv-ui @xyflow/react"
        : "npm install @mdrbx/nerv-ui";

  const shadcnCmd = `npx shadcn@latest add https://mdrbx.github.io/nerv-ui/r/${item.registryName}.json`;

  return (
    <div className="site-stack">
      <Breadcrumb
        items={[
          { label: "OVERVIEW", onClick: () => router.push("/") },
          { label: "COMPONENTS", onClick: () => router.push("/components/") },
          { label: item.name.toUpperCase() },
        ]}
      />

      <header className="site-page-header nerv-bracketed">
        <div className="site-row-between">
          <div className="site-stack-sm">
            <span className="site-page-kicker">
              {item.importPath} · REGISTRY: {item.registryName}
            </span>
            <h1 className="site-page-title">{item.name}</h1>
            <p className="site-page-desc">{item.description}</p>
          </div>
          <div className="site-row">
            {item.badges.map((b) => (
              <Badge key={b} tone="accent" variant="subtle" showGlyph={false}>
                {b}
              </Badge>
            ))}
          </div>
        </div>
      </header>

      {/* LIVE INTERACTIVE MULTI-THEME PREVIEW STAGE */}
      <Card
        title="INTERACTIVE PREVIEW STAGE"
        subtitle={`Rendered in ${NERV_THEME_META[effectiveTheme].label.toUpperCase()} (${NERV_THEME_META[effectiveTheme].jpLabel})`}
        headerAction={
          <SegmentedControl
            ariaLabel="Stage theme override"
            value={stageTheme}
            onValueChange={(v) => setStageTheme(v as "inherit" | NervTheme)}
            options={[
              { value: "inherit", label: "FOLLOW SITE" },
              ...NERV_THEMES.map((t) => ({ value: t, label: NERV_THEME_META[t].label })),
            ]}
          />
        }
      >
        {stageTheme === "inherit" ? (
          <div className="site-stage">
            <CatalogPreview slug={item.slug} />
          </div>
        ) : (
          <NervShell theme={stageTheme} grid scanlines style={{ padding: "var(--nerv-space-5)" }}>
            <CatalogPreview slug={item.slug} />
          </NervShell>
        )}
      </Card>

      {/* INSTALLATION & USAGE CODE TABS */}
      <CodeTabs
        title="INSTALLATION & USAGE"
        tabs={[
          { id: "usage", label: "React TSX", code: item.usage },
          { id: "npm", label: "npm Package", code: `${npmCmd}\n\nimport { ${item.name} } from "${item.importPath}";\nimport "@mdrbx/nerv-ui/styles.css";` },
          { id: "shadcn", label: "shadcn CLI", code: shadcnCmd },
        ]}
      />

      {/* PROPS API TABLE */}
      <Card title="PROPS & API REFERENCE">
        <div className="site-table-wrap">
          <table className="site-table">
            <thead>
              <tr>
                <th>PROP</th>
                <th>TYPE</th>
                <th>DEFAULT</th>
                <th>DESCRIPTION</th>
              </tr>
            </thead>
            <tbody>
              {item.props.map((p) => (
                <tr key={p.name}>
                  <td style={{ color: "var(--nerv-accent)", fontWeight: 700 }}>{p.name}</td>
                  <td>{p.type}</td>
                  <td style={{ color: "var(--nerv-ink-muted)" }}>{p.defaultVal ?? "--"}</td>
                  <td>{p.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* PREV / NEXT NAVIGATION */}
      <div className="site-row-between">
        <div>
          {prev && (
            <Link
              href={`/components/${prev.slug}/`}
              className="nerv-btn nerv-pressable"
              data-variant="ghost"
              data-size="md"
              style={{ textDecoration: "none" }}
            >
              ← {prev.name.toUpperCase()}
            </Link>
          )}
        </div>
        <Link
          href="/components/"
          className="nerv-btn nerv-pressable"
          data-variant="outline"
          data-size="md"
          style={{ textDecoration: "none" }}
        >
          ALL {CATALOG_ITEMS.length} COMPONENTS
        </Link>
        <div>
          {next && (
            <Link
              href={`/components/${next.slug}/`}
              className="nerv-btn nerv-pressable"
              data-variant="ghost"
              data-size="md"
              style={{ textDecoration: "none" }}
            >
              {next.name.toUpperCase()} →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

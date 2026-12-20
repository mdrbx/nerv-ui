"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Badge, Input, SegmentedControl } from "@mdrbx/nerv-ui";
import {
  CATALOG_CATEGORIES,
  CATALOG_ITEMS,
  type CatalogCategory,
} from "../../lib/catalog";

export default function ComponentsIndexPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | CatalogCategory>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.registryName.toLowerCase().includes(q) ||
        item.badges.some((b) => b.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  return (
    <div className="site-stack">
      <header className="site-page-header nerv-bracketed">
        <span className="site-page-kicker">
          COMPONENT DIRECTORY // {CATALOG_ITEMS.length} PRODUCTION MODULES · 5 THEMES
        </span>
        <h1 className="site-page-title">COMPONENT CATALOG</h1>
        <p className="site-page-desc">
          Every component ships in both the zero-Tailwind <code>@mdrbx/nerv-ui</code> npm package
          and the copy-paste shadcn registry. Open any card for an interactive multi-theme stage,
          TSX code, and props reference.
        </p>

        <div className="site-row-between" style={{ marginTop: "var(--nerv-space-2)" }}>
          <SegmentedControl
            ariaLabel="Filter by category"
            value={category}
            onValueChange={(v) => setCategory(v as "all" | CatalogCategory)}
            options={[
              { value: "all", label: `ALL (${CATALOG_ITEMS.length})` },
              ...CATALOG_CATEGORIES.map((c) => ({
                value: c.id,
                label: `${c.label.split(" ")[0]} (${CATALOG_ITEMS.filter((i) => i.category === c.id).length})`,
              })),
            ]}
          />

          <div style={{ minWidth: "min(100%, 300px)" }}>
            <Input
              aria-label="Search components"
              placeholder="Filter by name, Base UI, WebGPU..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
      </header>

      <section className="site-grid-3">
        {filtered.map((item) => (
          <Link
            key={item.slug}
            href={`/components/${item.slug}/`}
            className="site-catalog-card"
          >
            <div className="site-stack-sm">
              <div className="site-row-between">
                <h2 className="site-catalog-title">{item.name}</h2>
                <Badge tone="accent" variant="subtle" showGlyph={false}>
                  {item.importPath === "@mdrbx/nerv-ui"
                    ? "CORE"
                    : item.importPath.replace("@mdrbx/nerv-ui/", "/")}
                </Badge>
              </div>
              <p className="site-catalog-desc">{item.description}</p>
            </div>

            <div className="site-row-between">
              <div className="site-row">
                {item.badges.slice(0, 2).map((b) => (
                  <Badge key={b} tone="neutral" variant="outline" showGlyph={false}>
                    {b}
                  </Badge>
                ))}
              </div>
              <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-accent)" }}>
                OPEN STAGE →
              </span>
            </div>
          </Link>
        ))}
      </section>

      {filtered.length === 0 && (
        <div className="site-page-header" style={{ alignItems: "center", textAlign: "center" }}>
          <strong className="nerv-type-label">NO COMPONENTS MATCH &quot;{query}&quot;</strong>
          <span className="site-catalog-desc">Try searching for &quot;Base UI&quot;, &quot;Three.js&quot;, &quot;Canvas&quot;, or &quot;Chart&quot;.</span>
        </div>
      )}
    </div>
  );
}

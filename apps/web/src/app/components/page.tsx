"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Badge, Input, SegmentedControl } from "@mdrbx/nerv-ui";
import {
  CATALOG_CATEGORIES,
  CATALOG_ITEMS,
  type CatalogCategory,
} from "../../lib/catalog";
import { CatalogCardPreview } from "../../components/CatalogCardPreview";

// Visual-first ordering so the most iconic instruments appear right at the top
const VISUAL_CATEGORY_ORDER: CatalogCategory[] = [
  "canon",
  "realtime",
  "command",
  "telemetry",
  "overlays",
  "display",
  "inputs",
  "foundation",
];

export default function ComponentsIndexPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | CatalogCategory>("all");
  const [viewMode, setViewMode] = useState<"gallery" | "compact">("gallery");

  const orderedCategories = useMemo(
    () =>
      VISUAL_CATEGORY_ORDER.map((id) => CATALOG_CATEGORIES.find((c) => c.id === id)!).filter(Boolean),
    []
  );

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

  const sections = useMemo(() => {
    const activeCats =
      category === "all"
        ? orderedCategories
        : orderedCategories.filter((c) => c.id === category);

    return activeCats
      .map((cat) => ({
        cat,
        items: filtered.filter((item) => item.category === cat.id),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [orderedCategories, category, filtered]);

  return (
    <div className="site-stack">
      <header className="site-page-header nerv-bracketed">
        <div className="site-row-between">
          <div className="site-stack-sm">
            <span className="site-page-kicker">
              VISUAL COMPONENT DIRECTORY // {CATALOG_ITEMS.length} PRODUCTION MODULES · 5 THEMES · ZERO TAILWIND
            </span>
            <h1 className="site-page-title">COMPONENT CATALOG</h1>
            <p className="site-page-desc">
              Every module renders a live theme-reactive preview directly in its card before you open
              the full interactive workbench, copyable TSX snippet, shadcn CLI command, and props reference.
            </p>
          </div>
          <div className="site-row">
            <SegmentedControl
              ariaLabel="Catalog display mode"
              value={viewMode}
              onValueChange={(v) => setViewMode(v as "gallery" | "compact")}
              options={[
                { value: "gallery", label: "VISUAL GALLERY" },
                { value: "compact", label: "COMPACT INDEX" },
              ]}
            />
          </div>
        </div>

        <div className="site-row-between" style={{ marginTop: "var(--nerv-space-2)" }}>
          <div style={{ flex: "1 1 320px", maxWidth: 440 }}>
            <Input
              aria-label="Search components"
              placeholder="Search 80 components (HexField, Blood Type, MAGI, Base UI, WebGPU...)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-xs)", color: "var(--nerv-ink-muted)" }}>
            SHOWING {filtered.length} / {CATALOG_ITEMS.length} MODULES
          </span>
        </div>
      </header>

      <div className="site-grid-catalog">
        {/* Sticky Left Category Navigation Rail */}
        <aside className="site-catalog-sidebar" aria-label="Component categories">
          <div className="site-catalog-nav-head">CATEGORIES // 08</div>
          <button
            type="button"
            className="site-catalog-nav-btn"
            data-active={category === "all"}
            onClick={() => setCategory("all")}
          >
            <span>00 // ALL MODULES</span>
            <strong>{CATALOG_ITEMS.length}</strong>
          </button>
          {orderedCategories.map((c, idx) => {
            const count = CATALOG_ITEMS.filter((i) => i.category === c.id).length;
            return (
              <button
                key={c.id}
                type="button"
                className="site-catalog-nav-btn"
                data-active={category === c.id}
                onClick={() => setCategory(c.id)}
              >
                <span>
                  0{idx + 1} // {c.label}
                  <small className="site-catalog-nav-jp">{c.jp}</small>
                </span>
                <strong>{count}</strong>
              </button>
            );
          })}
        </aside>

        {/* Grouped Visual Sections */}
        <div className="site-stack">
          {sections.map(({ cat, items }, secIdx) => (
            <section key={cat.id} id={`cat-${cat.id}`} className="site-stack-sm">
              <div className="site-catalog-section-head">
                <div className="site-row">
                  <span className="site-catalog-section-index">0{secIdx + 1}</span>
                  <h2 className="site-catalog-section-title">{cat.label}</h2>
                  <span className="nerv-chart-jp">{cat.jp}</span>
                </div>
                <Badge tone="accent" variant="outline" showGlyph={false}>
                  {items.length} MODULES
                </Badge>
              </div>

              <div className={viewMode === "gallery" ? "site-grid-gallery" : "site-grid-3"}>
                {items.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/components/${item.slug}/`}
                    className={viewMode === "gallery" ? "site-visual-card" : "site-catalog-card"}
                  >
                    {viewMode === "gallery" && <CatalogCardPreview slug={item.slug} />}

                    <div className="site-visual-card-meta">
                      <div className="site-row-between">
                        <h3 className="site-catalog-title">{item.name}</h3>
                        <Badge tone="accent" variant="subtle" showGlyph={false}>
                          {item.importPath === "@mdrbx/nerv-ui"
                            ? "CORE"
                            : item.importPath.replace("@mdrbx/nerv-ui/", "/")}
                        </Badge>
                      </div>
                      <p className="site-catalog-desc">{item.description}</p>
                      <div className="site-row-between" style={{ marginTop: "auto", paddingTop: "0.35rem" }}>
                        <div className="site-row">
                          {item.badges.slice(0, 2).map((b) => (
                            <Badge key={b} tone="neutral" variant="outline" showGlyph={false}>
                              {b}
                            </Badge>
                          ))}
                        </div>
                        <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-accent)" }}>
                          OPEN →
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}

          {filtered.length === 0 && (
            <div className="site-page-header" style={{ alignItems: "center", textAlign: "center" }}>
              <strong className="nerv-type-label">NO COMPONENTS MATCH &quot;{query}&quot;</strong>
              <span className="site-catalog-desc">
                Try searching for &quot;Blood Type&quot;, &quot;HexField&quot;, &quot;MAGI&quot;, &quot;Base UI&quot;, or &quot;Rebuild&quot;.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

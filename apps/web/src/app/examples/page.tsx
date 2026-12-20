"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge, SegmentedControl, useNervShell } from "@mdrbx/nerv-ui";
import { EXAMPLE_TEMPLATES, type ExampleGroup } from "../../lib/examples";
import { CatalogCardPreview } from "../../components/CatalogCardPreview";

export default function ExamplesIndexPage() {
  const { meta } = useNervShell();
  const [group, setGroup] = useState<"all" | ExampleGroup>("all");

  const visible =
    group === "all"
      ? EXAMPLE_TEMPLATES
      : EXAMPLE_TEMPLATES.filter((t) => t.group === group);

  const ops = visible.filter((t) => t.group === "operations");
  const apps = visible.filter((t) => t.group === "applications");

  return (
    <div className="site-stack">
      <header className="site-page-header nerv-bracketed">
        <div className="site-row-between">
          <div className="site-stack-sm">
            <span className="site-page-kicker">
              15 FULL-PAGE APPLICATION TEMPLATES // MULTI-THEME LIVE DEMOS ({meta.label.toUpperCase()})
            </span>
            <h1 className="site-page-title">APPLICATION EXAMPLES</h1>
            <p className="site-page-desc">
              Fifteen complete operational &amp; production application pages spanning iconic NERV / WILLE
              command consoles (Central Dogma, Operation Yashima, Entry Plug, MAGI 666, AAA Wunder) and
              real-world software screens (AI Agent Ops, Zero-Trust Auth, File Vault, Incident Reports, Forms, System States).
            </p>
          </div>
          <Badge tone="nominal" variant="subtle">
            15 PAGES × 5 THEMES
          </Badge>
        </div>

        <SegmentedControl
          ariaLabel="Filter example templates"
          value={group}
          onValueChange={(v) => setGroup(v as "all" | ExampleGroup)}
          options={[
            { value: "all", label: `ALL TEMPLATES (${EXAMPLE_TEMPLATES.length})` },
            { value: "operations", label: "NERV & WILLE OPS (8)" },
            { value: "applications", label: "PRODUCTION APPS (7)" },
          ]}
        />
      </header>

      {ops.length > 0 && (
        <section className="site-stack-sm">
          <div className="site-catalog-section-head">
            <div className="site-row">
              <span className="site-catalog-section-index">01</span>
              <h2 className="site-catalog-section-title">NERV &amp; WILLE TACTICAL OPERATIONS</h2>
              <span className="nerv-chart-jp">作戦発令所</span>
            </div>
            <Badge tone="accent" variant="outline" showGlyph={false}>
              {ops.length} FULL PAGES
            </Badge>
          </div>

          <div className="site-grid-gallery">
            {ops.map((tpl) => (
              <Link key={tpl.slug} href={`/examples/${tpl.slug}/`} className="site-visual-card">
                <CatalogCardPreview slug={tpl.previewSlug} />
                <div className="site-visual-card-meta">
                  <div className="site-row-between">
                    <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-accent)", fontWeight: 700 }}>
                      {tpl.code} // {tpl.jpLabel}
                    </span>
                    <Badge tone="info" variant="subtle" showGlyph={false}>
                      {tpl.recommendedTheme.toUpperCase()}
                    </Badge>
                  </div>
                  <h3 className="site-catalog-title">{tpl.title}</h3>
                  <p className="site-catalog-desc">{tpl.description}</p>
                  <div className="site-row-between" style={{ marginTop: "auto", paddingTop: "0.35rem" }}>
                    <div className="site-row">
                      {tpl.components.slice(0, 3).map((c) => (
                        <Badge key={c} tone="neutral" variant="outline" showGlyph={false}>
                          {c}
                        </Badge>
                      ))}
                    </div>
                    <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-accent)" }}>
                      LAUNCH →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {apps.length > 0 && (
        <section className="site-stack-sm">
          <div className="site-catalog-section-head">
            <div className="site-row">
              <span className="site-catalog-section-index">02</span>
              <h2 className="site-catalog-section-title">PRODUCTION SOFTWARE &amp; APP SCREENS</h2>
              <span className="nerv-chart-jp">実用画面</span>
            </div>
            <Badge tone="nominal" variant="outline" showGlyph={false}>
              {apps.length} FULL PAGES
            </Badge>
          </div>

          <div className="site-grid-gallery">
            {apps.map((tpl) => (
              <Link key={tpl.slug} href={`/examples/${tpl.slug}/`} className="site-visual-card">
                <CatalogCardPreview slug={tpl.previewSlug} />
                <div className="site-visual-card-meta">
                  <div className="site-row-between">
                    <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-accent)", fontWeight: 700 }}>
                      {tpl.code} // {tpl.jpLabel}
                    </span>
                    <Badge tone="nominal" variant="subtle" showGlyph={false}>
                      {tpl.recommendedTheme.toUpperCase()}
                    </Badge>
                  </div>
                  <h3 className="site-catalog-title">{tpl.title}</h3>
                  <p className="site-catalog-desc">{tpl.description}</p>
                  <div className="site-row-between" style={{ marginTop: "auto", paddingTop: "0.35rem" }}>
                    <div className="site-row">
                      {tpl.components.slice(0, 3).map((c) => (
                        <Badge key={c} tone="neutral" variant="outline" showGlyph={false}>
                          {c}
                        </Badge>
                      ))}
                    </div>
                    <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-accent)" }}>
                      LAUNCH →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

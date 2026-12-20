"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const DOC_TOPICS = [
  { slug: "", href: "/docs/", label: "00 // Introduction" },
  { slug: "installation", href: "/docs/installation/", label: "01 // Installation" },
  { slug: "theming", href: "/docs/theming/", label: "02 // Theming (5 Worlds)" },
  { slug: "motion-and-sound", href: "/docs/motion-and-sound/", label: "03 // Clock & Web Audio" },
  { slug: "post-processing", href: "/docs/post-processing/", label: "04 // GPU Post-Processing" },
  { slug: "migration-v2", href: "/docs/migration-v2/", label: "05 // Migration v1 → v2" },
] as const;

export function DocsShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/docs/";
  const clean = pathname.replace(/\/$/, "") || "/docs";

  return (
    <div className="site-grid-docs">
      <aside className="site-docs-nav" aria-label="Documentation chapters">
        <div className="site-docs-nav-head">DOCUMENTATION // v2.0</div>
        {DOC_TOPICS.map((topic) => {
          const target = topic.href.replace(/\/$/, "");
          const isCurrent = clean === target;
          return (
            <Link
              key={topic.href}
              href={topic.href}
              className="site-docs-link"
              aria-current={isCurrent ? "page" : undefined}
            >
              <span>{topic.label}</span>
              {isCurrent && <span>▸</span>}
            </Link>
          );
        })}
      </aside>

      <div className="site-stack">{children}</div>
    </div>
  );
}

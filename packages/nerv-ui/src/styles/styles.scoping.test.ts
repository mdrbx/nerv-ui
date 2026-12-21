import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

function collectCssFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectCssFiles(full));
    } else if (entry.name.endsWith(".css")) {
      out.push(full);
    }
  }
  return out;
}

function stripCommentsAndAtBlocks(css: string): string {
  // Remove block comments
  let s = css.replace(/\/\*[\s\S]*?\*\//g, "");
  // Remove @import lines
  s = s.replace(/@import\s+[^;]+;/g, "");
  // Remove @keyframes blocks entirely (keyframes are named animations, not element selectors)
  s = s.replace(/@keyframes\s+[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
  // Unwrap @media wrappers so we still inspect inner selectors
  s = s.replace(/@media[^{]+\{/g, "");
  return s;
}

describe("Scoped CSS contract (.nerv-shell)", () => {
  it("scopes every CSS selector under .nerv-shell with zero global resets", () => {
    const stylesDir = resolve(__dirname);
    const files = collectCssFiles(stylesDir);
    expect(files.length).toBeGreaterThanOrEqual(8);

    const violations: string[] = [];

    for (const file of files) {
      const raw = readFileSync(file, "utf-8");
      const cleaned = stripCommentsAndAtBlocks(raw);
      const selectorMatches = cleaned.matchAll(/([^{}]+)\{/g);

      for (const match of selectorMatches) {
        const blockHeader = match[1]?.trim();
        if (!blockHeader) continue;

        for (const selector of blockHeader.split(",")) {
          const trimmed = selector.trim();
          if (!trimmed) continue;
          if (!trimmed.startsWith(".nerv-shell")) {
            violations.push(`${file}: unscoped selector "${trimmed}"`);
          }
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("defines every referenced var(--nerv-*) custom property in tokens or themes", () => {
    const stylesDir = resolve(__dirname);
    const files = collectCssFiles(stylesDir);
    const defined = new Set<string>();

    // Optional external font source variables supplied by next/font or consumers (with fallbacks)
    const externalFontSrcVars = new Set([
      "--nerv-font-mincho-src",
      "--nerv-font-display-src",
      "--nerv-font-telop-src",
      "--nerv-font-serif-src",
      "--nerv-font-mono-src",
      "--nerv-font-wide-src",
      "--nerv-font-type-src",
      "--nerv-font-geist-src",
      "--nerv-font-geist-mono-src",
    ]);

    for (const file of files) {
      const raw = readFileSync(file, "utf-8");
      for (const m of raw.matchAll(/(--nerv-[a-z0-9-]+)\s*:/g)) {
        if (m[1]) defined.add(m[1]);
      }
    }

    const undefinedRefs: string[] = [];
    for (const file of files) {
      const raw = readFileSync(file, "utf-8");
      for (const m of raw.matchAll(/var\(\s*(--nerv-[a-z0-9-]+)/g)) {
        const token = m[1];
        if (token && !defined.has(token) && !externalFontSrcVars.has(token)) {
          undefinedRefs.push(`${file}: undefined ${token}`);
        }
      }
    }

    expect(undefinedRefs).toEqual([]);
  });
});

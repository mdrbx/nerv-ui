"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Badge,
  Button,
  CommandPalette,
  EmergencyTakeover,
  NERV_DENSITIES,
  NERV_FX_MODES,
  NERV_THEMES,
  NERV_THEME_META,
  NervShell,
  NervToastProvider,
  NervTooltipProvider,
  SegmentedControl,
  useNervShell,
  useNervToast,
} from "@mdrbx/nerv-ui";
import {
  NervPostLayer,
  POST_THEME_PROFILES,
  type BloomCollectStats,
  type NervPostBackend,
} from "@mdrbx/nerv-ui/post";

export interface SitePostState {
  gpuBackend: NervPostBackend;
  bloomStats: BloomCollectStats;
  overrides: {
    bloom?: number;
    grain?: number;
    vignette?: number;
    crt?: number;
  };
  setOverrides: (next: {
    bloom?: number;
    grain?: number;
    vignette?: number;
    crt?: number;
  }) => void;
  resetOverrides: () => void;
  triggerEmergency: () => void;
}

const SitePostContext = createContext<SitePostState | null>(null);

export function useSitePost(): SitePostState {
  const ctx = useContext(SitePostContext);
  if (!ctx) {
    throw new Error("useSitePost must be used inside SiteChrome");
  }
  return ctx;
}

const STATIC_BASE = process.env.NODE_ENV === "production" ? "/nerv-ui" : "";

const NAV_ITEMS = [
  { href: "/", label: "Overview" },
  { href: "/components/", label: "Components" },
  { href: "/blocks/", label: "Blocks" },
  { href: "/typeset/", label: "Typeset" },
  { href: "/examples/", label: "Examples" },
  { href: "/docs/", label: "Docs" },
];

function isNavActive(pathname: string, href: string): boolean {
  const cleanPath = pathname.replace(/\/$/, "") || "/";
  const cleanHref = href.replace(/\/$/, "") || "/";
  if (cleanHref === "/") return cleanPath === "/";
  return cleanPath === cleanHref || cleanPath.startsWith(`${cleanHref}/`);
}

function SiteChromeInner({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const toast = useNervToast();
  const {
    theme,
    meta,
    density,
    fx,
    sfxEnabled,
    setTheme,
    setDensity,
    setFx,
    setSfxEnabled,
    playSfx,
  } = useNervShell();

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [gpuBackend, setGpuBackend] = useState<NervPostBackend>("disabled");
  const [bloomStats, setBloomStats] = useState<BloomCollectStats>({
    emitterCount: 0,
    occluderCount: 0,
    hasCover: false,
  });
  const [overrides, setOverrides] = useState<SitePostState["overrides"]>({});

  const postContextValue = useMemo<SitePostState>(
    () => ({
      gpuBackend,
      bloomStats,
      overrides,
      setOverrides,
      resetOverrides: () => setOverrides({}),
      triggerEmergency: () => setEmergencyOpen(true),
    }),
    [gpuBackend, bloomStats, overrides]
  );

  const commands = useMemo(
    () => [
      ...NAV_ITEMS.map((item) => ({
        id: `nav-${item.href}`,
        group: "NAVIGATION",
        label: `Open ${item.label} (${item.href})`,
        keywords: [item.label.toLowerCase(), item.href],
        onSelect: () => router.push(item.href),
      })),
      {
        id: "nav-migration",
        group: "NAVIGATION",
        label: "Open v1 -> v2 Migration Guide (/docs/migration-v2/)",
        keywords: ["migration", "upgrade", "v1", "v2"],
        onSelect: () => router.push("/docs/migration-v2/"),
      },
      ...NERV_THEMES.map((t) => ({
        id: `theme-${t}`,
        group: "THEMES",
        label: `Switch Theme -> ${NERV_THEME_META[t].label} (${NERV_THEME_META[t].jpLabel})`,
        keywords: [t, NERV_THEME_META[t].label, NERV_THEME_META[t].colorScheme],
        onSelect: () => {
          setTheme(t);
          setOverrides({});
          toast.add({
            title: `THEME: ${NERV_THEME_META[t].label.toUpperCase()}`,
            description: NERV_THEME_META[t].tagline,
            tone: "nominal",
          });
        },
      })),
      {
        id: "cycle-fx",
        group: "OPTICAL FX & AUDIO",
        label: `Cycle Visual FX (Current: ${fx.toUpperCase()})`,
        shortcut: "P",
        onSelect: () => {
          const next = fx === "off" ? "css" : fx === "css" ? "gpu" : "off";
          setFx(next);
          playSfx("cut");
        },
      },
      {
        id: "toggle-sfx",
        group: "OPTICAL FX & AUDIO",
        label: sfxEnabled ? "Mute Web Audio SFX" : "Enable Web Audio SFX",
        onSelect: () => setSfxEnabled(!sfxEnabled),
      },
      {
        id: "trigger-emergency",
        group: "SIMULATION",
        label: "Trigger Full-Screen Emergency Takeover",
        keywords: ["alert", "emergency", "hex", "takeover"],
        onSelect: () => setEmergencyOpen(true),
      },
    ],
    [router, setTheme, toast, fx, setFx, playSfx, sfxEnabled, setSfxEnabled]
  );

  const activeProfile = POST_THEME_PROFILES[theme];

  return (
    <SitePostContext.Provider value={postContextValue}>
      <NervPostLayer
        bloomIntensity={overrides.bloom}
        grainIntensity={overrides.grain}
        vignetteIntensity={overrides.vignette}
        crtStrength={overrides.crt}
        onBackendReady={setGpuBackend}
        onStats={setBloomStats}
      />

      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        items={commands}
      />

      <EmergencyTakeover
        open={emergencyOpen}
        onDismiss={() => setEmergencyOpen(false)}
      />

      <header className="site-topbar" data-bloom-occlude="">
        <div className="site-brand-group">
          <Link href="/" className="site-brand">
            <span className="site-brand-jp">{meta.jpLabel}</span>
            <span className="site-brand-name">NERV-UI</span>
            <Badge tone="nominal" variant="subtle" showGlyph={false}>
              v2.0
            </Badge>
          </Link>

          <nav className="site-nav" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="site-nav-link"
                aria-current={isNavActive(pathname, item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="site-controls">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPaletteOpen(true)}
            aria-label="Open command palette"
          >
            CMD [⌘K]
          </Button>

          <SegmentedControl
            ariaLabel="Theme"
            value={theme}
            onValueChange={(next) => {
              setTheme(next as typeof theme);
              setOverrides({});
              playSfx("tick");
            }}
            options={NERV_THEMES.map((t) => ({
              value: t,
              label: NERV_THEME_META[t].label,
            }))}
          />

          <SegmentedControl
            ariaLabel="Density"
            value={density}
            onValueChange={(next) => setDensity(next as typeof density)}
            options={NERV_DENSITIES.map((d) => ({
              value: d,
              label: d === "comfortable" ? "COMF" : d === "compact" ? "COMP" : "NORM",
            }))}
          />

          <SegmentedControl
            ariaLabel="Visual FX mode"
            value={fx}
            onValueChange={(next) => {
              setFx(next as typeof fx);
              playSfx("cut");
            }}
            options={NERV_FX_MODES.map((m) => ({ value: m, label: `FX:${m}` }))}
          />

          {fx === "gpu" && (
            <Badge
              tone={gpuBackend === "webgpu" ? "nominal" : "accent"}
              variant="outline"
              showGlyph={false}
            >
              {gpuBackend.toUpperCase()}
            </Badge>
          )}

          <button
            type="button"
            className="site-seg-btn nerv-pressable"
            aria-pressed={sfxEnabled}
            onClick={() => setSfxEnabled(!sfxEnabled)}
          >
            SFX:{sfxEnabled ? "ON" : "OFF"}
          </button>
        </div>
      </header>

      <main className="site-main">{children}</main>

      <footer className="site-footer" data-bloom-occlude="">
        <div className="site-footer-inner">
          <div className="site-row">
            <span>@mdrbx/nerv-ui v2.0.0 · MIT</span>
            <span>·</span>
            <span>
              PROFILE: {meta.label.toUpperCase()} ({activeProfile.lightMode ? "DAYLIGHT PAPER" : "EMISSIVE"})
            </span>
            <span>·</span>
            <span>ZERO TAILWIND · ZERO FRAMER MOTION · 100% SCOPED</span>
          </div>
          <div className="site-row">
            <Link href="/docs/migration-v2/">Migration v1→v2</Link>
            <span>·</span>
            <a href={`${STATIC_BASE}/r/registry.json`}>Registry JSON</a>
            <span>·</span>
            <a href={`${STATIC_BASE}/llms.txt`}>llms.txt</a>
            <span>·</span>
            <a
              href="https://github.com/mdrbx/nerv-ui"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </SitePostContext.Provider>
  );
}

export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <NervShell
      className="site-shell"
      defaultTheme="original"
      persistKey="nerv-v2"
      grid
      scanlines
      fxShortcut
    >
      <NervTooltipProvider>
        <NervToastProvider>
          <SiteChromeInner>{children}</SiteChromeInner>
        </NervToastProvider>
      </NervTooltipProvider>
    </NervShell>
  );
}

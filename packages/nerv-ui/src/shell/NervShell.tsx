import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import {
  NervShellContext,
  NERV_THEME_META,
  getNervCanvasSkin,
  isNervDensity,
  isNervFxMode,
  isNervTheme,
  type NervDensity,
  type NervFxMode,
  type NervTheme,
} from "../theme";
import { playNervSfx, setNervSfxEnabled, type NervSfxCue } from "../sfx";

export interface NervShellProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Controlled theme. Omit to let NervShell manage theme state internally. */
  theme?: NervTheme;
  /** Initial theme when uncontrolled (defaults to "original"). */
  defaultTheme?: NervTheme;
  /** Called whenever theme changes via context or persistence. */
  onThemeChange?: (theme: NervTheme) => void;

  /** Controlled layout density. */
  density?: NervDensity;
  /** Initial density when uncontrolled (defaults to "normal"). */
  defaultDensity?: NervDensity;
  /** Called whenever density changes. */
  onDensityChange?: (density: NervDensity) => void;

  /** Controlled optical post-processing / halation mode. */
  fx?: NervFxMode;
  /** Initial FX mode when uncontrolled (defaults to theme's defaultFx). */
  defaultFx?: NervFxMode;
  /** Called whenever FX mode changes. */
  onFxChange?: (fx: NervFxMode) => void;

  /** Enable Web Audio API tactile sound cues (OFF by default). */
  sfx?: boolean;
  /** Initial SFX state when uncontrolled (defaults to false). */
  defaultSfx?: boolean;
  /** Called whenever SFX state changes. */
  onSfxChange?: (enabled: boolean) => void;

  /** Render subtle technical coordinate grid behind shell content. */
  grid?: boolean;
  /** Render subtle CRT scanlines on themes that support them (Original / Wille). */
  scanlines?: boolean;
  /** Optional localStorage prefix to persist theme, density, and FX across reloads. */
  persistKey?: string;
  /** Allow pressing "P" outside text inputs to toggle FX on/off (default: false). */
  fxShortcut?: boolean;
  /** Optional CSS variable classes (e.g., Next.js next/font variable classes). */
  fontClassName?: string;
  /** Optional runtime CSS custom-property overrides (e.g., { "--nerv-accent": "#ff9900" }). */
  tokens?: Record<string, string>;
  children?: ReactNode;
}

export const NervShell = forwardRef<HTMLDivElement, NervShellProps>(function NervShell(
  {
    theme: controlledTheme,
    defaultTheme = "original",
    onThemeChange,
    density: controlledDensity,
    defaultDensity = "normal",
    onDensityChange,
    fx: controlledFx,
    defaultFx,
    onFxChange,
    sfx: controlledSfx,
    defaultSfx = false,
    onSfxChange,
    grid = false,
    scanlines = true,
    persistKey,
    fxShortcut = false,
    fontClassName,
    tokens,
    className,
    style,
    children,
    ...rest
  },
  ref
) {
  const [uncontrolledTheme, setUncontrolledTheme] = useState<NervTheme>(defaultTheme);
  const [uncontrolledDensity, setUncontrolledDensity] = useState<NervDensity>(defaultDensity);
  const [uncontrolledFx, setUncontrolledFx] = useState<NervFxMode | undefined>(defaultFx);
  const [uncontrolledSfx, setUncontrolledSfx] = useState<boolean>(defaultSfx);

  const theme = controlledTheme ?? uncontrolledTheme;
  const density = controlledDensity ?? uncontrolledDensity;
  const meta = NERV_THEME_META[theme];
  const fx = controlledFx ?? uncontrolledFx ?? meta.defaultFx;
  const sfxEnabled = controlledSfx ?? uncontrolledSfx;

  // Hydrate persisted preferences on mount if persistKey is configured
  useEffect(() => {
    if (!persistKey || typeof window === "undefined") return;
    try {
      const q = new URLSearchParams(window.location.search);
      const qTheme = q.get("theme");
      const qDensity = q.get("density");
      const qFx = q.get("fx");

      const savedTheme = qTheme ?? window.localStorage.getItem(`${persistKey}:theme`);
      if (controlledTheme === undefined && isNervTheme(savedTheme)) {
        setUncontrolledTheme(savedTheme);
      }

      const savedDensity = qDensity ?? window.localStorage.getItem(`${persistKey}:density`);
      if (controlledDensity === undefined && isNervDensity(savedDensity)) {
        setUncontrolledDensity(savedDensity);
      }

      const savedFx = qFx ?? window.localStorage.getItem(`${persistKey}:fx`);
      if (controlledFx === undefined && isNervFxMode(savedFx)) {
        setUncontrolledFx(savedFx);
      }
    } catch {
      // Ignore storage errors in restricted environments.
    }
  }, [persistKey, controlledTheme, controlledDensity, controlledFx]);

  // Synchronize global SFX gate
  useEffect(() => {
    setNervSfxEnabled(sfxEnabled);
  }, [sfxEnabled]);

  const setTheme = useCallback(
    (next: NervTheme) => {
      if (controlledTheme === undefined) {
        setUncontrolledTheme(next);
      }
      if (persistKey && typeof window !== "undefined") {
        try {
          window.localStorage.setItem(`${persistKey}:theme`, next);
        } catch {
          // ignore
        }
      }
      onThemeChange?.(next);
    },
    [controlledTheme, persistKey, onThemeChange]
  );

  const setDensity = useCallback(
    (next: NervDensity) => {
      if (controlledDensity === undefined) {
        setUncontrolledDensity(next);
      }
      if (persistKey && typeof window !== "undefined") {
        try {
          window.localStorage.setItem(`${persistKey}:density`, next);
        } catch {
          // ignore
        }
      }
      onDensityChange?.(next);
    },
    [controlledDensity, persistKey, onDensityChange]
  );

  const setFx = useCallback(
    (next: NervFxMode) => {
      if (controlledFx === undefined) {
        setUncontrolledFx(next);
      }
      if (persistKey && typeof window !== "undefined") {
        try {
          window.localStorage.setItem(`${persistKey}:fx`, next);
        } catch {
          // ignore
        }
      }
      onFxChange?.(next);
    },
    [controlledFx, persistKey, onFxChange]
  );

  const setSfx = useCallback(
    (next: boolean) => {
      if (controlledSfx === undefined) {
        setUncontrolledSfx(next);
      }
      setNervSfxEnabled(next);
      onSfxChange?.(next);
    },
    [controlledSfx, onSfxChange]
  );

  // Optional "P" shortcut to toggle FX
  useEffect(() => {
    if (!fxShortcut || typeof window === "undefined") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key.toLowerCase() !== "p") return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      setFx(fx === "off" ? meta.defaultFx === "off" ? "css" : meta.defaultFx : "off");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fxShortcut, fx, meta.defaultFx, setFx]);

  const playSfx = useCallback(
    (cue: NervSfxCue) => (sfxEnabled ? playNervSfx(cue) : false),
    [sfxEnabled]
  );

  const skin = useMemo(() => getNervCanvasSkin(theme), [theme]);

  const contextValue = useMemo(
    () => ({
      theme,
      meta,
      skin,
      density,
      fx,
      sfxEnabled,
      fontClassName,
      setTheme,
      setDensity,
      setFx,
      setSfxEnabled: setSfx,
      playSfx,
    }),
    [
      theme,
      meta,
      skin,
      density,
      fx,
      sfxEnabled,
      fontClassName,
      setTheme,
      setDensity,
      setFx,
      setSfx,
      playSfx,
    ]
  );

  const halation = fx !== "off" && meta.supportsHalation ? "on" : "off";
  const classes = ["nerv-shell", fontClassName, className].filter(Boolean).join(" ");
  const mergedStyle = tokens ? ({ ...tokens, ...style } as CSSProperties) : style;

  return (
    <div
      ref={ref}
      className={classes}
      style={mergedStyle}
      data-theme={theme}
      data-density={density}
      data-fx={fx}
      data-halation={halation}
      data-grid={grid ? "on" : "off"}
      data-scanlines={scanlines && fx !== "off" ? "on" : "off"}
      suppressHydrationWarning={Boolean(persistKey)}
      {...rest}
    >
      <NervShellContext.Provider value={contextValue}>
        {children}
      </NervShellContext.Provider>
    </div>
  );
});

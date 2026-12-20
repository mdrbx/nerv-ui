import { createContext, useContext } from "react";
import { getNervCanvasSkin, type NervCanvasSkin } from "./skins";
import {
  NERV_THEME_META,
  type NervDensity,
  type NervFxMode,
  type NervTheme,
  type NervThemeMeta,
} from "./types";
import { playNervSfx, type NervSfxCue } from "../sfx";

export interface NervShellContextValue {
  theme: NervTheme;
  meta: NervThemeMeta;
  skin: NervCanvasSkin;
  density: NervDensity;
  fx: NervFxMode;
  sfxEnabled: boolean;
  fontClassName?: string;
  setTheme: (theme: NervTheme) => void;
  setDensity: (density: NervDensity) => void;
  setFx: (fx: NervFxMode) => void;
  setSfxEnabled: (enabled: boolean) => void;
  playSfx: (cue: NervSfxCue) => boolean;
}

const noop = () => {};

const defaultContextValue: NervShellContextValue = {
  theme: "original",
  meta: NERV_THEME_META.original,
  skin: getNervCanvasSkin("original"),
  density: "normal",
  fx: "css",
  sfxEnabled: false,
  setTheme: noop,
  setDensity: noop,
  setFx: noop,
  setSfxEnabled: noop,
  playSfx: (cue) => playNervSfx(cue),
};

export const NervShellContext = createContext<NervShellContextValue>(defaultContextValue);

export function useNervShell(): NervShellContextValue {
  return useContext(NervShellContext);
}

export function useNervTheme(): NervTheme {
  return useContext(NervShellContext).theme;
}

export function useNervSkin(): NervCanvasSkin {
  return useContext(NervShellContext).skin;
}

export function useNervDensity(): NervDensity {
  return useContext(NervShellContext).density;
}

export function useNervFx(): {
  fx: NervFxMode;
  setFx: (fx: NervFxMode) => void;
} {
  const { fx, setFx } = useContext(NervShellContext);
  return { fx, setFx };
}

export function useNervSfx(): {
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
  play: (cue: NervSfxCue) => boolean;
} {
  const { sfxEnabled, setSfxEnabled, playSfx } = useContext(NervShellContext);
  return { enabled: sfxEnabled, setEnabled: setSfxEnabled, play: playSfx };
}

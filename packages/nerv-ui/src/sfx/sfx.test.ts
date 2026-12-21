import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  NERV_SFX_CUES,
  isNervSfxEnabled,
  setNervSfxEnabled,
  setNervSfxVolume,
  getNervSfxVolume,
  playNervSfx,
  resetNervSfx,
} from "./index";

describe("NERV Web Audio SFX engine", () => {
  beforeEach(() => {
    resetNervSfx();
  });

  it("is disabled by default and clamps volume to [0, 1]", () => {
    expect(isNervSfxEnabled()).toBe(false);
    expect(playNervSfx("click")).toBe(false);

    setNervSfxVolume(2.5);
    expect(getNervSfxVolume()).toBe(1);
    setNervSfxVolume(-1);
    expect(getNervSfxVolume()).toBe(0);
  });

  it("schedules Web Audio nodes for every cue when enabled", () => {
    const start = vi.fn();
    const stop = vi.fn();
    const connect = vi.fn();

    class FakeAudioContext {
      currentTime = 0;
      state = "running";
      destination = {};
      resume = vi.fn().mockResolvedValue(undefined);
      createOscillator() {
        return {
          type: "sine",
          frequency: {
            setValueAtTime: vi.fn(),
            exponentialRampToValueAtTime: vi.fn(),
          },
          connect,
          start,
          stop,
        };
      }
      createGain() {
        return {
          gain: {
            setValueAtTime: vi.fn(),
            linearRampToValueAtTime: vi.fn(),
            exponentialRampToValueAtTime: vi.fn(),
          },
          connect,
        };
      }
    }

    vi.stubGlobal("AudioContext", FakeAudioContext);
    setNervSfxEnabled(true);

    for (const cue of NERV_SFX_CUES) {
      expect(playNervSfx(cue)).toBe(true);
    }
    expect(start).toHaveBeenCalled();
    expect(stop).toHaveBeenCalled();

    vi.unstubAllGlobals();
  });
});

/**
 * Pure Web Audio API tactile sound synthesizer.
 * - Zero audio files or network fetches.
 * - Disabled by default (opt-in via setNervSfxEnabled(true) or <NervShell sfx />).
 * - Every cue is short (< 180 ms) and calibrated at subtle cockpit volume.
 */

export const NERV_SFX_CUES = [
  "click",
  "select",
  "confirm",
  "cut",
  "tick",
  "alert",
  "breach",
  "lockOn",
] as const;

export type NervSfxCue = (typeof NERV_SFX_CUES)[number];

type SfxStateListener = (enabled: boolean) => void;

let sfxEnabled = false;
let masterVolume = 0.22;
let sharedCtx: AudioContext | null = null;
const stateListeners = new Set<SfxStateListener>();

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  if (!sharedCtx) {
    sharedCtx = new Ctor();
  }
  if (sharedCtx.state === "suspended") {
    void sharedCtx.resume().catch(() => {
      // Browser autoplay gate will unlock on next user gesture.
    });
  }
  return sharedCtx;
}

export function isNervSfxEnabled(): boolean {
  return sfxEnabled;
}

export function setNervSfxEnabled(enabled: boolean): void {
  if (sfxEnabled === enabled) return;
  sfxEnabled = enabled;
  for (const listener of stateListeners) {
    listener(sfxEnabled);
  }
}

export function setNervSfxVolume(volume: number): void {
  if (!Number.isFinite(volume)) return;
  masterVolume = Math.max(0, Math.min(1, volume));
}

export function getNervSfxVolume(): number {
  return masterVolume;
}

export function subscribeNervSfx(listener: SfxStateListener): () => void {
  stateListeners.add(listener);
  return () => {
    stateListeners.delete(listener);
  };
}

function scheduleTone(
  ctx: AudioContext,
  opts: {
    type: OscillatorType;
    startHz: number;
    endHz: number;
    startOffset: number;
    duration: number;
    gain: number;
  }
): void {
  const now = ctx.currentTime + opts.startOffset;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = opts.type;
  osc.frequency.setValueAtTime(opts.startHz, now);
  if (opts.endHz !== opts.startHz) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, opts.endHz),
      now + opts.duration
    );
  }

  const peak = Math.max(0.0001, opts.gain * masterVolume);
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(peak, now + Math.min(0.006, opts.duration * 0.25));
  amp.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + opts.duration + 0.01);
}

/**
 * Play a short synthesized cockpit cue if SFX is enabled (or force=true for preview).
 * Returns true if the cue was scheduled.
 */
export function playNervSfx(cue: NervSfxCue, options?: { force?: boolean }): boolean {
  if (!sfxEnabled && !options?.force) return false;
  const ctx = getAudioContext();
  if (!ctx) return false;

  switch (cue) {
    case "click":
      scheduleTone(ctx, {
        type: "triangle",
        startHz: 1180,
        endHz: 460,
        startOffset: 0,
        duration: 0.038,
        gain: 0.55,
      });
      return true;

    case "select":
      scheduleTone(ctx, {
        type: "sine",
        startHz: 660,
        endHz: 780,
        startOffset: 0,
        duration: 0.042,
        gain: 0.45,
      });
      scheduleTone(ctx, {
        type: "sine",
        startHz: 940,
        endHz: 1040,
        startOffset: 0.044,
        duration: 0.05,
        gain: 0.42,
      });
      return true;

    case "confirm":
      scheduleTone(ctx, {
        type: "triangle",
        startHz: 587.33,
        endHz: 587.33,
        startOffset: 0,
        duration: 0.055,
        gain: 0.48,
      });
      scheduleTone(ctx, {
        type: "triangle",
        startHz: 880,
        endHz: 880,
        startOffset: 0.06,
        duration: 0.095,
        gain: 0.52,
      });
      return true;

    case "cut":
      scheduleTone(ctx, {
        type: "square",
        startHz: 1520,
        endHz: 320,
        startOffset: 0,
        duration: 0.026,
        gain: 0.34,
      });
      return true;

    case "tick":
      scheduleTone(ctx, {
        type: "sine",
        startHz: 1420,
        endHz: 1180,
        startOffset: 0,
        duration: 0.018,
        gain: 0.25,
      });
      return true;

    case "alert":
      scheduleTone(ctx, {
        type: "sawtooth",
        startHz: 520,
        endHz: 280,
        startOffset: 0,
        duration: 0.14,
        gain: 0.42,
      });
      return true;

    case "breach":
      scheduleTone(ctx, {
        type: "sawtooth",
        startHz: 760,
        endHz: 210,
        startOffset: 0,
        duration: 0.085,
        gain: 0.44,
      });
      scheduleTone(ctx, {
        type: "sawtooth",
        startHz: 420,
        endHz: 140,
        startOffset: 0.09,
        duration: 0.09,
        gain: 0.46,
      });
      return true;

    case "lockOn":
      scheduleTone(ctx, {
        type: "sine",
        startHz: 820,
        endHz: 1320,
        startOffset: 0,
        duration: 0.045,
        gain: 0.4,
      });
      scheduleTone(ctx, {
        type: "triangle",
        startHz: 1320,
        endHz: 1760,
        startOffset: 0.052,
        duration: 0.07,
        gain: 0.48,
      });
      return true;
  }
}

/** Reset internal SFX state (for unit tests). */
export function resetNervSfx(): void {
  sfxEnabled = false;
  masterVolume = 0.22;
  sharedCtx = null;
  stateListeners.clear();
}

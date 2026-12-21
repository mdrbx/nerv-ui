import { render, waitFor } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { NervShell } from "../shell";
import { NERV_THEMES } from "../theme";
import {
  GLSL_BLUR_FRAG,
  GLSL_COMBINE_FRAG,
  GLSL_FULLSCREEN_VERT,
  NervPostLayer,
  POST_THEME_PROFILES,
  WGSL_BLUR_FRAG,
  WGSL_COMBINE_FRAG,
  WGSL_FULLSCREEN_VERT,
  collectBloomEmitters,
  resolveEffectiveProfile,
} from "./index";

function createMock2dContext() {
  const canvas = document.createElement("canvas");
  const ctx = {
    canvas,
    globalAlpha: 1,
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    save: vi.fn(),
    restore: vi.fn(),
    scale: vi.fn(),
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    drawImage: vi.fn(),
  } as unknown as CanvasRenderingContext2D;
  return ctx;
}

function mockRect(el: HTMLElement, x: number, y: number, w: number, h: number) {
  vi.spyOn(el, "getBoundingClientRect").mockReturnValue({
    x,
    y,
    top: y,
    left: x,
    width: w,
    height: h,
    right: x + w,
    bottom: y + h,
    toJSON: () => ({}),
  } as DOMRect);
}

describe("Phase 5 — GPU Post-Processing (@mdrbx/nerv-ui/post)", () => {
  it("provides tuned optical profiles for all 5 themes and clamps overrides", () => {
    for (const theme of NERV_THEMES) {
      expect(POST_THEME_PROFILES[theme]).toBeDefined();
    }

    expect(POST_THEME_PROFILES.blueprint.lightMode).toBe(true);
    expect(POST_THEME_PROFILES.blueprint.bloomIntensity).toBe(0);
    expect(POST_THEME_PROFILES.blueprint.crtStrength).toBe(0);

    expect(POST_THEME_PROFILES.mono.bloomIntensity).toBe(0);
    expect(POST_THEME_PROFILES.mono.crtStrength).toBe(0);

    expect(POST_THEME_PROFILES.original.bloomIntensity).toBeGreaterThan(0.5);
    expect(POST_THEME_PROFILES.original.crtStrength).toBeGreaterThan(0.2);

    const clamped = resolveEffectiveProfile({
      theme: "modern",
      fallbackAccent: "#ffd230",
      bloomIntensity: 99,
      grainIntensity: -5,
      vignetteIntensity: 10,
      crtStrength: -1,
    });
    expect(clamped.bloomIntensity).toBe(2);
    expect(clamped.grainIntensity).toBe(0);
    expect(clamped.vignetteIntensity).toBe(1.2);
    expect(clamped.crtStrength).toBe(0);
  });

  it("embeds zero-plugin WGSL and GLSL ES 3.00 shader sources", () => {
    expect(WGSL_FULLSCREEN_VERT).toContain("@vertex");
    expect(WGSL_BLUR_FRAG).toContain("@fragment");
    expect(WGSL_COMBINE_FRAG).toContain("CombineUniforms");

    expect(GLSL_FULLSCREEN_VERT).toContain("#version 300 es");
    expect(GLSL_BLUR_FRAG).toContain("uTexelSize");
    expect(GLSL_COMBINE_FRAG).toContain("uBloomIntensity");
  });

  it("collects selective [data-bloom] emitters, punches out skips/occluders, and isolates [data-bloom-cover]", () => {
    const root = document.createElement("div");

    const emitter1 = document.createElement("div");
    emitter1.setAttribute("data-bloom", "box");
    emitter1.style.borderTopColor = "rgb(255, 145, 0)";
    mockRect(emitter1, 20, 40, 200, 80);

    const emitter2 = document.createElement("div");
    emitter2.setAttribute("data-bloom", "text");
    emitter2.style.color = "rgb(66, 255, 168)";
    mockRect(emitter2, 260, 40, 180, 40);

    const skip = document.createElement("div");
    skip.setAttribute("data-bloom-skip", "");
    mockRect(skip, 30, 50, 80, 20);

    const occluder = document.createElement("header");
    occluder.setAttribute("data-bloom-occlude", "");
    mockRect(occluder, 0, 0, 1280, 48);

    root.append(emitter1, emitter2, skip, occluder);

    const ctx = createMock2dContext();
    const stats = collectBloomEmitters(root, ctx, 1280, 720, 0.35, "#ff9100");
    expect(stats.emitterCount).toBe(2);
    expect(stats.occluderCount).toBe(1);
    expect(stats.hasCover).toBe(false);
    expect(ctx.strokeRect).toHaveBeenCalledTimes(1);
    expect(ctx.fillRect).toHaveBeenCalledTimes(1);
    // 1 initial canvas clear + 1 skip clear + 1 occluder clear
    expect(ctx.clearRect).toHaveBeenCalledTimes(3);

    // Mount a full-viewport [data-bloom-cover] and confirm isolation
    const cover = document.createElement("div");
    cover.setAttribute("data-bloom-cover", "");
    const coverEmitter = document.createElement("div");
    coverEmitter.setAttribute("data-bloom", "box");
    mockRect(coverEmitter, 100, 100, 300, 120);
    cover.appendChild(coverEmitter);
    root.appendChild(cover);

    const ctx2 = createMock2dContext();
    const coverStats = collectBloomEmitters(root, ctx2, 1280, 720, 0.35, "#ff3b1f");
    expect(coverStats.hasCover).toBe(true);
    expect(coverStats.emitterCount).toBe(1);
    expect(coverStats.occluderCount).toBe(0);
  });

  it("stays unmounted when fx is off/css and mounts cleanly with zero axe violations when fx is gpu", async () => {
    const onReadyOff = vi.fn();
    const { container: offContainer } = render(
      <NervShell defaultTheme="original" defaultFx="css">
        <NervPostLayer onBackendReady={onReadyOff} />
      </NervShell>
    );
    expect(offContainer.querySelector("[data-nerv-post]")).toBeNull();
    expect(onReadyOff).toHaveBeenCalledWith("disabled");

    const onReadyGpu = vi.fn();
    const { container: gpuContainer } = render(
      <NervShell defaultTheme="modern" defaultFx="gpu">
        <main>
          <div data-bloom="box">ACTIVE TELEMETRY</div>
        </main>
        <NervPostLayer onBackendReady={onReadyGpu} />
      </NervShell>
    );

    const canvas = gpuContainer.querySelector<HTMLCanvasElement>("[data-nerv-post]");
    expect(canvas).not.toBeNull();
    expect(canvas?.getAttribute("aria-hidden")).toBe("true");
    expect(canvas?.classList.contains("nerv-post-canvas")).toBe(true);

    // In jsdom without GPU/2D canvas support, engine degrades gracefully to "disabled"
    await waitFor(() => {
      expect(onReadyGpu).toHaveBeenCalledWith("disabled");
    });

    const results = await axe.run(gpuContainer);
    expect(results.violations).toEqual([]);
  });
});

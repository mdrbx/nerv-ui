import { subscribeNervClock, type NervClockFrame } from "../clock/core";
import type { NervTheme } from "../theme/types";
import { collectBloomEmitters, type BloomCollectStats } from "./bloom-collector";
import { GLSL_BLUR_FRAG, GLSL_COMBINE_FRAG, GLSL_FULLSCREEN_VERT } from "./shaders/glsl";
import { WGSL_BLUR_FRAG, WGSL_COMBINE_FRAG, WGSL_FULLSCREEN_VERT } from "./shaders/wgsl";

export type NervPostBackend = "webgpu" | "webgl2" | "canvas2d" | "disabled";

export interface NervPostProfile {
  bloomIntensity: number;
  grainIntensity: number;
  vignetteIntensity: number;
  crtStrength: number;
  lightMode: boolean;
}

/**
 * Curated per-theme optical post-processing defaults across all 5 NERV-UI worlds:
 * - Original:  1995 broadcast phosphor halation + warm CRT scanlines & micro-fringe
 * - Modern:    Clean photographic selective bloom + fine grain + optical vignette
 * - Mono:      Zero bloom (preserves archival zero-chroma contrast) + subtle film grain
 * - Wille:     Tactical navy/cyan bloom + gentle optical fringe
 * - Blueprint: Daylight archival drafting paper — zero glow, ultra-subtle paper grain
 */
export const POST_THEME_PROFILES: Record<NervTheme, NervPostProfile> = {
  original: {
    bloomIntensity: 0.72,
    grainIntensity: 0.055,
    vignetteIntensity: 0.34,
    crtStrength: 0.42,
    lightMode: false,
  },
  modern: {
    bloomIntensity: 0.56,
    grainIntensity: 0.045,
    vignetteIntensity: 0.28,
    crtStrength: 0.06,
    lightMode: false,
  },
  mono: {
    bloomIntensity: 0,
    grainIntensity: 0.05,
    vignetteIntensity: 0.22,
    crtStrength: 0,
    lightMode: false,
  },
  wille: {
    bloomIntensity: 0.64,
    grainIntensity: 0.04,
    vignetteIntensity: 0.3,
    crtStrength: 0.18,
    lightMode: false,
  },
  blueprint: {
    bloomIntensity: 0,
    grainIntensity: 0.035,
    vignetteIntensity: 0.14,
    crtStrength: 0,
    lightMode: true,
  },
};

export interface NervPostOptions {
  theme: NervTheme;
  fallbackAccent: string;
  bloomIntensity?: number;
  grainIntensity?: number;
  vignetteIntensity?: number;
  crtStrength?: number;
  /** Downscale factor for the offscreen DOM bloom buffer (default 0.35). */
  bloomScale?: number;
  /** Minimum ms between DOM emitter scans (default 66 ms ≈ 15 Hz). */
  collectIntervalMs?: number;
  /** Force a specific backend or let the engine cascade WebGPU -> WebGL2 -> Canvas2D. */
  preferBackend?: "auto" | "webgpu" | "webgl2" | "canvas2d";
  /** Freeze animated grain noise when prefers-reduced-motion is enabled. */
  reducedMotion?: boolean;
  /** DOM subtree to scan for [data-bloom] attributes (defaults to document). */
  root?: ParentNode;
  onBackendReady?: (backend: NervPostBackend) => void;
  onStats?: (stats: BloomCollectStats) => void;
}

/* ============================================================================
   Minimal structural WebGPU types (avoids requiring @webgpu/types for consumers)
   ============================================================================ */

const GPU_TEX_COPY_DST = 0x02;
const GPU_TEX_BINDING = 0x04;
const GPU_TEX_RENDER = 0x10;
const GPU_BUF_COPY_DST = 0x08;
const GPU_BUF_UNIFORM = 0x40;

interface GPUAdapterLike {
  requestDevice(): Promise<GPUDeviceLike>;
}

interface GPUNavigatorLike {
  requestAdapter(options?: { powerPreference?: string }): Promise<GPUAdapterLike | null>;
  getPreferredCanvasFormat(): string;
}

interface GPUTextureLike {
  createView(): unknown;
  destroy(): void;
}

interface GPUBufferLike {
  destroy(): void;
}

interface GPURenderPassLike {
  setPipeline(pipeline: unknown): void;
  setBindGroup(index: number, bindGroup: unknown): void;
  draw(vertexCount: number): void;
  end(): void;
}

interface GPUCommandEncoderLike {
  beginRenderPass(descriptor: unknown): GPURenderPassLike;
  finish(): unknown;
}

interface GPUQueueLike {
  writeBuffer(buffer: GPUBufferLike, offset: number, data: ArrayBufferView): void;
  copyExternalImageToTexture(
    source: { source: HTMLCanvasElement },
    destination: { texture: GPUTextureLike },
    copySize: [number, number]
  ): void;
  submit(commandBuffers: unknown[]): void;
}

interface GPUDeviceLike {
  queue: GPUQueueLike;
  lost: Promise<unknown>;
  createShaderModule(descriptor: { code: string }): unknown;
  createSampler(descriptor: unknown): unknown;
  createBuffer(descriptor: { size: number; usage: number }): GPUBufferLike;
  createTexture(descriptor: {
    size: [number, number];
    format: string;
    usage: number;
  }): GPUTextureLike;
  createRenderPipeline(descriptor: unknown): {
    getBindGroupLayout(index: number): unknown;
  };
  createBindGroup(descriptor: unknown): unknown;
  createCommandEncoder(): GPUCommandEncoderLike;
  destroy(): void;
}

interface GPUCanvasContextLike {
  configure(config: {
    device: GPUDeviceLike;
    format: string;
    alphaMode: "premultiplied" | "opaque";
  }): void;
  getCurrentTexture(): GPUTextureLike;
}

interface WebGPUState {
  device: GPUDeviceLike;
  ctx: GPUCanvasContextLike;
  sampler: unknown;
  blurPipeline: { getBindGroupLayout(index: number): unknown };
  combinePipeline: { getBindGroupLayout(index: number): unknown };
  blurUniformH: GPUBufferLike;
  blurUniformV: GPUBufferLike;
  combineUniform: GPUBufferLike;
  srcTex: GPUTextureLike | null;
  pingTex: GPUTextureLike | null;
  pongTex: GPUTextureLike | null;
  blurBindH: unknown;
  blurBindV: unknown;
  combineBind: unknown;
  texWidth: number;
  texHeight: number;
}

interface WebGL2State {
  gl: WebGL2RenderingContext;
  vao: WebGLVertexArrayObject | null;
  blurProgram: WebGLProgram;
  combineProgram: WebGLProgram;
  srcTex: WebGLTexture;
  pingTex: WebGLTexture;
  pongTex: WebGLTexture;
  pingFbo: WebGLFramebuffer;
  pongFbo: WebGLFramebuffer;
  texWidth: number;
  texHeight: number;
  locBlurTex: WebGLUniformLocation | null;
  locBlurDir: WebGLUniformLocation | null;
  locBlurTexel: WebGLUniformLocation | null;
  locCombTex: WebGLUniformLocation | null;
  locCombTime: WebGLUniformLocation | null;
  locCombBloom: WebGLUniformLocation | null;
  locCombGrain: WebGLUniformLocation | null;
  locCombVig: WebGLUniformLocation | null;
  locCombCrt: WebGLUniformLocation | null;
  locCombLight: WebGLUniformLocation | null;
  locCombRes: WebGLUniformLocation | null;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function linkProgram(
  gl: WebGL2RenderingContext,
  vertSrc: string,
  fragSrc: string
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const prog = gl.createProgram();
  if (!prog) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

function createGlTexture(gl: WebGL2RenderingContext): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

export function resolveEffectiveProfile(options: NervPostOptions): NervPostProfile {
  const base = POST_THEME_PROFILES[options.theme];
  return {
    bloomIntensity:
      options.bloomIntensity !== undefined ? clamp(options.bloomIntensity, 0, 2) : base.bloomIntensity,
    grainIntensity:
      options.grainIntensity !== undefined ? clamp(options.grainIntensity, 0, 0.4) : base.grainIntensity,
    vignetteIntensity:
      options.vignetteIntensity !== undefined
        ? clamp(options.vignetteIntensity, 0, 1.2)
        : base.vignetteIntensity,
    crtStrength:
      options.crtStrength !== undefined ? clamp(options.crtStrength, 0, 1.2) : base.crtStrength,
    lightMode: base.lightMode,
  };
}

/**
 * Automatic 3-tier GPU post-processing engine:
 *   1. WebGPU (WGSL separable Gaussian bloom + film grain + optical vignette + CRT fringe)
 *   2. WebGL2 (matching GLSL ES 3.00 pipeline for Firefox/Safari/older GPUs)
 *   3. Canvas 2D graceful fallback (CSS-free selective bloom + vignette)
 */
export class NervPostEngine {
  private canvas: HTMLCanvasElement;
  private options: NervPostOptions;
  private backend: NervPostBackend = "disabled";
  private disposed = false;

  private bloomCanvas: HTMLCanvasElement | null = null;
  private bloomCtx: CanvasRenderingContext2D | null = null;
  private overlay2dCtx: CanvasRenderingContext2D | null = null;
  private webgpu: WebGPUState | null = null;
  private webgl2: WebGL2State | null = null;

  private unsubClock: (() => void) | null = null;
  private lastCollectMs = -Infinity;
  private viewportW = 1;
  private viewportH = 1;
  private needsUpload = true;

  private readonly blurUniformBuf = new Float32Array(4);
  private readonly combineUniformBuf = new Float32Array(8);

  constructor(canvas: HTMLCanvasElement, options: NervPostOptions) {
    this.canvas = canvas;
    this.options = options;
  }

  getBackend(): NervPostBackend {
    return this.backend;
  }

  updateOptions(next: Partial<NervPostOptions>): void {
    this.options = { ...this.options, ...next };
    this.needsUpload = true;
  }

  async start(): Promise<NervPostBackend> {
    if (this.disposed || typeof window === "undefined") {
      return "disabled";
    }

    this.bloomCanvas = document.createElement("canvas");
    try {
      this.bloomCtx = this.bloomCanvas.getContext("2d", { willReadFrequently: false });
    } catch {
      this.bloomCtx = null;
    }

    if (!this.bloomCtx) {
      this.backend = "disabled";
      this.options.onBackendReady?.("disabled");
      return "disabled";
    }

    this.syncViewportSize();
    window.addEventListener("resize", this.handleResize, { passive: true });

    const pref = this.options.preferBackend ?? "auto";
    let initialized: NervPostBackend = "disabled";

    if (pref === "auto" || pref === "webgpu") {
      if (await this.initWebGPU()) {
        initialized = "webgpu";
      }
    }

    if (initialized === "disabled" && (pref === "auto" || pref === "webgl2")) {
      if (this.initWebGL2()) {
        initialized = "webgl2";
      }
    }

    if (initialized === "disabled" && (pref === "auto" || pref === "canvas2d")) {
      if (this.initCanvas2D()) {
        initialized = "canvas2d";
      }
    }

    if (this.disposed) {
      this.cleanupBackends();
      return "disabled";
    }

    this.backend = initialized;
    this.options.onBackendReady?.(initialized);

    if (initialized !== "disabled") {
      this.unsubClock = subscribeNervClock(this.onFrame);
    }

    return initialized;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    if (this.unsubClock) {
      this.unsubClock();
      this.unsubClock = null;
    }

    if (typeof window !== "undefined") {
      window.removeEventListener("resize", this.handleResize);
    }

    this.cleanupBackends();
    this.bloomCtx = null;
    this.bloomCanvas = null;
    this.backend = "disabled";
  }

  private handleResize = (): void => {
    this.syncViewportSize();
    this.needsUpload = true;
  };

  private syncViewportSize(): void {
    if (typeof window === "undefined") return;
    const vw = Math.max(1, window.innerWidth || this.canvas.clientWidth || 1);
    const vh = Math.max(1, window.innerHeight || this.canvas.clientHeight || 1);
    this.viewportW = vw;
    this.viewportH = vh;

    const maxDpr = this.backend === "canvas2d" ? 1 : 1.5;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const cw = Math.max(1, Math.round(vw * dpr));
    const ch = Math.max(1, Math.round(vh * dpr));

    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }
  }

  /* --------------------------------------------------------------------------
     Tier 1: WebGPU Initialization & Render
     -------------------------------------------------------------------------- */

  private async initWebGPU(): Promise<boolean> {
    if (typeof navigator === "undefined") return false;
    const gpu = (navigator as unknown as { gpu?: GPUNavigatorLike }).gpu;
    if (!gpu) return false;

    try {
      const adapter = await gpu.requestAdapter({ powerPreference: "low-power" });
      if (!adapter || this.disposed) return false;
      const device = await adapter.requestDevice();
      if (this.disposed) {
        device.destroy();
        return false;
      }

      const ctx = this.canvas.getContext("webgpu") as unknown as GPUCanvasContextLike | null;
      if (!ctx) {
        device.destroy();
        return false;
      }

      const format = gpu.getPreferredCanvasFormat();
      ctx.configure({
        device,
        format,
        alphaMode: "premultiplied",
      });

      const vertMod = device.createShaderModule({ code: WGSL_FULLSCREEN_VERT });
      const blurFragMod = device.createShaderModule({ code: WGSL_BLUR_FRAG });
      const combineFragMod = device.createShaderModule({ code: WGSL_COMBINE_FRAG });

      const blurPipeline = device.createRenderPipeline({
        layout: "auto",
        vertex: { module: vertMod, entryPoint: "main" },
        fragment: {
          module: blurFragMod,
          entryPoint: "main",
          targets: [{ format: "rgba8unorm" }],
        },
        primitive: { topology: "triangle-list" },
      });

      const combinePipeline = device.createRenderPipeline({
        layout: "auto",
        vertex: { module: vertMod, entryPoint: "main" },
        fragment: {
          module: combineFragMod,
          entryPoint: "main",
          targets: [{ format }],
        },
        primitive: { topology: "triangle-list" },
      });

      const sampler = device.createSampler({
        magFilter: "linear",
        minFilter: "linear",
        addressModeU: "clamp-to-edge",
        addressModeV: "clamp-to-edge",
      });

      const blurUniformH = device.createBuffer({
        size: 16,
        usage: GPU_BUF_UNIFORM | GPU_BUF_COPY_DST,
      });
      const blurUniformV = device.createBuffer({
        size: 16,
        usage: GPU_BUF_UNIFORM | GPU_BUF_COPY_DST,
      });
      const combineUniform = device.createBuffer({
        size: 32,
        usage: GPU_BUF_UNIFORM | GPU_BUF_COPY_DST,
      });

      this.webgpu = {
        device,
        ctx,
        sampler,
        blurPipeline,
        combinePipeline,
        blurUniformH,
        blurUniformV,
        combineUniform,
        srcTex: null,
        pingTex: null,
        pongTex: null,
        blurBindH: null,
        blurBindV: null,
        combineBind: null,
        texWidth: 0,
        texHeight: 0,
      };

      // Gracefully fall back if the GPU device is lost while mounted
      device.lost.then(() => {
        if (!this.disposed && this.backend === "webgpu") {
          this.cleanupWebGPU();
          if (this.initCanvas2D()) {
            this.backend = "canvas2d";
            this.options.onBackendReady?.("canvas2d");
          } else {
            this.backend = "disabled";
            this.options.onBackendReady?.("disabled");
          }
        }
      });

      return true;
    } catch {
      this.cleanupWebGPU();
      return false;
    }
  }

  private ensureWebGPUTextures(state: WebGPUState, w: number, h: number): void {
    if (state.texWidth === w && state.texHeight === h && state.srcTex) return;

    state.srcTex?.destroy();
    state.pingTex?.destroy();
    state.pongTex?.destroy();

    const usage = GPU_TEX_BINDING | GPU_TEX_COPY_DST | GPU_TEX_RENDER;
    const srcTex = state.device.createTexture({ size: [w, h], format: "rgba8unorm", usage });
    const pingTex = state.device.createTexture({ size: [w, h], format: "rgba8unorm", usage });
    const pongTex = state.device.createTexture({ size: [w, h], format: "rgba8unorm", usage });

    const blurLayout = state.blurPipeline.getBindGroupLayout(0);
    const combineLayout = state.combinePipeline.getBindGroupLayout(0);

    state.srcTex = srcTex;
    state.pingTex = pingTex;
    state.pongTex = pongTex;
    state.texWidth = w;
    state.texHeight = h;

    state.blurBindH = state.device.createBindGroup({
      layout: blurLayout,
      entries: [
        { binding: 0, resource: state.sampler },
        { binding: 1, resource: srcTex.createView() },
        { binding: 2, resource: { buffer: state.blurUniformH } },
      ],
    });
    state.blurBindV = state.device.createBindGroup({
      layout: blurLayout,
      entries: [
        { binding: 0, resource: state.sampler },
        { binding: 1, resource: pingTex.createView() },
        { binding: 2, resource: { buffer: state.blurUniformV } },
      ],
    });
    state.combineBind = state.device.createBindGroup({
      layout: combineLayout,
      entries: [
        { binding: 0, resource: state.sampler },
        { binding: 1, resource: pongTex.createView() },
        { binding: 2, resource: { buffer: state.combineUniform } },
      ],
    });
  }

  private renderWebGPU(timeSec: number, profile: NervPostProfile): void {
    const state = this.webgpu;
    const bloomCanvas = this.bloomCanvas;
    if (!state || !bloomCanvas || bloomCanvas.width < 1 || bloomCanvas.height < 1) return;

    const bw = bloomCanvas.width;
    const bh = bloomCanvas.height;
    this.ensureWebGPUTextures(state, bw, bh);
    if (!state.srcTex || !state.pingTex || !state.pongTex) return;

    const q = state.device.queue;
    if (this.needsUpload) {
      try {
        q.copyExternalImageToTexture(
          { source: bloomCanvas },
          { texture: state.srcTex },
          [bw, bh]
        );
      } catch {
        return;
      }
      this.needsUpload = false;
    }

    // Horizontal & vertical separable blur step uniforms (16 bytes each)
    this.blurUniformBuf[0] = 1.65;
    this.blurUniformBuf[1] = 0;
    this.blurUniformBuf[2] = 1 / bw;
    this.blurUniformBuf[3] = 1 / bh;
    q.writeBuffer(state.blurUniformH, 0, this.blurUniformBuf);

    this.blurUniformBuf[0] = 0;
    this.blurUniformBuf[1] = 1.65;
    q.writeBuffer(state.blurUniformV, 0, this.blurUniformBuf);

    // Combine pass uniforms (32 bytes)
    this.combineUniformBuf[0] = timeSec;
    this.combineUniformBuf[1] = profile.bloomIntensity;
    this.combineUniformBuf[2] = profile.grainIntensity;
    this.combineUniformBuf[3] = profile.vignetteIntensity;
    this.combineUniformBuf[4] = profile.crtStrength;
    this.combineUniformBuf[5] = profile.lightMode ? 1 : 0;
    this.combineUniformBuf[6] = this.canvas.width;
    this.combineUniformBuf[7] = this.canvas.height;
    q.writeBuffer(state.combineUniform, 0, this.combineUniformBuf);

    const encoder = state.device.createCommandEncoder();

    // Pass 1: Horizontal Gaussian blur -> pingTex
    const passH = encoder.beginRenderPass({
      colorAttachments: [
        {
          view: state.pingTex.createView(),
          loadOp: "clear",
          storeOp: "store",
          clearValue: { r: 0, g: 0, b: 0, a: 0 },
        },
      ],
    });
    passH.setPipeline(state.blurPipeline);
    passH.setBindGroup(0, state.blurBindH);
    passH.draw(3);
    passH.end();

    // Pass 2: Vertical Gaussian blur -> pongTex
    const passV = encoder.beginRenderPass({
      colorAttachments: [
        {
          view: state.pongTex.createView(),
          loadOp: "clear",
          storeOp: "store",
          clearValue: { r: 0, g: 0, b: 0, a: 0 },
        },
      ],
    });
    passV.setPipeline(state.blurPipeline);
    passV.setBindGroup(0, state.blurBindV);
    passV.draw(3);
    passV.end();

    // Pass 3: Combine bloom + film grain + optical vignette + CRT scanlines -> canvas
    const swapView = state.ctx.getCurrentTexture().createView();
    const passC = encoder.beginRenderPass({
      colorAttachments: [
        {
          view: swapView,
          loadOp: "clear",
          storeOp: "store",
          clearValue: { r: 0, g: 0, b: 0, a: 0 },
        },
      ],
    });
    passC.setPipeline(state.combinePipeline);
    passC.setBindGroup(0, state.combineBind);
    passC.draw(3);
    passC.end();

    q.submit([encoder.finish()]);
  }

  /* --------------------------------------------------------------------------
     Tier 2: WebGL2 Initialization & Render
     -------------------------------------------------------------------------- */

  private initWebGL2(): boolean {
    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = this.canvas.getContext("webgl2", {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false,
      });
    } catch {
      return false;
    }
    if (!gl) return false;

    const blurProgram = linkProgram(gl, GLSL_FULLSCREEN_VERT, GLSL_BLUR_FRAG);
    const combineProgram = linkProgram(gl, GLSL_FULLSCREEN_VERT, GLSL_COMBINE_FRAG);
    const srcTex = createGlTexture(gl);
    const pingTex = createGlTexture(gl);
    const pongTex = createGlTexture(gl);
    const pingFbo = gl.createFramebuffer();
    const pongFbo = gl.createFramebuffer();
    const vao = gl.createVertexArray();

    if (!blurProgram || !combineProgram || !srcTex || !pingTex || !pongTex || !pingFbo || !pongFbo) {
      if (blurProgram) gl.deleteProgram(blurProgram);
      if (combineProgram) gl.deleteProgram(combineProgram);
      if (srcTex) gl.deleteTexture(srcTex);
      if (pingTex) gl.deleteTexture(pingTex);
      if (pongTex) gl.deleteTexture(pongTex);
      if (pingFbo) gl.deleteFramebuffer(pingFbo);
      if (pongFbo) gl.deleteFramebuffer(pongFbo);
      if (vao) gl.deleteVertexArray(vao);
      return false;
    }

    this.webgl2 = {
      gl,
      vao,
      blurProgram,
      combineProgram,
      srcTex,
      pingTex,
      pongTex,
      pingFbo,
      pongFbo,
      texWidth: 0,
      texHeight: 0,
      locBlurTex: gl.getUniformLocation(blurProgram, "uTex"),
      locBlurDir: gl.getUniformLocation(blurProgram, "uDirection"),
      locBlurTexel: gl.getUniformLocation(blurProgram, "uTexelSize"),
      locCombTex: gl.getUniformLocation(combineProgram, "uBloomTex"),
      locCombTime: gl.getUniformLocation(combineProgram, "uTimeSec"),
      locCombBloom: gl.getUniformLocation(combineProgram, "uBloomIntensity"),
      locCombGrain: gl.getUniformLocation(combineProgram, "uGrainIntensity"),
      locCombVig: gl.getUniformLocation(combineProgram, "uVignetteIntensity"),
      locCombCrt: gl.getUniformLocation(combineProgram, "uCrtStrength"),
      locCombLight: gl.getUniformLocation(combineProgram, "uLightMode"),
      locCombRes: gl.getUniformLocation(combineProgram, "uResolution"),
    };

    return true;
  }

  private ensureWebGL2Textures(state: WebGL2State, w: number, h: number): void {
    if (state.texWidth === w && state.texHeight === h) return;
    const { gl } = state;

    const alloc = (tex: WebGLTexture, fbo?: WebGLFramebuffer) => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      if (fbo) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      }
    };

    alloc(state.srcTex);
    alloc(state.pingTex, state.pingFbo);
    alloc(state.pongTex, state.pongFbo);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    state.texWidth = w;
    state.texHeight = h;
  }

  private renderWebGL2(timeSec: number, profile: NervPostProfile): void {
    const state = this.webgl2;
    const bloomCanvas = this.bloomCanvas;
    if (!state || !bloomCanvas || bloomCanvas.width < 1 || bloomCanvas.height < 1) return;

    const { gl } = state;
    const bw = bloomCanvas.width;
    const bh = bloomCanvas.height;
    this.ensureWebGL2Textures(state, bw, bh);

    if (this.needsUpload) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, state.srcTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bloomCanvas);
      this.needsUpload = false;
    }

    gl.bindVertexArray(state.vao);
    gl.disable(gl.BLEND);

    // Pass 1: Horizontal blur srcTex -> pingFbo
    gl.bindFramebuffer(gl.FRAMEBUFFER, state.pingFbo);
    gl.viewport(0, 0, bw, bh);
    gl.useProgram(state.blurProgram);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, state.srcTex);
    gl.uniform1i(state.locBlurTex, 0);
    gl.uniform2f(state.locBlurDir, 1.65, 0);
    gl.uniform2f(state.locBlurTexel, 1 / bw, 1 / bh);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Pass 2: Vertical blur pingTex -> pongFbo
    gl.bindFramebuffer(gl.FRAMEBUFFER, state.pongFbo);
    gl.bindTexture(gl.TEXTURE_2D, state.pingTex);
    gl.uniform2f(state.locBlurDir, 0, 1.65);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Pass 3: Combine pongTex -> default framebuffer
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(state.combineProgram);
    gl.bindTexture(gl.TEXTURE_2D, state.pongTex);
    gl.uniform1i(state.locCombTex, 0);
    gl.uniform1f(state.locCombTime, timeSec);
    gl.uniform1f(state.locCombBloom, profile.bloomIntensity);
    gl.uniform1f(state.locCombGrain, profile.grainIntensity);
    gl.uniform1f(state.locCombVig, profile.vignetteIntensity);
    gl.uniform1f(state.locCombCrt, profile.crtStrength);
    gl.uniform1f(state.locCombLight, profile.lightMode ? 1 : 0);
    gl.uniform2f(state.locCombRes, this.canvas.width, this.canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* --------------------------------------------------------------------------
     Tier 3: Canvas 2D Graceful Fallback
     -------------------------------------------------------------------------- */

  private initCanvas2D(): boolean {
    try {
      const ctx = this.canvas.getContext("2d");
      if (!ctx) return false;
      this.overlay2dCtx = ctx;
      this.syncViewportSize();
      return true;
    } catch {
      return false;
    }
  }

  private renderCanvas2D(profile: NervPostProfile): void {
    const ctx = this.overlay2dCtx;
    const bloomCanvas = this.bloomCanvas;
    if (!ctx || !bloomCanvas) return;

    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    // 1. Selective optical bloom
    if (!profile.lightMode && profile.bloomIntensity > 0.01 && bloomCanvas.width > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = clamp(profile.bloomIntensity * 0.85, 0, 0.9);
      if ("filter" in ctx) {
        ctx.filter = "blur(10px)";
      }
      ctx.drawImage(bloomCanvas, 0, 0, w, h);
      ctx.restore();
    }

    // 2. Optical radial vignette
    if (profile.vignetteIntensity > 0.01) {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const outer = Math.hypot(cx, cy);
      const grad = ctx.createRadialGradient(cx, cy, outer * 0.38, cx, cy, outer);
      const edgeAlpha = profile.lightMode
        ? clamp(profile.vignetteIntensity * 0.12, 0, 0.16)
        : clamp(profile.vignetteIntensity * 0.48, 0, 0.48);
      grad.addColorStop(0, "rgba(0, 0, 0, 0)");
      grad.addColorStop(1, `rgba(0, 0, 0, ${edgeAlpha.toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }
  }

  /* --------------------------------------------------------------------------
     Frame Loop & Resource Disposal
     -------------------------------------------------------------------------- */

  private onFrame = (frame: NervClockFrame): void => {
    if (this.disposed) return;
    if (typeof document !== "undefined" && document.hidden) return;

    const profile = resolveEffectiveProfile(this.options);
    const interval = this.options.collectIntervalMs ?? 66;

    if (
      this.bloomCtx &&
      !profile.lightMode &&
      profile.bloomIntensity > 0.005 &&
      (this.needsUpload || frame.nowMs - this.lastCollectMs >= interval)
    ) {
      const scale = clamp(this.options.bloomScale ?? 0.35, 0.15, 0.75);
      const root = this.options.root ?? document;
      const stats = collectBloomEmitters(
        root,
        this.bloomCtx,
        this.viewportW,
        this.viewportH,
        scale,
        this.options.fallbackAccent
      );
      this.options.onStats?.(stats);
      this.lastCollectMs = frame.nowMs;
      this.needsUpload = true;
    } else if (this.bloomCtx && (profile.lightMode || profile.bloomIntensity <= 0.005) && this.needsUpload) {
      this.bloomCtx.clearRect(0, 0, this.bloomCtx.canvas.width, this.bloomCtx.canvas.height);
      this.needsUpload = true;
    }

    const timeSec = this.options.reducedMotion ? 0 : frame.nowMs * 0.001;

    if (this.backend === "webgpu") {
      this.renderWebGPU(timeSec, profile);
    } else if (this.backend === "webgl2") {
      this.renderWebGL2(timeSec, profile);
    } else if (this.backend === "canvas2d") {
      this.renderCanvas2D(profile);
    }
  };

  private cleanupWebGPU(): void {
    const s = this.webgpu;
    if (!s) return;
    try {
      s.srcTex?.destroy();
      s.pingTex?.destroy();
      s.pongTex?.destroy();
      s.blurUniformH.destroy();
      s.blurUniformV.destroy();
      s.combineUniform.destroy();
      s.device.destroy();
    } catch {
      // ignore teardown errors
    }
    this.webgpu = null;
  }

  private cleanupWebGL2(): void {
    const s = this.webgl2;
    if (!s) return;
    const { gl } = s;
    try {
      gl.deleteProgram(s.blurProgram);
      gl.deleteProgram(s.combineProgram);
      gl.deleteTexture(s.srcTex);
      gl.deleteTexture(s.pingTex);
      gl.deleteTexture(s.pongTex);
      gl.deleteFramebuffer(s.pingFbo);
      gl.deleteFramebuffer(s.pongFbo);
      if (s.vao) gl.deleteVertexArray(s.vao);
    } catch {
      // ignore teardown errors
    }
    this.webgl2 = null;
  }

  private cleanupBackends(): void {
    this.cleanupWebGPU();
    this.cleanupWebGL2();
    if (this.overlay2dCtx) {
      this.overlay2dCtx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.overlay2dCtx = null;
    }
  }
}

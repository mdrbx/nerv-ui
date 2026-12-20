/**
 * WGSL Shaders for NERV-UI v2 WebGPU Post-Processing Pipeline.
 * Embedded as typed strings so consumers require ZERO custom bundler/Turbopack loaders.
 */

export const WGSL_FULLSCREEN_VERT = /* wgsl */ `
struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
};

@vertex
fn main(@builtin(vertex_index) vid: u32) -> VSOut {
  var positions = array<vec2f, 3>(
    vec2f(-1.0, -1.0),
    vec2f( 3.0, -1.0),
    vec2f(-1.0,  3.0)
  );
  var out: VSOut;
  let p = positions[vid];
  out.pos = vec4f(p, 0.0, 1.0);
  out.uv = vec2f((p.x + 1.0) * 0.5, 1.0 - (p.y + 1.0) * 0.5);
  return out;
}
`;

export const WGSL_BLUR_FRAG = /* wgsl */ `
struct BlurUniforms {
  direction: vec2f,
  texelSize: vec2f,
};

@group(0) @binding(0) var uSampler: sampler;
@group(0) @binding(1) var uTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> uBlur: BlurUniforms;

@fragment
fn main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let stepUv = uBlur.direction * uBlur.texelSize;
  var acc = textureSample(uTex, uSampler, uv) * 0.2270270270;
  acc += textureSample(uTex, uSampler, uv + stepUv * 1.3846153846) * 0.3162162162;
  acc += textureSample(uTex, uSampler, uv - stepUv * 1.3846153846) * 0.3162162162;
  acc += textureSample(uTex, uSampler, uv + stepUv * 3.2307692308) * 0.0702702703;
  acc += textureSample(uTex, uSampler, uv - stepUv * 3.2307692308) * 0.0702702703;
  return acc;
}
`;

export const WGSL_COMBINE_FRAG = /* wgsl */ `
struct CombineUniforms {
  timeSec: f32,
  bloomIntensity: f32,
  grainIntensity: f32,
  vignetteIntensity: f32,
  crtStrength: f32,
  lightMode: f32,
  resolutionX: f32,
  resolutionY: f32,
};

@group(0) @binding(0) var uSampler: sampler;
@group(0) @binding(1) var uBloomTex: texture_2d<f32>;
@group(0) @binding(2) var<uniform> uParams: CombineUniforms;

fn hash12(p: vec2f) -> f32 {
  var p3 = fract(vec3f(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

@fragment
fn main(@location(0) uv: vec2f) -> @location(0) vec4f {
  // Subtle chromatic micro-fringe on bloom channel when CRT mode is active
  let fringe = uParams.crtStrength * 0.0022;
  let r = textureSample(uBloomTex, uSampler, uv + vec2f(fringe, 0.0)).r;
  let g = textureSample(uBloomTex, uSampler, uv).g;
  let b = textureSample(uBloomTex, uSampler, uv - vec2f(fringe, 0.0)).b;
  let bloom = vec3f(r, g, b) * uParams.bloomIntensity;

  // Fine organic film grain
  let pixelCoord = uv * vec2f(uParams.resolutionX, uParams.resolutionY);
  let noise = (hash12(floor(pixelCoord) + fract(uParams.timeSec * 24.0) * 127.1) - 0.5) * uParams.grainIntensity;

  // Optical vignette darkening toward screen edges
  let centered = uv - vec2f(0.5, 0.5);
  let dist = dot(centered, centered);
  let vig = clamp(dist * 2.15 * uParams.vignetteIntensity, 0.0, 0.52);

  // Subtle horizontal CRT phosphor scanline modulation
  let scan = sin(pixelCoord.y * 3.14159265) * 0.5 + 0.5;
  let scanDark = (1.0 - scan) * 0.11 * uParams.crtStrength;

  // In light themes (Blueprint), suppress additive glow and keep only ultra-subtle paper grain + vignette
  if (uParams.lightMode > 0.5) {
    let alpha = clamp(vig * 0.35 + abs(noise) * 0.65, 0.0, 0.25);
    return vec4f(vec3f(0.12, 0.11, 0.09) * alpha, alpha);
  }

  let lum = max(bloom.r, max(bloom.g, bloom.b));
  let grainRgb = max(vec3f(0.0), vec3f(noise * 0.55));
  let color = bloom + grainRgb;
  let alpha = clamp(lum * 0.92 + vig + scanDark + abs(noise) * 0.35, 0.0, 0.94);

  return vec4f(color, alpha);
}
`;

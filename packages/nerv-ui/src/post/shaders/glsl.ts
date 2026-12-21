/**
 * GLSL ES 3.00 Shaders for NERV-UI v2 WebGL2 Fallback Pipeline.
 * Matches the WebGPU WGSL pipeline pass-for-pass so Firefox/Safari/older GPUs
 * receive the same selective bloom, organic film grain, vignette, and CRT polish.
 */

export const GLSL_FULLSCREEN_VERT = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 pos[3] = vec2[3](
    vec2(-1.0, -1.0),
    vec2( 3.0, -1.0),
    vec2(-1.0,  3.0)
  );
  vec2 p = pos[gl_VertexID];
  gl_Position = vec4(p, 0.0, 1.0);
  vUv = vec2((p.x + 1.0) * 0.5, (p.y + 1.0) * 0.5);
}
`;

export const GLSL_BLUR_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uDirection;
uniform vec2 uTexelSize;
out vec4 fragColor;

void main() {
  vec2 stepUv = uDirection * uTexelSize;
  vec4 acc = texture(uTex, vUv) * 0.2270270270;
  acc += texture(uTex, vUv + stepUv * 1.3846153846) * 0.3162162162;
  acc += texture(uTex, vUv - stepUv * 1.3846153846) * 0.3162162162;
  acc += texture(uTex, vUv + stepUv * 3.2307692308) * 0.0702702703;
  acc += texture(uTex, vUv - stepUv * 3.2307692308) * 0.0702702703;
  fragColor = acc;
}
`;

export const GLSL_COMBINE_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uBloomTex;
uniform float uTimeSec;
uniform float uBloomIntensity;
uniform float uGrainIntensity;
uniform float uVignetteIntensity;
uniform float uCrtStrength;
uniform float uLightMode;
uniform vec2 uResolution;
out vec4 fragColor;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  float fringe = uCrtStrength * 0.0022;
  float r = texture(uBloomTex, uv + vec2(fringe, 0.0)).r;
  float g = texture(uBloomTex, uv).g;
  float b = texture(uBloomTex, uv - vec2(fringe, 0.0)).b;
  vec3 bloom = vec3(r, g, b) * uBloomIntensity;

  vec2 pixelCoord = uv * uResolution;
  float noise = (hash12(floor(pixelCoord) + fract(uTimeSec * 24.0) * 127.1) - 0.5) * uGrainIntensity;

  vec2 centered = uv - vec2(0.5);
  float vig = clamp(dot(centered, centered) * 2.15 * uVignetteIntensity, 0.0, 0.52);

  float scan = sin(pixelCoord.y * 3.14159265) * 0.5 + 0.5;
  float scanDark = (1.0 - scan) * 0.11 * uCrtStrength;

  if (uLightMode > 0.5) {
    float alpha = clamp(vig * 0.35 + abs(noise) * 0.65, 0.0, 0.25);
    fragColor = vec4(vec3(0.12, 0.11, 0.09) * alpha, alpha);
    return;
  }

  float lum = max(bloom.r, max(bloom.g, bloom.b));
  vec3 grainRgb = max(vec3(0.0), vec3(noise * 0.55));
  vec3 color = bloom + grainRgb;
  float alpha = clamp(lum * 0.92 + vig + scanDark + abs(noise) * 0.35, 0.0, 0.94);

  fragColor = vec4(color, alpha);
}
`;

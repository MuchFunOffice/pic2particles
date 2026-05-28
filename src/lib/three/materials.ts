import * as THREE from "three";
import type { AnimationPreset, ParticleShape } from "@/types/particle";

export type Uniforms = Record<string, THREE.IUniform<number | THREE.Vector2>>;

const PRESET_MAP: Record<AnimationPreset, number> = {
  static: 0, wave: 1, explode: 2, rotate: 3, breathe: 4, morph: 5,
};
const SHAPE_MAP: Record<ParticleShape, number> = {
  circle: 0, square: 1, diamond: 2,
};

export function createGlowMaterial(): { material: THREE.ShaderMaterial; uniforms: Uniforms } {
  const uniforms: Uniforms = {
    uTime: { value: 0 },
    uSize: { value: 0.08 },
    uDepthScale: { value: 1.0 },
    uAnimIntensity: { value: 0.5 },
    uAnimSpeed: { value: 1.0 },
    uPreset: { value: 0 },
    uParticleShape: { value: 0 },
    uFormProgress: { value: 0 },
    uLightDir: { value: new THREE.Vector2(0, 0.5) },
    uLightIntensity: { value: 0.6 },
    uAmbientLight: { value: 0.4 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERT_GLOW,
    fragmentShader: FRAG_GLOW,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  return { material, uniforms };
}

export function updateGlowUniforms(
  uniforms: Uniforms,
  time: number,
  size: number,
  depthScale: number,
  intensity: number,
  speed: number,
  preset: AnimationPreset,
  shape: ParticleShape,
  formProgress: number,
  lightX: number,
  lightY: number,
  lightIntensity: number,
  ambientLight: number,
) {
  uniforms.uTime.value = time;
  uniforms.uSize.value = size;
  uniforms.uDepthScale.value = depthScale;
  uniforms.uAnimIntensity.value = intensity;
  uniforms.uAnimSpeed.value = speed;
  uniforms.uPreset.value = PRESET_MAP[preset] ?? 0;
  uniforms.uParticleShape.value = SHAPE_MAP[shape] ?? 0;
  uniforms.uFormProgress.value = formProgress;
  (uniforms.uLightDir.value as THREE.Vector2).set(lightX, lightY);
  uniforms.uLightIntensity.value = lightIntensity;
  uniforms.uAmbientLight.value = ambientLight;
}

const VERT_GLOW = /* glsl */ `
attribute float size;
attribute vec3 color;
attribute vec3 startPosition;

varying vec3 vColor;
varying float vGlow;

uniform float uTime;
uniform float uSize;
uniform float uDepthScale;
uniform float uAnimIntensity;
uniform float uAnimSpeed;
uniform int uPreset;
uniform float uFormProgress;

float easeOutCubic(float t) {
  return 1.0 - pow(1.0 - t, 3.0);
}

void main() {
  // Coalesce: lerp from scattered startPosition to target position
  float t = clamp(uFormProgress, 0.0, 1.0);
  float eased = easeOutCubic(t);
  vec3 pos = mix(startPosition, position, eased);

  // Animation presets (applied on top of formed positions)
  if (uPreset == 1 && t >= 0.99) {
    float wave = sin(pos.x * 10.0 + uTime * uAnimSpeed) * cos(pos.y * 8.0 + uTime * uAnimSpeed * 0.7);
    pos.z += wave * 0.15 * uAnimIntensity;
  } else if (uPreset == 2 && t >= 0.99) {
    vec3 center = vec3(0.5, 0.5, 0.0);
    float dist = distance(pos.xy, center.xy);
    float cycle = sin(uTime * uAnimSpeed) * 0.5 + 0.5;
    pos.xy += normalize(pos.xy - center.xy) * cycle * dist * 2.0 * uAnimIntensity;
  } else if (uPreset == 3 && t >= 0.99) {
    float angle = uTime * uAnimSpeed * uAnimIntensity;
    float cx = pos.x - 0.5;
    float cy = pos.y - 0.5;
    pos.x = cx * cos(angle) - cy * sin(angle) + 0.5;
    pos.y = cx * sin(angle) + cy * cos(angle) + 0.5;
  } else if (uPreset == 4 && t >= 0.99) {
    float breathe = sin(uTime * uAnimSpeed) * 0.15 * uAnimIntensity;
    pos.xy += (pos.xy - vec2(0.5)) * breathe;
  }

  // During formation, add subtle floating motion
  if (t < 0.99) {
    float drift = sin(pos.x * 20.0 + uTime * 2.0 + pos.y * 15.0) * 0.02;
    pos.x += drift;
    pos.y += cos(pos.y * 20.0 + uTime * 1.5 + pos.x * 15.0) * 0.02;
  }

  vec3 viewPos = vec3(
    (pos.x - 0.5) * 2.0,
    (0.5 - pos.y) * 2.0,
    (pos.z - 0.5) * 2.0 * uDepthScale
  );

  vec4 mvPosition = modelViewMatrix * vec4(viewPos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  // Glow: particles are larger + perspective scaling
  float glowBoost = 1.0 + (1.0 - t) * 2.0; // bigger during formation
  gl_PointSize = uSize * size * glowBoost * (400.0 / -mvPosition.z);
  gl_PointSize = clamp(gl_PointSize, 0.5, 30.0);

  vColor = color;
  vGlow = 1.0 - t * 0.3; // extra glow during formation
}
`;

const FRAG_GLOW = /* glsl */ `
varying vec3 vColor;
varying float vGlow;

uniform float uParticleShape;
uniform vec2 uLightDir;
uniform float uLightIntensity;
uniform float uAmbientLight;

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float d = length(uv);

  // Gaussian-like glow: bright core + soft falloff
  float core = exp(-d * d * 8.0);         // bright center
  float glow = exp(-d * d * 2.5) * 0.6;   // soft outer glow
  float outer = exp(-d * d * 1.0) * 0.15; // faint halo

  float alpha = core + glow + outer;

  if (alpha < 0.02) discard;

  // Fake normal from point coordinate
  vec3 normal = vec3(uv * 2.0, sqrt(max(0.0, 1.0 - dot(uv * 2.0, uv * 2.0))));

  // Lighting
  vec3 lightDir3 = normalize(vec3(uLightDir, 1.0));
  float diffuse = max(dot(normal, lightDir3), 0.0) * uLightIntensity + uAmbientLight;

  // Apply lighting to color
  vec3 col = vColor * diffuse * (1.0 + core * 0.5);
  col = clamp(col, 0.0, 1.0);

  gl_FragColor = vec4(col, alpha * vGlow);
}
`;

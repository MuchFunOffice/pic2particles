"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useImageStore } from "@/stores/image-store";
import { mousePos } from "./interaction-controller";

const IDLE_COUNT = 800;
const ACTIVE_COUNT = 200;

const VERT_AMBIENT = /* glsl */ `
attribute float size;
attribute vec3 color;
attribute float aBaseAlpha;
attribute float aSpeed;
varying vec3 vColor;
varying float vAlpha;
uniform float uTime;
uniform float uOpacity;
uniform vec2 uMouse;
uniform float uMouseInfluence;
void main() {
  vec3 pos = position;
  float t = uTime * aSpeed;
  pos.x += sin(t * 0.6 + position.y * 1.2) * 0.25;
  pos.y += cos(t * 0.8 + position.z * 1.2) * 0.25;
  pos.z += sin(t * 0.7 + position.x * 1.2) * 0.25;
  vec2 toMouse = uMouse * 3.0 - pos.xy;
  float dist = length(toMouse);
  float influence = uMouseInfluence * smoothstep(4.5, 0.0, dist);
  pos.xy += normalize(toMouse + 0.001) * influence * 0.35;
  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = size * uOpacity * (200.0 / -mvPosition.z);
  gl_PointSize = clamp(gl_PointSize, 0.5, 18.0);
  vColor = color;
  vAlpha = uOpacity * aBaseAlpha;
}
`;

const FRAG_AMBIENT = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float d = length(uv);
  float core = exp(-d * d * 10.0) * 0.9;
  float halo = exp(-d * d * 3.0) * 0.25;
  float alpha = (core + halo) * vAlpha;
  if (alpha < 0.005) discard;
  gl_FragColor = vec4(vColor, alpha);
}
`;

function buildUniverseGeometry(count: number): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const baseAlphas = new Float32Array(count);
  const speeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 2.0 + Math.random() * 4.0;
    positions[i3] = Math.sin(phi) * Math.cos(theta) * r;
    positions[i3 + 1] = Math.sin(phi) * Math.sin(theta) * r;
    positions[i3 + 2] = Math.cos(phi) * r;

    const col = new THREE.Color();
    const roll = Math.random();
    if (roll < 0.72) {
      // White / warm white / cool white — the bulk of stars
      col.setHSL(
        0.08 + Math.random() * 0.12, // slight warm tint
        0.02 + Math.random() * 0.06,
        0.82 + Math.random() * 0.18,
      );
    } else if (roll < 0.86) {
      // Cool blue-white
      col.setHSL(0.58 + Math.random() * 0.06, 0.25 + Math.random() * 0.3, 0.78 + Math.random() * 0.2);
    } else if (roll < 0.94) {
      // Soft pink / magenta nebula
      col.setHSL(0.92 + Math.random() * 0.08, 0.55 + Math.random() * 0.3, 0.65 + Math.random() * 0.2);
    } else if (roll < 0.98) {
      // Pale cyan / teal
      col.setHSL(0.5 + Math.random() * 0.05, 0.5 + Math.random() * 0.3, 0.7 + Math.random() * 0.2);
    } else {
      // Gold / amber — rare warm accent
      col.setHSL(0.1 + Math.random() * 0.05, 0.7 + Math.random() * 0.2, 0.6 + Math.random() * 0.2);
    }
    colors[i3] = col.r;
    colors[i3 + 1] = col.g;
    colors[i3 + 2] = col.b;

    const sizeRoll = Math.random();
    if (sizeRoll < 0.85) sizes[i] = 0.15 + Math.random() * 0.35;
    else if (sizeRoll < 0.97) sizes[i] = 0.5 + Math.random() * 0.5;
    else sizes[i] = 1.2 + Math.random() * 1.0;

    baseAlphas[i] = 0.35 + Math.random() * 0.65;
    speeds[i] = 0.2 + Math.random() * 0.9;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aBaseAlpha", new THREE.BufferAttribute(baseAlphas, 1));
  geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
  return geometry;
}

export function AmbientParticles() {
  const timeRef = useRef(0);
  const opacityRef = useRef(1);
  const mouseSmooth = useRef({ x: 0, y: 0 });
  const hasImage = useImageStore((s) => s.source !== null);

  const geometry = useMemo(() => buildUniverseGeometry(IDLE_COUNT), []);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 1 },
          uMouse: { value: new THREE.Vector2(0, 0) },
          uMouseInfluence: { value: 1 },
        },
        vertexShader: VERT_AMBIENT,
        fragmentShader: FRAG_AMBIENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame((_, delta) => {
    timeRef.current += delta * 0.5;
    material.uniforms.uTime.value = timeRef.current;

    // Smoothly fade out when image is present
    const targetOpacity = hasImage ? 0 : 1;
    opacityRef.current += (targetOpacity - opacityRef.current) * delta * 2;
    material.uniforms.uOpacity.value = opacityRef.current;

    // Mouse repulsion — smoothed
    const lerpFactor = 1 - Math.pow(0.001, delta);
    mouseSmooth.current.x += (mousePos.x - mouseSmooth.current.x) * lerpFactor;
    mouseSmooth.current.y += (mousePos.y - mouseSmooth.current.y) * lerpFactor;
    material.uniforms.uMouse.value.set(mouseSmooth.current.x, mouseSmooth.current.y);

    // Stronger interaction when idle, subtle when image is loaded
    const targetInfluence = hasImage ? 0.2 : 1;
    const cur = material.uniforms.uMouseInfluence.value as number;
    material.uniforms.uMouseInfluence.value = cur + (targetInfluence - cur) * delta * 2;
  });

  return <points geometry={geometry} material={material} />;
}

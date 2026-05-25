import * as THREE from "three";
import type { PixelData } from "@/types/image";
import type { ParticleConfig } from "@/types/particle";

export function buildParticleGeometry(
  pixels: PixelData[],
  config: ParticleConfig
): THREE.BufferGeometry {
  const count = pixels.length;

  const positions = new Float32Array(count * 3);
  const startPositions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const p = pixels[i];
    const i3 = i * 3;

    // Target position
    positions[i3] = p.x;
    positions[i3 + 1] = p.y;
    positions[i3 + 2] = p.z * config.depthScale;

    // Scattered start position (random sphere)
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const radius = 0.5 + Math.random() * 2.5;
    startPositions[i3] = 0.5 + Math.sin(phi) * Math.cos(theta) * radius;
    startPositions[i3 + 1] = 0.5 + Math.sin(phi) * Math.sin(theta) * radius;
    startPositions[i3 + 2] = (Math.random() - 0.5) * 3 * config.depthScale;

    // Color
    colors[i3] = p.r / 255;
    colors[i3 + 1] = p.g / 255;
    colors[i3 + 2] = p.b / 255;

    // Size: base on alpha, add variation
    sizes[i] = p.a * (1 - config.sizeVariation * Math.random());
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("startPosition", new THREE.BufferAttribute(startPositions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

  return geometry;
}

export function buildAmbientGeometry(count: number): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 1.5 + Math.random() * 3;

    positions[i3] = Math.sin(phi) * Math.cos(theta) * r;
    positions[i3 + 1] = Math.sin(phi) * Math.sin(theta) * r;
    positions[i3 + 2] = Math.cos(phi) * r;

    // Cool blue/purple tones
    const hue = 0.55 + Math.random() * 0.2; // blue-purple range
    const col = new THREE.Color();
    col.setHSL(hue, 0.8, 0.3 + Math.random() * 0.4);
    colors[i3] = col.r;
    colors[i3 + 1] = col.g;
    colors[i3 + 2] = col.b;

    sizes[i] = 0.3 + Math.random() * 1.5;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

  return geometry;
}

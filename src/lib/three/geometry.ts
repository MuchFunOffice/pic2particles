import * as THREE from "three";
import type { PixelData } from "@/types/image";
import type { ParticleConfig } from "@/types/particle";

export function buildParticleGeometry(
  pixels: PixelData[],
  config: ParticleConfig,
  imageWidth = 1,
  imageHeight = 1,
): THREE.BufferGeometry {
  const count = pixels.length;

  const positions = new Float32Array(count * 3);
  const startPositions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  // Preserve aspect ratio: the longer axis spans [0,1], the shorter axis is centered
  const aspect = imageWidth / imageHeight;
  const scaleX = aspect >= 1 ? 1 : aspect;
  const scaleY = aspect >= 1 ? 1 / aspect : 1;

  for (let i = 0; i < count; i++) {
    const p = pixels[i];
    const i3 = i * 3;

    // Target position — centered around 0.5, scaled by aspect ratio
    positions[i3] = 0.5 + (p.x - 0.5) * scaleX;
    positions[i3 + 1] = 0.5 + (p.y - 0.5) * scaleY;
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

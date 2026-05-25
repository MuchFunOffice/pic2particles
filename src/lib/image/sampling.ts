import type { PixelData } from "@/types/image";
import type { SamplingStrategy } from "@/types/particle";
import { MAX_PARTICLE_COUNT } from "@/config/particles";

export function samplePixels(
  pixels: PixelData[],
  strategy: SamplingStrategy,
  density: number
): PixelData[] {
  const targetCount = Math.min(
    Math.round(pixels.length * density),
    MAX_PARTICLE_COUNT
  );

  if (targetCount >= pixels.length) return pixels;

  switch (strategy) {
    case "uniform":
      return uniformSample(pixels, targetCount);
    case "random":
      return randomSample(pixels, targetCount);
    case "edge":
      return edgeSample(pixels, targetCount);
  }
}

function uniformSample(pixels: PixelData[], count: number): PixelData[] {
  const step = Math.max(1, Math.floor(pixels.length / count));
  const result: PixelData[] = [];
  for (let i = 0; i < pixels.length && result.length < count; i += step) {
    result.push(pixels[i]);
  }
  return result;
}

function randomSample(pixels: PixelData[], count: number): PixelData[] {
  const result: PixelData[] = [];
  const used = new Set<number>();
  while (result.length < count && used.size < pixels.length) {
    const idx = Math.floor(Math.random() * pixels.length);
    if (!used.has(idx)) {
      used.add(idx);
      result.push(pixels[idx]);
    }
  }
  return result;
}

function edgeSample(pixels: PixelData[], count: number): PixelData[] {
  // simplified: sample high-alpha and high-contrast pixels
  const scored = pixels.map((p, i) => ({
    p,
    i,
    score: p.a * (1 - Math.abs(p.z - 0.5) * 2),
  }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, count).map((s) => s.p);
}

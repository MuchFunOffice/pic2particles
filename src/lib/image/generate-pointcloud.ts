"use client";

import type { PixelData } from "@/types/image";
import { MAX_PARTICLE_COUNT } from "@/config/particles";

export async function generatePointCloud(
  imageDataUrl: string,
  maskBlob: Blob,
  depthData: Float32Array,
  depthWidth: number,
  depthHeight: number,
): Promise<PixelData[]> {
  const maskUrl = URL.createObjectURL(maskBlob);
  const [img, maskImg] = await Promise.all([
    loadImage(imageDataUrl),
    loadImage(maskUrl),
  ]);
  URL.revokeObjectURL(maskUrl);

  const canvas = document.createElement("canvas");
  canvas.width = depthWidth;
  canvas.height = depthHeight;
  const ctx = canvas.getContext("2d")!;

  // Original image → color source
  ctx.drawImage(img, 0, 0, depthWidth, depthHeight);
  const origData = ctx.getImageData(0, 0, depthWidth, depthHeight);

  // Mask → foreground/background
  ctx.clearRect(0, 0, depthWidth, depthHeight);
  ctx.drawImage(maskImg, 0, 0, depthWidth, depthHeight);
  const maskData = ctx.getImageData(0, 0, depthWidth, depthHeight);

  const raw: PixelData[] = [];
  let fgCount = 0;

  for (let i = 0; i < depthWidth * depthHeight; i++) {
    const alpha = maskData.data[i * 4 + 3];
    if (alpha < 30) continue;
    fgCount++;

    const depth = depthData[i];
    const r = origData.data[i * 4];
    const g = origData.data[i * 4 + 1];
    const b = origData.data[i * 4 + 2];

    raw.push({
      x: (i % depthWidth) / depthWidth,
      y: Math.floor(i / depthWidth) / depthHeight,
      z: depth, // 0=darker(farther) to 1=brighter(closer)
      r,
      g,
      b,
      a: alpha / 255,
    });
  }

  console.log(`[CV] Foreground pixels: ${fgCount}, total pixels: ${depthWidth * depthHeight}`);

  // Sample to max particle count
  if (raw.length <= MAX_PARTICLE_COUNT) {
    console.log(`[CV] Point cloud: ${raw.length} particles (no sampling needed)`);
    return raw;
  }

  const step = Math.ceil(raw.length / MAX_PARTICLE_COUNT);
  const sampled: PixelData[] = [];
  for (let i = 0; i < raw.length && sampled.length < MAX_PARTICLE_COUNT; i += step) {
    sampled.push(raw[i]);
  }
  console.log(`[CV] Point cloud: ${sampled.length} particles (sampled from ${raw.length})`);
  return sampled;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("图片加载失败: " + url.slice(0, 50)));
    img.src = url;
  });
}

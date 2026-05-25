import type { PixelData } from "@/types/image";

export function extractPixels(
  image: HTMLImageElement,
  targetWidth: number,
  targetHeight: number
): { pixels: PixelData[]; width: number; height: number } {
  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(image, 0, 0, targetWidth, targetHeight);

  const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight);
  const { data } = imageData;

  const pixels: PixelData[] = [];

  for (let y = 0; y < targetHeight; y++) {
    for (let x = 0; x < targetWidth; x++) {
      const i = (y * targetWidth + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3] / 255;

      if (a === 0) continue;

      // brightness -> depth (lighter = closer)
      const brightness = (r * 0.299 + g * 0.587 + b * 0.114) / 255;

      pixels.push({
        x: x / targetWidth,
        y: y / targetHeight,
        z: brightness,
        r,
        g,
        b,
        a,
      });
    }
  }

  return { pixels, width: targetWidth, height: targetHeight };
}

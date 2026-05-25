"use client";

type DepthPipe = (url: string) => Promise<{
  depth: { toCanvas?: () => HTMLCanvasElement; data?: Uint8Array; width: number; height: number };
}>;

let pipeInstance: DepthPipe | null = null;
let loadPromise: Promise<DepthPipe> | null = null;

async function getPipeline(): Promise<DepthPipe> {
  if (pipeInstance) return pipeInstance;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    console.log("[CV] Loading depth estimation model (Depth Anything, ~95MB)...");
    const mod = await import("@huggingface/transformers");
    const device = typeof navigator !== "undefined" && "gpu" in navigator
      ? "webgpu"
      : "wasm";
    console.log("[CV] Depth device:", device);

    const pipe = await mod.pipeline(
      "depth-estimation",
      "Xenova/depth-anything-small-hf",
      { device, dtype: device === "webgpu" ? "fp32" : "q8" },
    ) as DepthPipe;

    console.log("[CV] Depth estimation model loaded.");
    pipeInstance = pipe;
    return pipe;
  })();

  return loadPromise;
}

export interface DepthMapResult {
  data: Float32Array;
  width: number;
  height: number;
}

export async function estimateDepth(imageDataUrl: string): Promise<DepthMapResult> {
  const pipe = await getPipeline();
  console.log("[CV] Estimating depth...");
  const result = await pipe(imageDataUrl);
  console.log("[CV] Depth estimated.");

  const depthImage = result.depth;

  // Try toCanvas first
  if (depthImage.toCanvas) {
    const canvas = depthImage.toCanvas();
    const ctx = canvas.getContext("2d")!;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    const depthValues = new Float32Array(canvas.width * canvas.height);
    for (let i = 0; i < depthValues.length; i++) {
      const r = imageData.data[i * 4];
      const g = imageData.data[i * 4 + 1];
      const b = imageData.data[i * 4 + 2];
      depthValues[i] = (r + g + b) / (255 * 3);
    }
    console.log("[CV] Depth map extracted via canvas:", canvas.width, "x", canvas.height);
    return { data: depthValues, width: canvas.width, height: canvas.height };
  }

  // Fallback: use raw data
  if (depthImage.data) {
    const w = depthImage.width;
    const h = depthImage.height;
    const depthValues = new Float32Array(w * h);
    const raw = depthImage.data;
    for (let i = 0; i < depthValues.length; i++) {
      const idx = i * 4;
      depthValues[i] = (raw[idx] + raw[idx + 1] + raw[idx + 2]) / (255 * 3);
    }
    console.log("[CV] Depth map extracted via raw data:", w, "x", h);
    return { data: depthValues, width: w, height: h };
  }

  throw new Error("Depth estimation: unable to extract depth data");
}

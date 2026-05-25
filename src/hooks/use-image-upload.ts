"use client";

import { useCallback, useRef } from "react";
import { useImageStore } from "@/stores/image-store";
import { useParticleStore } from "@/stores/particle-store";
import { loadImageFromFile, calcResizeDims } from "@/lib/image/resize";

const CV_MAX_DIM = 1024;
const USE_CV_PIPELINE = true;

async function processWithCV(file: File): Promise<{
  pixels: import("@/types/image").PixelData[];
  width: number;
  height: number;
}> {
  const { removeBackground } = await import("@/lib/image/remove-background");
  const { estimateDepth } = await import("@/lib/image/depth-estimation");
  const { generatePointCloud } = await import("@/lib/image/generate-pointcloud");

  const img = await loadImageFromFile(file);
  const dims = calcResizeDims(img.naturalWidth, img.naturalHeight, CV_MAX_DIM);

  const canvas = document.createElement("canvas");
  canvas.width = dims.width;
  canvas.height = dims.height;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, dims.width, dims.height);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.9);

  const blob = await fetch(dataUrl).then((r) => r.blob());

  const [maskBlob, depthMap] = await Promise.all([
    removeBackground(blob),
    estimateDepth(dataUrl),
  ]);

  const pixels = await generatePointCloud(
    dataUrl, maskBlob, depthMap.data, depthMap.width, depthMap.height,
  );

  return { pixels, width: depthMap.width, height: depthMap.height };
}

async function processSimple(file: File): Promise<{
  pixels: import("@/types/image").PixelData[];
  width: number;
  height: number;
}> {
  const { extractPixels } = await import("@/lib/image/extract-pixels");
  const { samplePixels } = await import("@/lib/image/sampling");

  const img = await loadImageFromFile(file);
  const dims = calcResizeDims(img.naturalWidth, img.naturalHeight);
  const { pixels } = extractPixels(img, dims.width, dims.height);

  const config = useParticleStore.getState().config;
  const sampled = samplePixels(pixels, config.samplingStrategy, config.samplingDensity);

  return { pixels: sampled, width: dims.width, height: dims.height };
}

export function useImageUpload() {
  const { source, status, error, setSource, setStatus, setError, clearImage } =
    useImageStore();
  const resetConfig = useParticleStore((s) => s.resetConfig);
  const processingRef = useRef(false);

  const processImage = useCallback(
    async (file: File) => {
      if (processingRef.current) {
        console.warn("Already processing, skipping");
        return;
      }
      processingRef.current = true;
      // Clear previous state
      clearImage();
      resetConfig();
      setStatus("processing");

      try {
        let result;
        if (USE_CV_PIPELINE) {
          try {
            result = await processWithCV(file);
          } catch (cvErr) {
            console.warn("CV pipeline failed, falling back to simple:", cvErr);
            result = await processSimple(file);
          }
        } else {
          result = await processSimple(file);
        }

        setSource({
          id: crypto.randomUUID(),
          originalWidth: 0,
          originalHeight: 0,
          processedWidth: result.width,
          processedHeight: result.height,
          pixels: result.pixels,
        });
      } catch (e) {
        console.error("Image processing failed:", e);
        setError(e instanceof Error ? e.message : "处理失败");
      } finally {
        processingRef.current = false;
      }
    },
    [clearImage, resetConfig, setSource, setStatus, setError]
  );

  const handleFile = useCallback(
    async (file: File) => {
      if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
        setError("仅支持 PNG / JPEG / WebP 格式");
        return;
      }
      if (file.size > 20 * 1024 * 1024) {
        setError("图片大小不能超过 20MB");
        return;
      }
      await processImage(file);
    },
    [processImage, setError]
  );

  return {
    source,
    status,
    error,
    handleFile,
    handleClear: () => { clearImage(); resetConfig(); },
    clearError: () => setError(""),
  };
}

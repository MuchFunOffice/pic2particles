"use client";

let removeBgModule: typeof import("@imgly/background-removal") | null = null;

async function loadModule() {
  if (removeBgModule) return removeBgModule;
  console.log("[CV] Loading background removal model (ISNet, ~80MB)...");
  removeBgModule = await import("@imgly/background-removal");
  console.log("[CV] Background removal model loaded.");
  return removeBgModule;
}

export async function removeBackground(imageBlob: Blob): Promise<Blob> {
  const mod = await loadModule();
  const supportsGpu = typeof navigator !== "undefined" && "gpu" in navigator;
  console.log("[CV] Removing background, GPU:", supportsGpu);
  const blob = await mod.removeBackground(imageBlob, {
    device: supportsGpu ? "gpu" : undefined,
    model: "isnet_fp16",
  });
  console.log("[CV] Background removed, blob size:", blob.size);
  return blob;
}

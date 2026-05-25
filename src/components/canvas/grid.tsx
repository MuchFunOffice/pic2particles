"use client";

import { useImageStore } from "@/stores/image-store";

export function Grid() {
  const hasImage = useImageStore((s) => s.source !== null);

  if (hasImage) return null;

  return (
    <gridHelper
      args={[4, 20, "#333333", "#222222"]}
      position={[0, -1, -1]}
    />
  );
}

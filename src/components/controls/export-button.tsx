"use client";

import { toast } from "sonner";
import { useImageStore } from "@/stores/image-store";
import { useParticleStore } from "@/stores/particle-store";
import { useAnimationStore } from "@/stores/animation-store";

export function ExportButton() {
  const source = useImageStore((s) => s.source);
  const config = useParticleStore((s) => s.config);
  const animConfig = useAnimationStore((s) => s.config);

  const handleExport = () => {
    if (!source) return;
    const data = {
      version: "1.0",
      particles: {
        count: source.pixels.length,
        positions: source.pixels.flatMap((p) => [
          +p.x.toFixed(4), +p.y.toFixed(4), +(p.z * config.depthScale).toFixed(4),
        ]),
        colors: source.pixels.flatMap((p) => [p.r, p.g, p.b, Math.round(p.a * 255)]),
        sizes: source.pixels.map(() => +(1).toFixed(4)),
      },
      particleConfig: config,
      animationConfig: animConfig,
      camera: { position: [0.5, 0.5, 3.0], target: [0.5, 0.5, 0.5], zoom: 1.0 },
    };
    const json = JSON.stringify(data);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `particles-${Date.now()}.p2p`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("导出成功");
  };

  return (
    <button
      onClick={handleExport}
      disabled={!source}
      className="w-full text-xs h-8 glass-interactive flex items-center justify-center text-white/50 hover:text-white/80 disabled:opacity-30 disabled:pointer-events-none disabled:cursor-not-allowed"
    >
      导出 .p2p
    </button>
  );
}

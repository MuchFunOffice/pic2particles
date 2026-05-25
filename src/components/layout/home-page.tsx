"use client";

import { useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { UploadZone } from "@/components/upload/upload-zone";
import { useImageUpload } from "@/hooks/use-image-upload";
import { useImageStore } from "@/stores/image-store";
import { useAnimationStore } from "@/stores/animation-store";
import { useParticleStore } from "@/stores/particle-store";
import { ExportButton } from "@/components/controls/export-button";
import { ParticleControls } from "@/components/controls/particle-controls";
import { AnimationControls } from "@/components/controls/animation-controls";
import { PresetSelector } from "@/components/controls/preset-selector";
import { GlassCard } from "@/components/ui/glass-card";
import { Scene } from "@/components/canvas/scene";
import { Hud } from "@/components/canvas/hud";

export function HomePage() {
  const { source, status, error, handleFile } = useImageUpload();
  const hasImage = status === "ready" && source !== null;
  const isPlaying = useAnimationStore((s) => s.isPlaying);
  const togglePlay = useAnimationStore((s) => s.togglePlay);
  const setPreset = useAnimationStore((s) => s.setPreset);

  const handleImport = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".p2p";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (!data.version || !data.particles || !data.particleConfig) {
          toast.error("无效的 .p2p 文件");
          return;
        }
        const { setSource } = useImageStore.getState();
        const { updateConfig } = useParticleStore.getState();
        const anim = useAnimationStore.getState();
        updateConfig(data.particleConfig);
        anim.setPreset(data.animationConfig?.preset ?? "static");
        anim.updateConfig(data.animationConfig ?? {});
        setSource({
          id: crypto.randomUUID(),
          originalWidth: 0,
          originalHeight: 0,
          processedWidth: 0,
          processedHeight: 0,
          pixels: [],
        });
        toast.success("导入成功");
      } catch {
        toast.error("文件格式错误，无法导入");
      }
    };
    input.click();
  }, []);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-black">
      {/* 3D Scene fills entire screen */}
      <div className="absolute inset-0">
        <Scene />
      </div>

      {/* Overlay UI layer */}
      <div className="relative z-10 flex flex-col h-screen pointer-events-none">
        {/* Header — transparent */}
        <div className="pointer-events-auto">
          <Header onImport={handleImport} hasImage={hasImage} />
        </div>

        <div className="flex-1 relative">
          <AnimatePresence mode="wait">
            {!hasImage ? (
              /* ── Initial state: Centered glass upload card ── */
              <motion.div
                key="upload"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, y: -20 }}
                className="absolute inset-0 flex items-center justify-center pointer-events-auto"
              >
                <GlassCard variant="card" interactive className="p-10 w-full max-w-md mx-4">
                  {status === "processing" ? (
                    <div className="text-center py-8">
                      <div className="inline-block w-10 h-10 border-2 border-white/20 border-t-white rounded-full animate-spin mb-4" />
                      <p className="text-white/60 text-sm">正在处理...</p>
                      <p className="text-white/20 text-xs mt-1">
                        物体分割 + 深度估计 + 粒子生成
                      </p>
                      <p className="text-white/10 text-[10px] mt-2">
                        首次加载约需下载模型 (~175MB)
                      </p>
                    </div>
                  ) : (
                    <>
                      <h1 className="text-2xl font-semibold text-white text-center mb-2 tracking-tight">
                        Pic2Particles
                      </h1>
                      <p className="text-white/40 text-sm text-center mb-8">
                        将图片转换为绚丽的 3D 粒子效果
                      </p>
                      <UploadZone onFile={handleFile} disabled={false} compact={false} />
                    </>
                  )}
                </GlassCard>
              </motion.div>
            ) : (
              /* ── Ready state: Sidebar + Canvas HUD ── */
              <motion.div
                key="ready"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex h-full pointer-events-none"
              >
                {/* Glass sidebar — desktop */}
                <motion.aside
                  initial={{ x: -400, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                  className="hidden lg:flex w-80 flex-col pointer-events-auto m-4 mr-0"
                >
                  <GlassCard variant="card" className="flex-1 flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-white/5">
                      <UploadZone onFile={handleFile} disabled={false} compact />
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-5">
                      <PresetSelector
                        onPresetChange={setPreset}
                        isPlaying={isPlaying}
                        onTogglePlay={togglePlay}
                      />
                      <ParticleControls />
                      <AnimationControls />
                      <div className="pt-2 border-t border-white/5">
                        <ExportButton />
                      </div>
                    </div>
                  </GlassCard>
                </motion.aside>

                {/* HUD */}
                <div className="pointer-events-auto">
                  <Hud />
                </div>

                {/* Mobile: bottom sheet placeholder for now */}
                <div className="lg:hidden fixed bottom-0 left-0 right-0 pointer-events-auto p-4">
                  <GlassCard variant="card" className="p-4">
                    <UploadZone onFile={handleFile} disabled={false} compact />
                    <div className="mt-3 space-y-3">
                      <PresetSelector
                        onPresetChange={setPreset}
                        isPlaying={isPlaying}
                        onTogglePlay={togglePlay}
                      />
                      <ParticleControls />
                      <AnimationControls />
                      <ExportButton />
                    </div>
                  </GlassCard>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="pointer-events-auto">
          <Footer
            particleCount={source?.pixels.length ?? 0}
            imageName=""
          />
        </div>
      </div>
    </div>
  );
}

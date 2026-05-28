"use client";

import { useState, useCallback, useEffect, type DragEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { UploadZone } from "@/components/upload/upload-zone";
import { useImageUpload } from "@/hooks/use-image-upload";
import { useImageStore } from "@/stores/image-store";
import { useParticleStore } from "@/stores/particle-store";
import { useAnimationStore } from "@/stores/animation-store";
import { ExportButton } from "@/components/controls/export-button";
import { ParticleControls } from "@/components/controls/particle-controls";
import { GlassCard } from "@/components/ui/glass-card";
import { Scene } from "@/components/canvas/scene";
import { Hud } from "@/components/canvas/hud";

export function HomePage() {
  const { source, status, error, handleFile } = useImageUpload();
  const hasImage = status === "ready" && source !== null;
  const [isGlobalDragOver, setIsGlobalDragOver] = useState(false);

  const handleP2pImport = useCallback(async (file: File) => {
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
  }, []);

  const handleFileSmart = useCallback(
    (file: File) => {
      if (file.name.endsWith(".p2p") || file.type === "application/json") {
        handleP2pImport(file);
      } else {
        handleFile(file);
      }
    },
    [handleFile, handleP2pImport]
  );

  // Global drag-and-drop: capture file drops anywhere on screen
  useEffect(() => {
    let dragCounter = 0;

    const onDragEnter = (e: globalThis.DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer?.types.includes("Files")) {
        dragCounter++;
        setIsGlobalDragOver(true);
      }
    };

    const onDragLeave = (e: globalThis.DragEvent) => {
      e.preventDefault();
      dragCounter--;
      if (dragCounter <= 0) {
        dragCounter = 0;
        setIsGlobalDragOver(false);
      }
    };

    const onDragOver = (e: globalThis.DragEvent) => {
      e.preventDefault();
    };

    const onDrop = (e: globalThis.DragEvent) => {
      e.preventDefault();
      dragCounter = 0;
      setIsGlobalDragOver(false);
      const file = e.dataTransfer?.files[0];
      if (file) handleFileSmart(file);
    };

    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("drop", onDrop);

    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("drop", onDrop);
    };
  }, [handleFileSmart]);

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
          <Header />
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
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <GlassCard variant="card" interactive className="p-10 w-full max-w-md mx-4 pointer-events-auto">
                  {status === "processing" ? (
                    <div className="text-center py-8">
                      <div className="inline-block w-10 h-10 border-2 border-white/20 border-t-white rounded-full animate-spin mb-4" />
                      <p className="text-white text-sm">正在处理...</p>
                      <p className="text-white/50 text-xs mt-1">
                        物体分割 + 深度估计 + 粒子生成
                      </p>
                      <p className="text-white/30 text-[10px] mt-2">
                        首次加载约需下载模型 (~175MB)
                      </p>
                    </div>
                  ) : (
                    <>
                      <h1 className="text-2xl font-semibold text-white text-center mb-2 tracking-tight">
                        Pic2Particles
                      </h1>
                      <p className="text-white/50 text-sm text-center mb-8">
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
                  className="hidden lg:flex w-80 flex-col gap-3 pointer-events-auto m-4 mr-0"
                >
                  {/* Card 1: File operations */}
                  <GlassCard variant="card" className="p-4 space-y-3">
                    <UploadZone onFile={handleFile} disabled={false} compact />
                    <ExportButton />
                  </GlassCard>

                  {/* Card 2: Controls */}
                  <GlassCard variant="card" className="flex-1 flex flex-col overflow-hidden">
                    <div className="flex-1 overflow-y-auto p-4">
                      <ParticleControls />
                    </div>
                  </GlassCard>
                </motion.aside>

                {/* HUD */}
                <div className="pointer-events-auto">
                  <Hud />
                </div>

                {/* Mobile: bottom sheet placeholder for now */}
                <div className="lg:hidden fixed bottom-0 left-0 right-0 pointer-events-auto p-4">
                  <GlassCard variant="card" className="p-4 space-y-3">
                    <UploadZone onFile={handleFile} disabled={false} compact />
                    <ExportButton />
                    <ParticleControls />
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

      {/* Global drag overlay */}
      <AnimatePresence>
        {isGlobalDragOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm pointer-events-none"
          >
            <div className="glass-card p-10 text-center">
              <svg className="w-12 h-12 mx-auto mb-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
              </svg>
              <p className="text-xl text-white font-medium">释放以导入文件</p>
              <p className="text-sm text-white/50 mt-2">支持图片或 .p2p 文件</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

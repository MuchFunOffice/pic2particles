"use client";

import { useState, useCallback, type DragEvent, type ChangeEvent } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useImageStore } from "@/stores/image-store";
import { useParticleStore } from "@/stores/particle-store";
import { useAnimationStore } from "@/stores/animation-store";

interface UploadZoneProps {
  onFile: (file: File) => void;
  disabled?: boolean;
  compact?: boolean;
}

export function UploadZone({ onFile, disabled, compact }: UploadZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);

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
        onFile(file);
      }
    },
    [onFile, handleP2pImport]
  );

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      if (disabled) return;
      const file = e.dataTransfer.files[0];
      if (file) handleFileSmart(file);
    },
    [disabled, handleFileSmart]
  );

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFileSmart(file);
      e.target.value = "";
    },
    [handleFileSmart]
  );

  return (
    <div
      className={cn(
        "relative rounded-xl border border-dashed transition-all duration-300",
        "flex flex-col items-center justify-center gap-2 text-center cursor-pointer",
        !isDragOver && "border-white/15 hover:border-white/30 hover:bg-white/[0.04]",
        isDragOver && "border-white/50 bg-white/10 scale-[1.02]",
        disabled && "pointer-events-none opacity-50",
        compact ? "p-3" : "p-6"
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp,.p2p"
        onChange={handleChange}
        className="absolute inset-0 cursor-pointer opacity-0"
        disabled={disabled}
        aria-label="上传图片或 .p2p 文件"
      />
      {compact ? (
        <div className="flex items-center gap-2 text-xs text-white/50">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
          更换文件
        </div>
      ) : (
        <>
          <div className={cn(
            "w-14 h-14 rounded-2xl flex items-center justify-center mb-1 transition-colors",
            "bg-white/[0.04] border border-white/15",
            isDragOver && "bg-white/10 border-white/40"
          )}>
            <svg className="w-7 h-7 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
          </div>
          <div className="text-sm">
            <span className="text-white">拖拽文件到此处</span>
            <span className="text-white/50"> 或点击上传</span>
          </div>
          <span className="text-xs text-white/30">支持 PNG / JPEG / WebP / .p2p</span>
        </>
      )}
    </div>
  );
}

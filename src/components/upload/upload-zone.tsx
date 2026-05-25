"use client";

import { useState, useCallback, type DragEvent, type ChangeEvent } from "react";
import { cn } from "@/lib/utils";

interface UploadZoneProps {
  onFile: (file: File) => void;
  disabled?: boolean;
  compact?: boolean;
}

export function UploadZone({ onFile, disabled, compact }: UploadZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);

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
      if (file) onFile(file);
    },
    [disabled, onFile]
  );

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onFile(file);
      e.target.value = "";
    },
    [onFile]
  );

  return (
    <div
      className={cn(
        "relative rounded-xl border border-dashed transition-all duration-300",
        "flex flex-col items-center justify-center gap-2 text-center cursor-pointer",
        !isDragOver && "border-white/10 hover:border-white/25 hover:bg-white/[0.04]",
        isDragOver && "border-blue-400/50 bg-blue-500/10 scale-[1.02]",
        disabled && "pointer-events-none opacity-50",
        compact ? "p-3" : "p-6"
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleChange}
        className="absolute inset-0 cursor-pointer opacity-0"
        disabled={disabled}
        aria-label="上传图片"
      />
      {compact ? (
        <div className="flex items-center gap-2 text-xs text-white/40">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
          更换图片
        </div>
      ) : (
        <>
          <div className={cn(
            "w-14 h-14 rounded-2xl flex items-center justify-center mb-1 transition-colors",
            "bg-white/[0.04] border border-white/8",
            isDragOver && "bg-blue-500/10 border-blue-400/40"
          )}>
            <svg className="w-7 h-7 text-white/25" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
          </div>
          <div className="text-sm">
            <span className="text-white/70">拖拽图片到此处</span>
            <span className="text-white/30"> 或点击上传</span>
          </div>
          <span className="text-xs text-white/20">支持 PNG / JPEG / WebP，最大 20MB</span>
        </>
      )}
    </div>
  );
}

"use client";

import { useAnimationStore } from "@/stores/animation-store";
import { ANIMATION_PRESETS } from "@/config/presets";
import type { AnimationPreset } from "@/types/particle";

interface PresetSelectorProps {
  onPresetChange: (preset: AnimationPreset) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
}

export function PresetSelector({
  onPresetChange,
  isPlaying,
  onTogglePlay,
}: PresetSelectorProps) {
  const currentPreset = useAnimationStore((s) => s.preset);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-white">动画预设</span>
        <button
          onClick={onTogglePlay}
          className="text-xs px-2 h-6 glass-interactive flex items-center text-white/50 hover:text-white/80"
        >
          {isPlaying ? "暂停" : "播放"}
        </button>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {ANIMATION_PRESETS.map((p) => (
          <button
            key={p.id}
            onClick={() => onPresetChange(p.id as AnimationPreset)}
            className={`text-xs h-7 glass-interactive flex items-center justify-center transition-all ${
              currentPreset === p.id
                ? "!bg-white/15 !border-white/40 text-white"
                : "text-white/50 hover:text-white/80"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}

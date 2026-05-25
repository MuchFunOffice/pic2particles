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
        <span className="text-xs font-medium text-white/60">动画预设</span>
        <button
          onClick={onTogglePlay}
          className="text-xs px-3 py-1 rounded-lg border border-white/10 text-white/50 hover:text-white/80 hover:border-white/20 transition-colors"
        >
          {isPlaying ? "暂停" : "播放"}
        </button>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {ANIMATION_PRESETS.map((p) => (
          <button
            key={p.id}
            onClick={() => onPresetChange(p.id as AnimationPreset)}
            className={`text-xs py-1.5 rounded-lg border transition-all ${
              currentPreset === p.id
                ? "bg-white/10 border-white/20 text-white/90"
                : "border-white/5 text-white/30 hover:border-white/15 hover:text-white/60"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}

import { create } from "zustand";
import type { AnimationPreset, AnimationConfig } from "@/types/particle";

interface AnimationStore {
  preset: AnimationPreset;
  config: AnimationConfig;
  isPlaying: boolean;
  setPreset: (preset: AnimationPreset) => void;
  updateConfig: (partial: Partial<AnimationConfig>) => void;
  togglePlay: () => void;
}

export const useAnimationStore = create<AnimationStore>((set) => ({
  preset: "static",
  config: {
    preset: "static",
    speed: 1.0,
    intensity: 0.5,
    params: {},
  },
  isPlaying: false,
  setPreset: (preset) =>
    set((state) => ({
      preset,
      config: { ...state.config, preset },
    })),
  updateConfig: (partial) =>
    set((state) => ({
      config: { ...state.config, ...partial },
    })),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
}));

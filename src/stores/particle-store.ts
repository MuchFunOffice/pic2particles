import { create } from "zustand";
import type { ParticleConfig } from "@/types/particle";
import { DEFAULT_PARTICLE_CONFIG } from "@/config/particles";

interface ParticleStore {
  config: ParticleConfig;
  updateConfig: (partial: Partial<ParticleConfig>) => void;
  resetConfig: () => void;
}

export const useParticleStore = create<ParticleStore>((set) => ({
  config: { ...DEFAULT_PARTICLE_CONFIG },
  updateConfig: (partial) =>
    set((state) => ({ config: { ...state.config, ...partial } })),
  resetConfig: () => set({ config: { ...DEFAULT_PARTICLE_CONFIG } }),
}));

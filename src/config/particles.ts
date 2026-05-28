import type { ParticleConfig } from "@/types/particle";

export const MAX_PARTICLE_COUNT = 50_000;

export const MAX_IMAGE_WIDTH = 1920;
export const MAX_IMAGE_HEIGHT = 1080;

export const DEFAULT_PARTICLE_CONFIG: ParticleConfig = {
  size: 0.05,
  sizeVariation: 0.3,
  depthScale: 1.0,
  samplingStrategy: "uniform",
  samplingDensity: 0.5,
  backgroundColor: "#000000",
  particleShape: "circle",
  lightX: 0,
  lightY: 0.5,
  lightIntensity: 0.3,
  ambientLight: 0.05,
};

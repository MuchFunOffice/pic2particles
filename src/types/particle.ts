export type SamplingStrategy = "uniform" | "edge" | "random";

export type ParticleShape = "circle" | "square" | "diamond";

export interface ParticleConfig {
  size: number;
  sizeVariation: number;
  depthScale: number;
  samplingStrategy: SamplingStrategy;
  samplingDensity: number;
  backgroundColor: string;
  particleShape: ParticleShape;
  // Lighting
  lightX: number;       // -1 to 1
  lightY: number;       // -1 to 1
  lightIntensity: number; // 0 to 1
  ambientLight: number;  // 0 to 1
}

export type AnimationPreset =
  | "static"
  | "wave"
  | "explode"
  | "rotate"
  | "breathe"
  | "morph";

export interface AnimationConfig {
  preset: AnimationPreset;
  speed: number;
  intensity: number;
  params: Record<string, number>;
}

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

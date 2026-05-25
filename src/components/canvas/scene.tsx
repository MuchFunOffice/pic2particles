"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { ParticleSystem } from "@/components/canvas/particle-system";
import { AmbientParticles } from "@/components/canvas/ambient-particles";
import { CameraController } from "@/components/canvas/camera-controller";
import { SceneBackground } from "@/components/canvas/scene-background";

export function Scene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 4], fov: 45 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: false }}
      style={{ width: "100%", height: "100%" }}
    >
      <SceneBackground />
      <Suspense fallback={null}>
        <AmbientParticles />
        <CameraController />
        <ParticleSystem />
      </Suspense>
    </Canvas>
  );
}

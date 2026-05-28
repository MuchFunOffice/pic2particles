"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { ParticleSystem } from "@/components/canvas/particle-system";
import { AmbientParticles } from "@/components/canvas/ambient-particles";
import { SceneBackground } from "@/components/canvas/scene-background";
import { InteractionController } from "@/components/canvas/interaction-controller";

export function Scene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 3], fov: 45 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: false }}
      style={{ width: "100%", height: "100%" }}
    >
      <SceneBackground />
      <Suspense fallback={null}>
        <AmbientParticles />
        <InteractionController>
          <ParticleSystem />
        </InteractionController>
      </Suspense>
    </Canvas>
  );
}

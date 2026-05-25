"use client";

import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";
import { useParticleStore } from "@/stores/particle-store";

export function SceneBackground() {
  const scene = useThree((s) => s.scene);
  const bgColor = useParticleStore((s) => s.config.backgroundColor);

  useEffect(() => {
    scene.background = new THREE.Color(bgColor);
  }, [scene, bgColor]);

  return null;
}

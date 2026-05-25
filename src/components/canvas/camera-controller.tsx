"use client";

import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";

export function CameraController() {
  const camera = useThree((s) => s.camera);

  useEffect(() => {
    camera.position.set(0, 0, 3);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  return (
    <OrbitControls
      enableDamping
      dampingFactor={0.08}
      minDistance={1}
      maxDistance={10}
      target={[0, 0, 0]}
    />
  );
}

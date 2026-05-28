"use client";

import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useImageStore } from "@/stores/image-store";
import { useParticleStore } from "@/stores/particle-store";
import { useAnimationStore } from "@/stores/animation-store";
import { buildParticleGeometry } from "@/lib/three/geometry";
import { createGlowMaterial, updateGlowUniforms, type Uniforms } from "@/lib/three/materials";

export function ParticleSystem() {
  const pointsRef = useRef<THREE.Points>(null);
  const uniformsRef = useRef<Uniforms | null>(null);
  const timeRef = useRef(0);
  const formStartRef = useRef(0);
  const sourceIdRef = useRef<string | null>(null);

  const source = useImageStore((s) => s.source);
  const config = useParticleStore((s) => s.config);
  const animConfig = useAnimationStore((s) => s.config);
  const preset = useAnimationStore((s) => s.preset);
  const isPlaying = useAnimationStore((s) => s.isPlaying);

  // Create material on first mount only
  useEffect(() => {
    if (uniformsRef.current) return; // already created
    const { material, uniforms } = createGlowMaterial();
    uniformsRef.current = uniforms;
    // We'll assign material to the points after the ref is set
    const checkRef = setInterval(() => {
      if (pointsRef.current) {
        pointsRef.current.material = material;
        clearInterval(checkRef);
      }
    }, 50);
    return () => clearInterval(checkRef);
  }, []);

  // Effect 1: Reset formation + rebuild geometry on NEW image
  useEffect(() => {
    if (!source || source.pixels.length === 0) {
      if (pointsRef.current) pointsRef.current.visible = false;
      sourceIdRef.current = null;
      return;
    }

    const isNewImage = source.id !== sourceIdRef.current;
    sourceIdRef.current = source.id;

    if (isNewImage) {
      formStartRef.current = timeRef.current;
    }

    requestAnimationFrame(() => {
      if (!pointsRef.current) return;
      const oldGeom = pointsRef.current.geometry;
      pointsRef.current.geometry = buildParticleGeometry(source.pixels, config, source.processedWidth, source.processedHeight);
      if (oldGeom) oldGeom.dispose();
      pointsRef.current.visible = true;
    });
  }, [source?.id]);

  // Effect 2: Rebuild geometry on config change (no formation reset)
  useEffect(() => {
    if (!source || !pointsRef.current) return;
    const oldGeom = pointsRef.current.geometry;
    pointsRef.current.geometry = buildParticleGeometry(source.pixels, config, source.processedWidth, source.processedHeight);
    if (oldGeom) oldGeom.dispose();
  }, [config]);

  useFrame((_, delta) => {
    const uniforms = uniformsRef.current;
    if (!uniforms || !source) return;

    if (isPlaying || preset === "static") {
      timeRef.current += delta * animConfig.speed;
    }

    const FORMATION_DURATION = 2.5;
    const elapsed = timeRef.current - formStartRef.current;
    const formProgress = Math.min(elapsed / FORMATION_DURATION, 1.0);

    updateGlowUniforms(
      uniforms,
      timeRef.current,
      config.size,
      config.depthScale,
      animConfig.intensity,
      animConfig.speed,
      preset,
      config.particleShape,
      formProgress,
      config.lightX,
      config.lightY,
      config.lightIntensity,
      config.ambientLight,
    );
  });

  return <points ref={pointsRef} visible={false} frustumCulled={false} />;
}

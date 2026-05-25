"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildAmbientGeometry } from "@/lib/three/geometry";
import { useImageStore } from "@/stores/image-store";

const AMBIENT_COUNT = 200;

const VERT_AMBIENT = /* glsl */ `
attribute float size;
attribute vec3 color;
varying vec3 vColor;
varying float vAlpha;
uniform float uTime;
uniform float uOpacity;
void main() {
  vec3 pos = position;
  pos.x += sin(uTime * 0.3 + position.y * 2.0) * 0.3;
  pos.y += cos(uTime * 0.4 + position.z * 2.0) * 0.3;
  pos.z += sin(uTime * 0.35 + position.x * 2.0) * 0.3;
  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = size * uOpacity * (150.0 / -mvPosition.z);
  gl_PointSize = clamp(gl_PointSize, 0.2, 10.0);
  vColor = color;
  vAlpha = uOpacity * 0.6;
}
`;

const FRAG_AMBIENT = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float d = length(uv);
  float alpha = exp(-d * d * 6.0) * 0.5 + exp(-d * d * 2.0) * 0.2;
  alpha *= vAlpha;
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(vColor, alpha);
}
`;

export function AmbientParticles() {
  const timeRef = useRef(0);
  const opacityRef = useRef(1);
  const hasImage = useImageStore((s) => s.source !== null);

  const geometry = useMemo(() => buildAmbientGeometry(AMBIENT_COUNT), []);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 1 },
        },
        vertexShader: VERT_AMBIENT,
        fragmentShader: FRAG_AMBIENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame((_, delta) => {
    timeRef.current += delta * 0.5;
    material.uniforms.uTime.value = timeRef.current;

    // Smoothly reduce opacity when image is present
    const target = hasImage ? 0.15 : 1;
    opacityRef.current += (target - opacityRef.current) * delta * 2;
    material.uniforms.uOpacity.value = opacityRef.current;
  });

  return <points geometry={geometry} material={material} />;
}

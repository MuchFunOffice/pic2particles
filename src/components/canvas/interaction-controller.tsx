"use client";

import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Mouse position in NDC (-1..1), exported so ambient particles can
 * read it each frame without going through React state.
 */
export const mousePos = { x: 0, y: 0 };

/**
 * Hover tilt (radians) — subtle parallax when just moving the mouse.
 * Drag limits (radians) — clamp so the back of the model is never visible.
 * All tuning knobs are co-located here for easy tweaking.
 */
const HOVER_TILT_Y = 0.14; // ~8°
const HOVER_TILT_X = 0.07; // ~4°

const DRAG_LIMIT_Y = Math.PI / 3; // ±60°
const DRAG_LIMIT_X = Math.PI / 4.5; // ±40°

const DRAG_SENSITIVITY = 0.005;
const PAN_SENSITIVITY = 0.005;

// Zoom limits
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 2.0;
const ZOOM_SENSITIVITY = 0.001;

// Lerp factors (per-frame blend toward target). Higher = snappier.
const SPRING_BACK_LERP = 0.055;
const DRAG_LERP = 0.12;
const HOVER_APPLY_LERP = 0.08;
const HOVER_CLEAR_LERP = 0.04;
const ZOOM_LERP = 0.08;
const PAN_LERP = 0.12;
const PAN_SPRING_BACK_LERP = 0.055;

export function InteractionController({
  children,
}: {
  children: React.ReactNode;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { gl } = useThree();

  // --- Drag state (base rotation, persists across frames) ---
  const baseTarget = useRef({ x: 0, y: 0 });
  const baseCurrent = useRef({ x: 0, y: 0 });

  // --- Pan state (translation on x,y plane) ---
  const panTarget = useRef({ x: 0, y: 0 });
  const panCurrent = useRef({ x: 0, y: 0 });

  // --- Hover tilt state (additive on top of base) ---
  const hoverTarget = useRef({ x: 0, y: 0 });
  const hoverCurrent = useRef({ x: 0, y: 0 });

  // --- Zoom state ---
  const zoomTarget = useRef(1.0);
  const zoomCurrent = useRef(1.0);

  // --- Interaction flags ---
  const isRotating = useRef(false);
  const isPanning = useRef(false);
  const isHovering = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const baseAtDragStart = useRef({ x: 0, y: 0 });
  const panAtDragStart = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const el = gl.domElement;
    el.style.cursor = "grab";
    el.style.touchAction = "none"; // prevent browser scroll/zoom on touch

    const onPointerDown = (e: PointerEvent) => {
      if (e.button === 0) {
        // Left click: rotate
        isRotating.current = true;
        dragStart.current = { x: e.clientX, y: e.clientY };
        baseAtDragStart.current = { ...baseTarget.current };
        el.style.cursor = "grabbing";
        el.setPointerCapture(e.pointerId);
      } else if (e.button === 2) {
        // Right click: pan
        isPanning.current = true;
        dragStart.current = { x: e.clientX, y: e.clientY };
        panAtDragStart.current = { ...panTarget.current };
        el.style.cursor = "grabbing";
        el.setPointerCapture(e.pointerId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      // Normalized -1..1 from center of canvas
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      mousePos.x = nx;
      mousePos.y = ny;

      if (isRotating.current) {
        const dx = e.clientX - dragStart.current.x;
        const dy = e.clientY - dragStart.current.y;

        baseTarget.current = {
          x: THREE.MathUtils.clamp(
            baseAtDragStart.current.x + dy * DRAG_SENSITIVITY,
            -DRAG_LIMIT_X,
            DRAG_LIMIT_X,
          ),
          y: THREE.MathUtils.clamp(
            baseAtDragStart.current.y + dx * DRAG_SENSITIVITY,
            -DRAG_LIMIT_Y,
            DRAG_LIMIT_Y,
          ),
        };
      } else if (isPanning.current) {
        const dx = e.clientX - dragStart.current.x;
        const dy = e.clientY - dragStart.current.y;

        panTarget.current = {
          x: panAtDragStart.current.x + dx * PAN_SENSITIVITY,
          y: panAtDragStart.current.y - dy * PAN_SENSITIVITY,
        };
      } else {
        // Hover parallax — gentle tilt following the cursor
        hoverTarget.current = {
          x: -ny * HOVER_TILT_X,
          y: nx * HOVER_TILT_Y,
        };
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.button === 0 && isRotating.current) {
        isRotating.current = false;
        // Spring back to front-facing
        baseTarget.current = { x: 0, y: 0 };
        el.style.cursor = isHovering.current ? "grab" : "default";
        el.releasePointerCapture(e.pointerId);
      } else if (e.button === 2 && isPanning.current) {
        isPanning.current = false;
        // Spring back to center
        panTarget.current = { x: 0, y: 0 };
        el.style.cursor = isHovering.current ? "grab" : "default";
        el.releasePointerCapture(e.pointerId);
      }
    };

    const onPointerEnter = () => {
      isHovering.current = true;
      if (!isRotating.current && !isPanning.current) el.style.cursor = "grab";
    };

    const onPointerLeave = () => {
      isHovering.current = false;
      isRotating.current = false;
      isPanning.current = false;
      baseTarget.current = { x: 0, y: 0 };
      hoverTarget.current = { x: 0, y: 0 };
      panTarget.current = { x: 0, y: 0 };
      el.style.cursor = "default";
    };

    // Scroll wheel zoom
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = -e.deltaY * ZOOM_SENSITIVITY;
      zoomTarget.current = THREE.MathUtils.clamp(
        zoomTarget.current + delta,
        ZOOM_MIN,
        ZOOM_MAX,
      );
    };

    // Context menu disabled so right-click drag also works
    const onContextMenu = (e: Event) => e.preventDefault();

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointerenter", onPointerEnter);
    el.addEventListener("pointerleave", onPointerLeave);
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("contextmenu", onContextMenu);

    return () => {
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointerenter", onPointerEnter);
      el.removeEventListener("pointerleave", onPointerLeave);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("contextmenu", onContextMenu);
    };
  }, [gl]);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;

    // --- Base rotation: lerp toward target ---
    const baseLerp = isRotating.current ? DRAG_LERP : SPRING_BACK_LERP;
    baseCurrent.current.x = THREE.MathUtils.lerp(
      baseCurrent.current.x,
      baseTarget.current.x,
      baseLerp,
    );
    baseCurrent.current.y = THREE.MathUtils.lerp(
      baseCurrent.current.y,
      baseTarget.current.y,
      baseLerp,
    );

    // --- Pan: lerp toward target ---
    const panLerp = isPanning.current ? PAN_LERP : PAN_SPRING_BACK_LERP;
    panCurrent.current.x = THREE.MathUtils.lerp(
      panCurrent.current.x,
      panTarget.current.x,
      panLerp,
    );
    panCurrent.current.y = THREE.MathUtils.lerp(
      panCurrent.current.y,
      panTarget.current.y,
      panLerp,
    );

    // --- Hover tilt: lerp toward target (clears to 0 when not hovering) ---
    const hoverLerp = isHovering.current ? HOVER_APPLY_LERP : HOVER_CLEAR_LERP;
    hoverCurrent.current.x = THREE.MathUtils.lerp(
      hoverCurrent.current.x,
      hoverTarget.current.x,
      hoverLerp,
    );
    hoverCurrent.current.y = THREE.MathUtils.lerp(
      hoverCurrent.current.y,
      hoverTarget.current.y,
      hoverLerp,
    );

    // --- Zoom: lerp toward target ---
    zoomCurrent.current = THREE.MathUtils.lerp(
      zoomCurrent.current,
      zoomTarget.current,
      ZOOM_LERP,
    );

    // Suppress hover tilt while dragging to avoid jitter
    const hxFactor = (isRotating.current || isPanning.current) ? 0 : 1;

    group.rotation.x = baseCurrent.current.x + hoverCurrent.current.x * hxFactor;
    group.rotation.y = baseCurrent.current.y + hoverCurrent.current.y * hxFactor;
    group.position.x = panCurrent.current.x;
    group.position.y = panCurrent.current.y;
    group.scale.setScalar(zoomCurrent.current);
  });

  return <group ref={groupRef}>{children}</group>;
}

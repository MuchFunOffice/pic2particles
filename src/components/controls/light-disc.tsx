"use client";

import { useRef, useCallback, type PointerEvent } from "react";
import { useParticleStore } from "@/stores/particle-store";

export function LightDisc() {
  const discRef = useRef<HTMLDivElement>(null);
  const config = useParticleStore((s) => s.config);
  const updateConfig = useParticleStore((s) => s.updateConfig);

  const handlePointer = useCallback(
    (e: PointerEvent<HTMLDivElement>, isCapture = false) => {
      const disc = discRef.current;
      if (!disc) return;

      const rect = disc.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      // Normalized -1..1 from center
      let nx = ((e.clientX - cx) / (rect.width / 2));
      let ny = -((e.clientY - cy) / (rect.height / 2));

      // Clamp to unit circle
      const dist = Math.sqrt(nx * nx + ny * ny);
      if (dist > 1) {
        nx /= dist;
        ny /= dist;
      }

      updateConfig({
        lightX: Math.round(nx * 100) / 100,
        lightY: Math.round(ny * 100) / 100,
      });
    },
    [updateConfig]
  );

  const onPointerDown = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      handlePointer(e, true);
    },
    [handlePointer]
  );

  const onPointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.buttons === 0) return;
      handlePointer(e);
    },
    [handlePointer]
  );

  // Thumb position from config (convert -1..1 to percentage)
  const thumbX = 50 + config.lightX * 50;
  const thumbY = 50 - config.lightY * 50;

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-[11px] text-white/50">光源方向</span>
        <span className="text-[11px] text-white/80 tabular-nums">
          X:{config.lightX.toFixed(2)} Y:{config.lightY.toFixed(2)}
        </span>
      </div>
      <div
        ref={discRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        className="relative w-full aspect-square max-w-[140px] mx-auto cursor-pointer select-none touch-none"
        style={{ borderRadius: "50%" }}
      >
        {/* Background disc */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: "rgba(255, 255, 255, 0.03)",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.15), inset 0 -1px 0 rgba(255,255,255,0.05)",
          }}
        />

        {/* Guide circles */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
          {/* Cross lines */}
          <line x1="50" y1="8" x2="50" y2="92" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" />
          <line x1="8" y1="50" x2="92" y2="50" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" />
          {/* Guide circles */}
          <circle cx="50" cy="50" r="25" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
          <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
          {/* Center dot */}
          <circle cx="50" cy="50" r="1.5" fill="rgba(255,255,255,0.2)" />
          {/* Direction indicator from center to thumb */}
          <line
            x1="50" y1="50"
            x2={thumbX} y2={thumbY}
            stroke="rgba(255,255,255,0.15)"
            strokeWidth="0.5"
            strokeDasharray="2 2"
          />
        </svg>

        {/* Draggable thumb */}
        <div
          className="absolute w-3.5 h-3.5 rounded-full border-2 border-white bg-slate-900 -translate-x-1/2 -translate-y-1/2 transition-[box-shadow] duration-150"
          style={{
            left: `${thumbX}%`,
            top: `${thumbY}%`,
            boxShadow: "0 0 8px rgba(255,255,255,0.4)",
          }}
        />
      </div>
    </div>
  );
}

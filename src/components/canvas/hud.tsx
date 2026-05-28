"use client";

import { useEffect, useRef, useState } from "react";
import { useImageStore } from "@/stores/image-store";

export function Hud() {
  const [fps, setFps] = useState(0);
  const framesRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const source = useImageStore((s) => s.source);

  useEffect(() => {
    let raf: number;
    const tick = () => {
      framesRef.current++;
      const now = performance.now();
      if (now - lastTimeRef.current >= 1000) {
        setFps(framesRef.current);
        framesRef.current = 0;
        lastTimeRef.current = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (!source) return null;

  return (
    <div className="absolute top-4 right-4 glass-surface text-white/80 text-xs h-7 px-3 flex items-center pointer-events-none">
      {source.pixels.length.toLocaleString()} 粒子 · {fps} FPS
    </div>
  );
}

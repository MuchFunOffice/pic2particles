"use client";

import { Slider } from "@/components/ui/slider";
import { useAnimationStore } from "@/stores/animation-store";

function sv(v: number | readonly number[]): number {
  return typeof v === "number" ? v : v[0];
}

export function AnimationControls() {
  const config = useAnimationStore((s) => s.config);
  const updateConfig = useAnimationStore((s) => s.updateConfig);

  return (
    <div className="space-y-3">
      <span className="text-xs font-medium text-white/60">动画参数</span>

      <ControlRow label="动画速度" value={config.speed.toFixed(1)}>
        <Slider
          min={0.1} max={5} step={0.1}
          value={[config.speed]}
          onValueChange={(v) => updateConfig({ speed: sv(v) })}
        />
      </ControlRow>

      <ControlRow label="动画强度" value={config.intensity.toFixed(2)}>
        <Slider
          min={0} max={1} step={0.01}
          value={[config.intensity]}
          onValueChange={(v) => updateConfig({ intensity: sv(v) })}
        />
      </ControlRow>
    </div>
  );
}

function ControlRow({ label, value, children }: {
  label: string; value: string; children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[11px]">
        <span className="text-white/30">{label}</span>
        <span className="text-white/50 tabular-nums">{value}</span>
      </div>
      {children}
    </div>
  );
}

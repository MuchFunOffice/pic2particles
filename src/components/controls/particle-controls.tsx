"use client";

import { Slider } from "@/components/ui/slider";
import { useParticleStore } from "@/stores/particle-store";
import type { SamplingStrategy, ParticleShape } from "@/types/particle";

function sv(v: number | readonly number[]): number {
  return typeof v === "number" ? v : v[0];
}

export function ParticleControls() {
  const config = useParticleStore((s) => s.config);
  const updateConfig = useParticleStore((s) => s.updateConfig);

  return (
    <div className="space-y-3">
      <span className="text-xs font-medium text-white/60">粒子参数</span>

      <ControlRow label="粒子大小" value={config.size.toFixed(2)}>
        <Slider
          min={0.01} max={0.5} step={0.01}
          value={[config.size]}
          onValueChange={(v) => updateConfig({ size: sv(v) })}
        />
      </ControlRow>

      <ControlRow label="大小变化" value={config.sizeVariation.toFixed(2)}>
        <Slider
          min={0} max={1} step={0.01}
          value={[config.sizeVariation]}
          onValueChange={(v) => updateConfig({ sizeVariation: sv(v) })}
        />
      </ControlRow>

      <ControlRow label="深度缩放" value={config.depthScale.toFixed(1)}>
        <Slider
          min={0} max={5} step={0.1}
          value={[config.depthScale]}
          onValueChange={(v) => updateConfig({ depthScale: sv(v) })}
        />
      </ControlRow>

      <SelectRow
        label="采样策略"
        value={config.samplingStrategy}
        options={[
          { value: "uniform", label: "均匀采样" },
          { value: "edge", label: "边缘检测" },
          { value: "random", label: "随机采样" },
        ]}
        onChange={(v) => updateConfig({ samplingStrategy: v as SamplingStrategy })}
      />

      <ControlRow label="采样密度" value={config.samplingDensity.toFixed(2)}>
        <Slider
          min={0.01} max={1} step={0.01}
          value={[config.samplingDensity]}
          onValueChange={(v) => updateConfig({ samplingDensity: sv(v) })}
        />
      </ControlRow>

      <SelectRow
        label="粒子形状"
        value={config.particleShape}
        options={[
          { value: "circle", label: "圆形" },
          { value: "square", label: "方形" },
          { value: "diamond", label: "菱形" },
        ]}
        onChange={(v) => updateConfig({ particleShape: v as ParticleShape })}
      />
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

function SelectRow({ label, value, options, onChange }: {
  label: string; value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1">
      <span className="text-[11px] text-white/30">{label}</span>
      <div className="flex gap-1">
        {options.map((o) => (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            className={`flex-1 text-[11px] py-1 rounded-lg border transition-all ${
              value === o.value
                ? "bg-white/10 border-white/20 text-white/80"
                : "border-white/5 text-white/30 hover:border-white/10"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

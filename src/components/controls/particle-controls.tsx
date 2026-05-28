"use client";

import { Slider } from "@/components/ui/slider";
import { useParticleStore } from "@/stores/particle-store";
import type { ParticleShape } from "@/types/particle";
import { LightDisc } from "./light-disc";

function sv(v: number | readonly number[]): number {
  return typeof v === "number" ? v : v[0];
}

export function ParticleControls() {
  const config = useParticleStore((s) => s.config);
  const updateConfig = useParticleStore((s) => s.updateConfig);

  return (
    <div className="space-y-5">
      {/* Particle params */}
      <div className="space-y-3">
        <span className="text-xs font-medium text-white">粒子参数</span>

        <ControlRow label="粒子大小" value={config.size.toFixed(2)}>
          <Slider
            min={0.01} max={0.5} step={0.01}
            value={[config.size]}
            onValueChange={(v) => updateConfig({ size: sv(v) })}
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

      {/* Lighting */}
      <div className="space-y-3">
        <span className="text-xs font-medium text-white">光照</span>

        <LightDisc />

        <ControlRow label="光照强度" value={config.lightIntensity.toFixed(2)}>
          <Slider
            min={0} max={1} step={0.01}
            value={[config.lightIntensity]}
            onValueChange={(v) => updateConfig({ lightIntensity: sv(v) })}
          />
        </ControlRow>

        <ControlRow label="环境光" value={config.ambientLight.toFixed(2)}>
          <Slider
            min={0} max={1} step={0.01}
            value={[config.ambientLight]}
            onValueChange={(v) => updateConfig({ ambientLight: sv(v) })}
          />
        </ControlRow>
      </div>
    </div>
  );
}

function ControlRow({ label, value, children }: {
  label: string; value: string; children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[11px]">
        <span className="text-white/50">{label}</span>
        <span className="text-white/80 tabular-nums">{value}</span>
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
      <span className="text-[11px] text-white/50">{label}</span>
      <div className="flex gap-1">
        {options.map((o) => (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            className={`flex-1 text-[11px] h-6 glass-interactive flex items-center justify-center transition-all ${
              value === o.value
                ? "!bg-white/15 !border-white/40 text-white"
                : "text-white/50 hover:text-white/80"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

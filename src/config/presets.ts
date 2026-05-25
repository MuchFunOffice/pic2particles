export const ANIMATION_PRESETS = [
  { id: "static", label: "静态", description: "静态粒子画像" },
  { id: "wave", label: "波浪", description: "正弦波浪流动效果" },
  { id: "explode", label: "爆炸", description: "粒子向外爆散再聚合" },
  { id: "rotate", label: "旋转", description: "绕轴旋转" },
  { id: "breathe", label: "呼吸", description: "整体呼吸缩放" },
  { id: "morph", label: "变形", description: "缓慢形变到目标位" },
] as const;

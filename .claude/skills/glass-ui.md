# Glass UI Design System

## 适用范围

项目中所有 UI 组件、面板、卡片、交互元素。

## 设计基准

本项目的玻璃 UI 系统以 `docs/demo.md` 为视觉基准，所有玻璃效果遵循同一套设计语言：

- **背景**：暗黑虚空（`#000`），视觉重心在 3D 粒子和玻璃 UI 上
- **玻璃**：半透明白底 + 适度模糊 + 白色边框 + 内发光 + 边缘高光线
- **文字**：白色半透明层级（`white/90` → `white/20`）

## 四层玻璃体系

| 层级 | 类名 | 适用场景 | 模糊 | 背景不透明度 | 边框不透明度 |
|------|------|---------|------|-------------|-------------|
| 1 | `glass-card` | 主卡片、Sidebar | 11px | 0.15 | 0.3 |
| 2 | `glass-panel` | 子面板、控制面板 | 8px | 0.08 | 0.15 |
| 3 | `glass-surface` | HUD、标签、微型面板 | 6px | 0.04 | 0.1 |
| 4 | `glass-interactive` | 按钮、选择器、可点击元素 | 8px | 0.04 | 0.1 |

## 伪元素规范

### glass-card 必须包含两条光线

```
::before → 顶部水平高光线（水平渐变：transparent → white/0.8 → transparent）
::after  → 左侧垂直高光线（垂直渐变：white/0.8 → transparent → white/0.3）
```

### glass-panel 只包含一条光线

```
::before → 顶部水平高光线（transparent → white/0.4 → transparent）
```

### glass-surface / glass-interactive

无伪元素。使用 `box-shadow inset` 实现微妙的顶部高光。

## 使用方式

```tsx
import { GlassCard } from "@/components/ui/glass-card";

// 主卡片
<GlassCard variant="card">
  {/* 内容 */}
</GlassCard>

// 子面板
<GlassCard variant="panel">
  {/* 内容 */}
</GlassCard>

// 微型标签（直接使用 utility class）
<div className="glass-surface rounded-lg px-3 py-1.5">
  {particleCount} 粒子 · {fps} FPS
</div>

// 交互按钮
<button className="glass-interactive px-3 py-1.5 text-xs text-white/60">
  导入 .p2p
</button>
```

## 铁律

### 1. 只用四种玻璃层级，禁止自创
- 所有玻璃元素必须使用 `glass-card` / `glass-panel` / `glass-surface` / `glass-interactive` 之一
- 禁止在组件中手写 `backdrop-filter`、`background: rgba(...)` 等玻璃样式
- 禁止创建第五种玻璃类型

### 2. box-shadow 必须包含 inset 高光
- 任何玻璃层级的 `box-shadow` 必须至少包含一个 `inset 0 1px 0 rgba(255,255,255,...)` 作为顶部边缘高光
- glass-card 必须包含 `inset 0 0 20px 10px rgba(255,255,255,0.06)` 内发光

### 3. 禁止的写法
- ❌ `shadow-*` / `shadow-lg` 等 Tailwind 阴影（会覆盖玻璃阴影）
- ❌ `bg-white/10` 等纯色半透明背景（缺乏渐变和模糊）
- ❌ 硬边框 `border-white`（玻璃边框必须是半透明 `rgba(255,255,255,...)`）
- ❌ `rounded-full` 或 `rounded-none`（玻璃元素圆角范围 12-20px）

### 4. 文字颜色规范
```tsx
// 主要文字
<span className="text-white/80">标题</span>
// 次要文字  
<span className="text-white/50">描述</span>
// 辅助文字
<span className="text-white/25">元信息</span>
```

### 5. GlassCard 组件的交互模式
- `interactive` prop 使用 framer-motion spring 动画（`scale: 1.01`）
- 不要在 GlassCard 外部包裹额外的 hover 动画容器
- 交互反馈时间 0.2s ease

### 6. 新增 UI 组件 checklist
开发任何新的 UI 面板/卡片时，确认：
- [ ] 使用了正确的玻璃层级（card/panel/surface/interactive）
- [ ] 文字使用了正确的白色半透明层级
- [ ] 没有手写玻璃 CSS（backdrop-filter、box-shadow 等）
- [ ] 圆角在 12-20px 范围内
- [ ] 如果使用 glass-card，确认 `::before` / `::after` 光线未被内容遮挡

### 7. 修改玻璃系统时
- 所有玻璃 CSS 集中在 `src/app/globals.css` 的 `Glass UI Design System` 注释块内
- 修改后同步更新本文档
- 同步检查 `docs/demo.md` 是否需要更新

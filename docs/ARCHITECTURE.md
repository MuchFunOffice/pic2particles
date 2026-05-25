# Pic2Particles — 技术架构文档

## 1. 项目概述

图片转 3D 粒子效果 Web 应用。用户上传图片后，提取像素数据并将其映射为三维空间中的粒子系统，支持多种动画效果和交互控制。

---

## 2. 技术选型

| 层 | 技术 | 理由 |
|---|------|------|
| 框架 | Next.js (latest stable, App Router) | SSR/SSG 兼备，API Routes 内聚，Server Components 减少客户端 JS |
| UI | shadcn/ui + Tailwind CSS | 组件可定制、源码可控、主题一致 |
| 3D 渲染 | Three.js + @react-three/fiber + @react-three/drei | 声明式 3D 场景，React 生态集成最佳 |
| 动画 | framer-motion | UI 过渡动画，与 React 生态无缝 |
| 状态管理 | zustand | 轻量、TS 友好、无 Provider 嵌套 |
| 图像处理 | Canvas API (client-side) | 隐私安全、零服务端成本、响应即时 |
| 类型校验 | zod | 运行时类型安全，API 入参/配置文件校验 |
| 测试 | vitest + @testing-library/react + playwright | 单测 + e2e 全覆盖 |
| 包管理 | pnpm | 磁盘效率高、lockfile 稳定 |

### 2.1 初始化策略

所有依赖使用最新稳定版，不锁定版本号。项目初始化流程：

```bash
# 1. 创建 Next.js 项目 (latest)
pnpm create next-app@latest pic2particles --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

# 2. 按需添加依赖 (不指定版本，取 latest stable)
pnpm add zustand zod @react-three/fiber @react-three/drei three
pnpm add -D @types/three vitest @testing-library/react playwright

# 3. 初始化 shadcn/ui (latest)
pnpm dlx shadcn-ui@latest init
# 按需添加组件
pnpm dlx shadcn-ui@latest add button slider select tabs dialog tooltip sonner
```

原则：
- 不预先确定版本号，初始化时 `@latest` 获取最新稳定版
- `pnpm add` 不加版本约束，由 `pnpm-lock.yaml` 锁定
- shadcn/ui 组件用到哪个加哪个，不过度安装

---

## 3. 项目结构

```
pic2particles/
├── public/                        # 静态资源
│   └── presets/                   # 预设粒子配置 JSON
├── src/
│   ├── app/                       # Next.js App Router (路由层)
│   │   ├── layout.tsx             # 根布局 (metadata, providers)
│   │   ├── page.tsx               # 首页 (3D 场景入口)
│   │   ├── loading.tsx            # 首页加载骨架屏
│   │   ├── error.tsx              # 首页错误边界
│   │   ├── globals.css            # Tailwind + CSS 变量
│   │   └── api/                   # API Routes
│   │       └── presets/           # GET /api/presets — 预设配置列表
│   │           └── route.ts
│   ├── components/                # React 组件
│   │   ├── ui/                    # shadcn/ui 组件 (由 CLI 生成)
│   │   ├── canvas/                # 3D 场景组件
│   │   │   ├── scene.tsx          # R3F Canvas 容器
│   │   │   ├── particle-system.tsx # 粒子系统核心
│   │   │   ├── camera-controller.tsx # 相机控制 (OrbitControls 封装)
│   │   │   ├── grid.tsx           # 参考网格
│   │   │   └── post-effects.tsx   # 后处理效果
│   │   ├── controls/              # 控制面板
│   │   │   ├── control-panel.tsx   # 侧边栏容器
│   │   │   ├── animation-controls.tsx # 动画参数调节
│   │   │   ├── particle-controls.tsx  # 粒子参数调节
│   │   │   ├── preset-selector.tsx    # 预设效果选择器
│   │   │   └── export-button.tsx      # 导出按钮
│   │   ├── upload/                # 图片上传
│   │   │   ├── upload-zone.tsx    # 拖拽/点击上传区域
│   │   │   └── image-preview.tsx  # 上传预览
│   │   └── layout/                # 布局组件
│   │       ├── header.tsx
│   │       └── footer.tsx
│   ├── lib/                       # 纯逻辑 (无 React 依赖)
│   │   ├── utils.ts               # 通用工具 (cn, 格式化)
│   │   ├── image/                 # 图像处理
│   │   │   ├── extract-pixels.ts  # Canvas 提取像素数据
│   │   │   ├── resize.ts          # 图片缩放 (限制最大分辨率)
│   │   │   └── sampling.ts        # 像素采样策略 (均匀/边缘检测/随机)
│   │   ├── particles/             # 粒子算法
│   │   │   ├── generate.ts        # 像素 → 粒子坐标映射
│   │   │   ├── animation.ts       # 动画预设函数
│   │   │   └── color.ts           # 颜色空间转换
│   │   └── three/                 # Three.js 工具
│   │       ├── geometry.ts        # BufferGeometry 构建器
│   │       ├── materials.ts       # ShaderMaterial 预设
│   │       └── shaders/           # GLSL 着色器
│   │           ├── particle.vert
│   │           └── particle.frag
│   ├── hooks/                     # 自定义 Hooks
│   │   ├── use-image-upload.ts    # 图片上传状态管理
│   │   ├── use-particle-config.ts # 粒子配置读写
│   │   └── use-export.ts          # 导出逻辑 (截图/录屏)
│   ├── stores/                    # Zustand Stores
│   │   ├── image-store.ts         # 图片源数据
│   │   ├── particle-store.ts      # 粒子参数配置
│   │   └── animation-store.ts     # 动画状态 & 当前预设
│   ├── types/                     # TypeScript 类型定义
│   │   ├── image.ts               # ImageData, PixelData
│   │   ├── particle.ts            # ParticleConfig, AnimationPreset
│   │   └── api.ts                 # API 请求/响应类型
│   ├── config/                    # 应用配置常量
│   │   ├── particles.ts           # 粒子默认参数 & 范围限制
│   │   └── presets.ts             # 内置动画预设
│   └── __tests__/                 # 测试 (colocated 也可)
│       ├── lib/
│       └── components/
├── .claude/                       # Claude Code 配置
│   └── skills/                    # 项目 Skills
│       ├── ui-component.md
│       ├── api-route.md
│       ├── three-scene.md
│       ├── state-management.md
│       └── testing.md
├── components.json                # shadcn/ui 配置
├── tailwind.config.ts
├── tsconfig.json
├── next.config.ts
├── vitest.config.ts
├── playwright.config.ts
└── package.json
```

### 目录原则

- **`app/` 只放路由文件** — page.tsx / layout.tsx / loading.tsx / error.tsx，不含业务组件
- **`components/` 按领域分子目录** — `ui/` (shadcn), `canvas/` (3D), `controls/` (UI 面板)
- **`lib/` 是纯函数集合** — 不依赖 React，可独立单测
- **`hooks/` 和 `stores/` 分离** — hooks 封装副作用，stores 是纯状态
- **`types/` 集中管理** — 所有 interface/type 在此，禁止分散定义

---

## 4. 核心数据流

```
┌─────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  Upload     │───▶│  Image Store     │───▶│  Pixel Extractor│
│  Zone       │    │  (raw ImageData) │    │  (Canvas API)   │
└─────────────┘    └──────────────────┘    └────────┬────────┘
                                                     │
                                              ┌──────▼────────┐
                                              │  Particle      │
                                              │  Generator     │
                                              │  (positions,   │
                                              │   colors, size)│
                                              └──────┬────────┘
                                                     │
┌─────────────┐    ┌──────────────────┐    ┌──────▼────────┐
│  Controls   │───▶│  Particle Store  │───▶│  Particle      │
│  Panel      │    │  (config params) │    │  System (R3F)  │
└─────────────┘    └──────────────────┘    └──────┬────────┘
                                                     │
┌─────────────┐    ┌──────────────────┐    ┌──────▼────────┐
│  Preset     │───▶│  Animation Store │───▶│  Animation     │
│  Selector   │    │  (preset, time)  │    │  Loop          │
└─────────────┘    └──────────────────┘    └───────────────┘
```

数据流为单向：**用户操作 → Store 更新 → 粒子系统重渲染**。不使用双向绑定或组件间直接通信。

---

## 5. 图像处理管线

```
原图上传
  │
  ▼
限制最大分辨率 (1920×1080)
  │
  ▼
Canvas drawImage 缩放
  │
  ▼
getImageData 提取 RGBA 数组
  │
  ▼
像素采样 (3 种策略)
  ├── uniform:   均匀间隔采样，适合像素风
  ├── edge:      Sobel 边缘检测，只保留轮廓粒子
  └── random:    随机采样，适合抽象效果
  │
  ▼
RGBA → HSL → { x, y, z, r, g, b, a }
  │  z = brightness (亮度映射为深度)
  │
  ▼
存入 ImageStore.pixels: PixelData[]
```

---

## 6. 3D 渲染架构

### 6.1 场景层级

```
<Canvas>                           # R3F Canvas (WebGL context)
  <ambientLight />
  <CameraController />             # OrbitControls: 旋转/缩放/平移
  <grid />                         # 可选参考网格
  <ParticleSystem>                 # 核心粒子
    <points>                       # Three.js Points
      <bufferGeometry>             # 位置 + 颜色 + 大小 attribute
      <shaderMaterial>             # 自定义 GLSL 着色器
    </points>
  </ParticleSystem>
  <PostEffect />                   # 可选后处理 (bloom, noise)
</Canvas>
```

### 6.2 粒子着色器设计

- **vertex shader**: 接收 position/color/size attribute，支持动画 uniform (time, wave, explode)
- **fragment shader**: 圆形粒子 + 软边缘 + alpha 混合

### 6.3 动画预设系统

| 预设 | 描述 | 参数 |
|------|------|------|
| `static` | 静态粒子画像 | — |
| `wave` | 波浪流动 | amplitude, frequency, axis |
| `explode` | 爆炸分散 → 聚合 | radius, duration |
| `rotate` | 绕轴旋转 | speed, axis |
| `breathe` | 呼吸缩放 | scale, speed |
| `morph` | 形态变换 | target positions |

动画预设为纯函数，签名统一：

```ts
type AnimationFn = (
  positions: Float32Array,
  time: number,
  config: AnimationConfig
) => Float32Array;
```

---

## 7. API 规范

### 7.1 路由设计

| Method | Path | 描述 |
|--------|------|------|
| GET | `/api/presets` | 获取预设动画列表 |

> 当前阶段处理逻辑全在客户端，API 仅用于获取远程预设配置。后续扩展用户系统时增加 `/api/projects` CRUD。

### 7.2 统一响应格式

```ts
// 成功
{ success: true, data: T }

// 失败
{ success: false, error: { code: string; message: string } }
```

### 7.3 API Route 模板

```ts
// src/app/api/presets/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";

// 入参 schema (query params)
const QuerySchema = z.object({
  category: z.enum(["all", "flow", "transform"]).default("all"),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = QuerySchema.safeParse(Object.fromEntries(searchParams));

  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: "INVALID_PARAMS", message: parsed.error.message } },
      { status: 400 }
    );
  }

  // ... 业务逻辑
  return NextResponse.json({ success: true, data: presets });
}
```

### 7.4 API 铁律

- 所有入参必须用 zod 校验，不信任任何外部输入
- 所有响应包裹在 `{ success, data/error }` 格式中
- 错误码使用 `UPPER_SNAKE_CASE` 枚举值，不可用自由文本
- Route handler 不直接操作文件/数据库，通过 service 层间接调用

---

## 8. TypeScript 类型体系

```ts
// src/types/image.ts
interface PixelData {
  x: number;       // 归一化坐标 0-1
  y: number;
  z: number;       // 亮度映射深度 0-1
  r: number;       // 0-255
  g: number;
  b: number;
  a: number;       // 0-1
}

interface ImageSource {
  id: string;
  originalWidth: number;
  originalHeight: number;
  processedWidth: number;
  processedHeight: number;
  pixels: PixelData[];
}

// src/types/particle.ts
interface ParticleConfig {
  size: number;           // 粒子基础大小
  sizeVariation: number;  // 大小随机变化 0-1
  depthScale: number;     // Z 轴深度缩放
  samplingStrategy: "uniform" | "edge" | "random";
  samplingDensity: number; // 采样密度 0-1
  backgroundColor: string;
  particleShape: "circle" | "square" | "star";
}

interface AnimationConfig {
  preset: AnimationPreset;
  speed: number;
  intensity: number;
  // 各 preset 专属参数
  params: Record<string, number>;
}

type AnimationPreset = "static" | "wave" | "explode" | "rotate" | "breathe" | "morph";

// src/types/api.ts
interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

type ApiResponse<T> = ApiSuccess<T> | ApiError;
```

---

## 9. 状态管理 (Zustand)

### 9.1 Store 设计

```ts
// image-store.ts — 图片源
interface ImageStore {
  source: ImageSource | null;
  status: "idle" | "loading" | "processing" | "ready" | "error";
  error: string | null;
  setImage: (file: File) => Promise<void>;
  clearImage: () => void;
}

// particle-store.ts — 粒子参数
interface ParticleStore {
  config: ParticleConfig;
  updateConfig: (partial: Partial<ParticleConfig>) => void;
  resetConfig: () => void;
}

// animation-store.ts — 动画状态
interface AnimationStore {
  preset: AnimationPreset;
  config: AnimationConfig;
  isPlaying: boolean;
  time: number;
  setPreset: (preset: AnimationPreset) => void;
  updateAnimationConfig: (partial: Partial<AnimationConfig>) => void;
  togglePlay: () => void;
  tick: (delta: number) => void;
}
```

### 9.2 Store 原则

- 一个 Store 一个领域，不超过 5 个 action
- action 是纯状态变更，不含副作用（副作用通过 hooks 调用 action）
- 所有 Store 通过 `useXxxStore` hook 访问，不直接 import store instance

---

## 10. 性能策略

| 策略 | 手段 |
|------|------|
| 图片限制 | 上传后缩放至 1920×1080 以内，避免百万级像素 |
| 像素采样 | 最大粒子数上限 50k，通过 `samplingDensity` 控制 |
| 粒子渲染 | BufferGeometry + Points（非单个 Mesh），单 Draw Call |
| 动画 | `useFrame` 中只更新 uniform，不重建 geometry |
| 着色器 | 动画计算在 GPU vertex shader 中完成 |
| 组件拆分 | Canvas 内组件用 `React.memo`，避免无关 re-render |
| 控制面板 | 使用 `debounce` 处理滑块值变更 |
| 导出 | 使用 `requestAnimationFrame` 单帧捕获，非实时录屏 |

---

## 11. 开发阶段规划

| Phase | 内容 | 产出 |
|-------|------|------|
| **Phase 0: 脚手架** | Next.js + shadcn/ui 初始化，目录结构搭建 | 空项目可启动 |
| **Phase 1: 图片上传** | 拖拽上传、预览、Canvas 像素提取 | 上传 → 看到像素数据 |
| **Phase 2: 静态粒子** | Three.js 场景、粒子渲染、相机控制 | 看到 3D 粒子画像 |
| **Phase 3: 控制面板** | 粒子参数调节、预设选择、UI 面板 | 可调节粒子外观 |
| **Phase 4: 动画系统** | 动画预设、时间循环、着色器动画 | 粒子动起来 |
| **Phase 5: 导出 & 优化** | 截图导出、性能优化、响应式适配 | 可分享可部署 |
| **Phase 6: 增强效果** | 后处理、更多预设、粒子形状变体 | 视觉增强 |

---

## 12. Skills 约束体系

项目 `.claude/skills/` 目录下放置 5 个 skill 文件，作为 Claude Code 协助开发时的强制约束。详见各 skill 文件。

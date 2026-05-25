# Pic2Particles — 首页设计文档

## 1. 页面状态机

```
                    ┌─────────────┐
         ┌─────────│   空状态     │◀──────────────┐
         │         │  (无图片)    │               │
         │         └──────┬──────┘               │
         │                │ 上传图片              │ 点击"清除"
         │                ▼                      │
         │         ┌─────────────┐               │
         │         │  处理中     │               │
         │         │  (提取像素)  │               │
         │         └──────┬──────┘               │
         │                │ 处理完成              │
         │                ▼                      │
         │         ┌─────────────┐    上传失败    │
         │         │  就绪状态    │──────────────▶│
         │         │  (3D粒子)   │               │
         │         └──────┬──────┘               │
         │                │                      │
         │                │ 导入 .p2p 文件        │
         │                ▼                      │
         │         ┌─────────────┐               │
         └─────────│  导入状态    │───────────────┘
                   │  (还原场景)  │
                   └─────────────┘
```

## 2. 桌面端布局 (≥1024px)

```
┌──────────────────────────────────────────────────────────────┐
│  Header (h-14, border-b)                                     │
│  ┌──────────┐                        ┌──────────┬──────────┐│
│  │ Logo     │                        │ Import   │ Export   ││
│  │ 🎨 Pic2P │                        │ 📂       │ 📥       ││
│  └──────────┘                        └──────────┴──────────┘│
├────────────┬─────────────────────────────────────────────────┤
│            │                                                 │
│  Sidebar   │                                                 │
│  w-80      │                                                 │
│  (320px)   │                                                 │
│            │                                                 │
│ ┌────────┐ │                                                 │
│ │ Upload │ │                                                 │
│ │ Zone   │ │               3D Canvas                         │
│ │        │ │           (粒子实时渲染)                           │
│ │  📷    │ │                                                 │
│ │  拖拽   │ │           - 鼠标拖拽旋转                          │
│ │  或点击 │ │           - 滚轮缩放                             │
│ └────────┘ │           - 右键平移                             │
│            │                                                 │
│ ┌────────┐ │                                                 │
│ │ Preview│ │                                                 │
│ │ (缩略图)│ │                                                 │
│ └────────┘ │                                                 │
│            │                                                 │
│ ┌────────┐ │                                                 │
│ │ Tabs   │ │                                                 │
│ │[粒子][动画]                                                 │
│ ├────────┤ │                                                 │
│ │ Size   │ │                                                 │
│ │ ──●──  │ │                                                 │
│ │ Density│ │                                                 │
│ │ ──●──  │ │                                                 │
│ │ Depth  │ │                                                 │
│ │ ──●──  │ │                                                 │
│ │ ...    │ │                                                 │
│ └────────┘ │                                                 │
│            │                                                 │
├────────────┴─────────────────────────────────────────────────┤
│  Footer (h-8, border-t, 粒子数 | FPS | 图片信息)                │
└──────────────────────────────────────────────────────────────┘
```

### 2.1 Header (高度 56px)

| 位置 | 元素 | 说明 |
|------|------|------|
| 左 | Logo + 标题 "Pic2Particles" | 纯文字，无图标字体依赖 |
| 右 | Import 按钮 | Button variant="outline"，左侧 📂 icon |
| 右 | Export 按钮 | Button variant="default"，左侧 📥 icon，无图片时 disabled |

### 2.2 Sidebar (宽度 320px，overflow-y:auto)

**空状态时**：Sidebar 仅显示一个大号 Upload Zone（占据大部分高度），引导用户上传。

**就绪状态时**：
- **Upload Zone**：缩小为紧凑条（可点击更换图片），显示当前文件名 + 小缩略图 + 清除按钮(X)
- **Preview**：不显示（Upload Zone 已含缩略图）
- **Controls Tabs**：

```
┌──────────────────────────┐
│ [粒子参数] [动画效果]      │  ← Tabs
├──────────────────────────┤
│ 粒子大小                 │
│ ○──────────────●───────  │  ← Slider (0.01–0.5)
│                          │
│ 大小变化                 │
│ ○────●─────────────────  │  ← Slider (0–1)
│                          │
│ 深度缩放                 │
│ ○───────────●──────────  │  ← Slider (0–5)
│                          │
│ 采样策略                 │
│ ┌──────────────────────┐ │
│ │ 均匀采样          ▼  │ │  ← Select
│ └──────────────────────┘ │
│                          │
│ 采样密度                 │
│ ○────────────●─────────  │  ← Slider (0.01–1)
│                          │
│ 粒子形状                 │
│ ┌──────────────────────┐ │
│ │ 圆形              ▼  │ │  ← Select
│ └──────────────────────┘ │
│                          │
│ ─── 动画标签页 ───       │
│                          │
│ 预设效果                 │
│ [静态][波浪][爆炸]       │  ← 横向按钮组
│ [旋转][呼吸][变形]       │
│                          │
│ 动画速度                 │
│ ○────────────●─────────  │
│                          │
│ 动画强度                 │
│ ○───────●──────────────  │
└──────────────────────────┘
```

### 2.3 3D Canvas (flex-1，占满剩余空间)

- 背景色由 `particleConfig.backgroundColor` 控制
- Canvas 始终渲染（即使无图片，显示空场景 + 参考网格）
- 左上角叠加半透明 HUD 显示粒子数 / FPS

### 2.4 Footer (高度 32px)

```
  粒子数: 12,340  |  FPS: 60  |  图片: photo.png (1920×1080 → 960×540)
```

## 3. 移动端布局 (<768px)

```
┌──────────────────────────────────┐
│  Header (h-12)                   │
│  ┌──────────┐  ┌────────┬──────┐│
│  │ Logo     │  │ Import │Export││
│  └──────────┘  └────────┴──────┘│
├──────────────────────────────────┤
│                                  │
│                                  │
│         3D Canvas                │
│         (全屏渲染)                │
│                                  │
│         - 单指旋转                │
│         - 双指缩放                │
│         - 双指平移                │
│                                  │
├──────────────────────────────────┤
│  Bottom Sheet (可拖拽展开)         │
│  ┌──────────────────────────┐    │
│  │ ≡ 控制面板               │    │
│  │ ┌──────────────────────┐ │    │
│  │ │ 上传区域 (紧凑)       │ │    │
│  │ └──────────────────────┘ │    │
│  │ [粒子参数] [动画效果]     │    │
│  │ Size: ──●──              │    │
│  │ Density: ──●──           │    │
│  └──────────────────────────┘    │
└──────────────────────────────────┘
```

- Bottom Sheet 默认半展开（高度约 40vh），可拖拽全屏
- 空状态时 Sheet 无法展开，Canvas 中央显示 Upload Zone 浮层

## 4. 组件树

```
page.tsx (Server Component)
└── HomePage (Client Component)
    ├── Header
    │   ├── Logo
    │   ├── ImportButton         ← 触发 .p2p 文件选择
    │   └── ExportButton         ← disabled when no image
    │
    ├── Sidebar (desktop) / BottomSheet (mobile)
    │   ├── UploadZone
    │   │   ├── DropZone         ← 拖拽热区
    │   │   ├── FileInput        ← 隐藏 <input type="file">
    │   │   └── PreviewBadge     ← 文件名 + 缩略图 + 清除
    │   │
    │   └── ControlPanel
    │       ├── Tabs (TabsTrigger, TabsContent)
    │       ├── ParticleControls
    │       │   ├── Slider (size)
    │       │   ├── Slider (sizeVariation)
    │       │   ├── Slider (depthScale)
    │       │   ├── Select (samplingStrategy)
    │       │   ├── Slider (samplingDensity)
    │       │   └── Select (particleShape)
    │       └── AnimationControls
    │           ├── PresetSelector (按钮组)
    │           ├── Slider (speed)
    │           └── Slider (intensity)
    │
    ├── Scene3D
    │   ├── Canvas (R3F)
    │   │   ├── ParticleSystem
    │   │   ├── CameraController (OrbitControls)
    │   │   └── Grid (参考网格)
    │   └── HUD (overlay, 左上角 FPS/粒子数)
    │
    └── Footer
        └── StatusBar (粒子数 | FPS | 图片信息)

    ── 全局 ──
    ├── Toaster (sonner, 成功/错误提示)
    └── TooltipProvider (包裹整个应用)
```

## 5. 空状态设计

当无图片上传时，Canvas 中央显示引导性空状态：

```
┌──────────────────────────────────┐
│         3D Canvas                │
│         (深色背景 + 网格)          │
│                                  │
│         ┌──────────┐             │
│         │   📷     │             │
│         │ 拖拽图片   │             │
│         │ 到此处    │             │
│         │ ──────── │             │
│         │ 或点击上传 │             │
│         │          │             │
│         │ 支持 PNG  │             │
│         │ JPEG WebP│             │
│         └──────────┘             │
│                                  │
└──────────────────────────────────┘
```

- Semi-transparent 浮层卡片，居中显示
- 上传后卡片消失，粒子从中心向外扩散动画
- 支持 Ctrl+V 粘贴剪贴板（Canvas 区域有全局 keydown 监听）

## 6. 交互细节

### 6.1 上传
- 拖拽入 Canvas/Sidebar → 显示蓝色虚线边框 + "释放以上传" 提示
- 文件不符合格式 → sonner.error("仅支持 PNG/JPEG/WebP 格式")
- 文件超过 20MB → sonner.error("图片大小不能超过 20MB")
- 上传成功 → 图片缩放处理 → 像素提取 → 粒子从中心渐显（600ms ease-out）

### 6.2 参数调节
- Slider 拖动时粒子实时变化（debounce 16ms，对齐帧率）
- Select 切换时粒子立即重采样
- 切换动画预设时，当前 time 重置为 0

### 6.3 导入/导出
- Import：点击 → 文件选择器（accept=".p2p"）→ 校验 JSON → 恢复场景
- Export：点击 → Dialog 确认文件名 → 下载 .p2p 文件
- 导出/导入成功后 sonner.success 提示

### 6.4 快捷键

| 快捷键 | 功能 |
|--------|------|
| Ctrl/Cmd + V | 粘贴图片 |
| Ctrl/Cmd + S | 导出 .p2p |
| R | 重置相机视角 |
| Space | 播放/暂停动画 |

## 7. 色彩 & 主题

使用 shadcn/ui 默认 CSS 变量主题（支持 dark/light）：

| Token | 用途 |
|-------|------|
| `--background` | 页面背景 |
| `--foreground` | 正文颜色 |
| `--card` | Sidebar/Sheet 背景 |
| `--border` | 分隔线 |
| `--primary` | 主按钮、滑块激活色 |
| `--muted-foreground` | Footer 次要文字 |

Canvas 粒子颜色来自图片像素本身，不依赖主题色。Canvas 背景色由用户可调的 `backgroundColor` 字段控制。

## 8. 响应式断点

| 断点 | 布局 |
|------|------|
| ≥ 1024px (lg) | Sidebar (320px) + Canvas |
| 768–1023px (md) | Sidebar (280px) + Canvas |
| < 768px | Canvas 全屏 + Bottom Sheet |

- 使用 Tailwind 的 `hidden lg:block` / `lg:hidden` 控制显隐
- Bottom Sheet 使用自定义 Sheet 组件（基于 shadcn Sheet 改造，支持拖拽高度）

## 9. 文件对照

| 页面区域 | 对应组件文件 |
|---------|-------------|
| 首页 | `src/app/page.tsx` (Server) + `src/components/layout/home-page.tsx` (Client) |
| Header | `src/components/layout/header.tsx` |
| Footer/StatusBar | `src/components/layout/footer.tsx` |
| 上传区域 | `src/components/upload/upload-zone.tsx` |
| 上传预览 | `src/components/upload/image-preview.tsx` (thumbnail badge) |
| 控制面板容器 | `src/components/controls/control-panel.tsx` |
| 粒子控制 | `src/components/controls/particle-controls.tsx` |
| 动画控制 | `src/components/controls/animation-controls.tsx` |
| 预设选择器 | `src/components/controls/preset-selector.tsx` |
| 导出按钮 | `src/components/controls/export-button.tsx` |
| 3D 场景容器 | `src/components/canvas/scene.tsx` |
| 粒子系统 | `src/components/canvas/particle-system.tsx` |
| 相机控制 | `src/components/canvas/camera-controller.tsx` |
| 参考网格 | `src/components/canvas/grid.tsx` |
| Canvas HUD | `src/components/canvas/hud.tsx` |
| 空状态浮层 | `src/components/canvas/empty-overlay.tsx` |

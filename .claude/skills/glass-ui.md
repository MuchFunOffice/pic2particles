# Glass UI Design System

## 核心主题

**主题色：白色（White）**
**主题风格：玻璃（Glass）**

所有 UI 元素以白色为基础色，与玻璃背景融为一体。不使用其他彩色（cyan/pink/slate 等），保持纯粹的白色层级体系。

---

## 设计基准

- **背景**：暗黑虚空（`#000`），视觉重心在 3D 粒子和玻璃 UI 上
- **玻璃**：通透质感，`rgba(255,255,255,0.05)` + `blur(5px)` + 白色边框 + inset 高光
- **文字**：白色，通过透明度区分层级（与玻璃背景同色系，融为一体）
- **边框**：白色半透明，与玻璃边框风格一致
- **交互元素**：按钮、选择器、滑动条等全部使用 `glass-interactive` 或白色半透明风格

---

## 文字颜色层级

| 层级 | 类名 | 用途 |
|------|------|------|
| 标题 | `text-white` | 区块标题、重要文字 |
| 正文 | `text-white/80` | 数值、正文内容 |
| 次要 | `text-white/50` | 标签名、辅助说明 |
| 提示 | `text-white/30` | 元信息、最淡提示 |

---

## 交互元素配色

```tsx
// 默认态（与玻璃风格一致）
border-white/15 text-white/50

// hover 态
hover:border-white/30 hover:text-white/80

// 激活/选中态
bg-white/15 border-white/40 text-white
```

---

## 四层玻璃体系

| 层级 | 类名 | 适用场景 | 参数 |
|------|------|---------|------|
| 1 | `glass-card` | 主卡片、Sidebar | bg 0.05, blur 5px, border 0.3 |
| 2 | `glass-panel` | 子面板、控制面板 | bg 0.03, blur 5px, border 0.2 |
| 3 | `glass-surface` | HUD、标签、微型面板 | bg 0.03, blur 5px, border 0.15 |
| 4 | `glass-interactive` | 按钮、选择器、可点击元素 | bg 0.05, blur 5px, border 0.3, inset 高光 |

### glass-interactive 参数（按钮/交互组件统一使用）

```css
background: rgba(255, 255, 255, 0.05);
backdrop-filter: blur(5px);
border: 1px solid rgba(255, 255, 255, 0.3);
box-shadow: inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -1px 0 rgba(255,255,255,0.05);
border-radius: 10px;
cursor: pointer;
transition: all 0.2s ease;

/* hover */
background: rgba(255, 255, 255, 0.12);
border-color: rgba(255, 255, 255, 0.4);
```

---

## 滑动条设计

- **轨道**：`bg-white/10`（半透明白，呼应玻璃）
- **进度条**：`bg-white/60`（白色，与主题一致）
- **滑块**：`border-2 border-white bg-slate-900` + 白色发光阴影 `shadow-[0_0_8px_rgba(255,255,255,0.3)]`

---

## 统一设计规范

### 按钮尺寸体系

**3 个高度层级，禁止使用 py，必须用 h-* + flex items-center：**

| 层级 | 高度 | Tailwind | 用途 |
|------|------|----------|------|
| 小号 | 24px | `h-6` | 播放/暂停、切换按钮组（采样策略、粒子形状） |
| 中号 | 28px | `h-7` | 预设按钮、导入按钮、HUD 标签 |
| 大号 | 32px | `h-8` | 主操作按钮（导出） |

**按钮必须类名组合：**
```tsx
// 小号按钮
className="text-xs h-6 glass-interactive flex items-center text-white/50 hover:text-white/80"

// 中号按钮
className="text-xs h-7 glass-interactive flex items-center text-white/50 hover:text-white/80"

// 大号按钮
className="text-xs h-8 glass-interactive flex items-center justify-center text-white/50 hover:text-white/80"

// 激活态（用 !important 覆盖 glass-interactive 默认值）
className="!bg-white/15 !border-white/40 text-white"
```

**禁止：**
- ❌ `py-1`、`py-1.5`、`py-2`（高度不统一）
- ❌ 不用 `h-*` 的按钮
- ❌ 不用 `flex items-center` 的按钮（文字不居中）

### 间距体系

| 用途 | 值 | Tailwind |
|------|-----|----------|
| 控件组间距 | 12px | `space-y-3` |
| 控件行间距 | 4px | `space-y-1` |
| 面板内边距 | 16px | `p-4` |
| 按钮/选择器间距 | 6px | `gap-1.5` |
| 小元素间距 | 4px | `gap-1` |
| 区块间距 | 20px | `space-y-5` |

### 光标样式

| 场景 | 光标 | 实现 |
|------|------|------|
| 可点击元素 | 手型 | `cursor-pointer`（glass-interactive 自带） |
| 禁用状态 | 禁止 | `disabled:cursor-not-allowed` 或 `disabled:pointer-events-none` |
| 拖拽上传区 | 手型 | `cursor-pointer` |
| 画布 3D 交互 | 抓取 | `cursor: grab` / `cursor: grabbing`（JS 控制） |

### Loading 规范

**处理中 spinner**（页面级）：
```tsx
<div className="inline-block w-10 h-10 border-2 border-white/20 border-t-white rounded-full animate-spin" />
```

**Toast loading**：使用 sonner 的 `Loader2Icon` + `animate-spin`

### Toast 通知规范

- 使用 `sonner` 库
- 成功：`toast.success("导出成功")`
- 失败：`toast.error("错误信息")`
- 所有提示文字使用中文
- 不使用 `toast.info()` 或 `toast.warning()`

### 过渡动画规范

| 场景 | 属性 | 时长 |
|------|------|------|
| 颜色/边框变化 | `transition-colors` | 默认 150ms |
| 尺寸/位置/复合变化 | `transition-all` | 默认 150ms |
| 上传区拖拽反馈 | `transition-all duration-300` | 300ms |
| 弹窗出入场 | `animate-in fade-in-0 zoom-in-95` | 默认 |
| 页面切换 | framer-motion `AnimatePresence` | spring |

### 圆角规范

| 元素 | 圆角 |
|------|------|
| glass-card | 20px |
| glass-panel | 16px |
| glass-surface | 12px |
| glass-interactive / 按钮 | 10px |
| 上传区 | 12px (`rounded-xl`) |

### 禁用态规范

- 透明度：`disabled:opacity-30`（轻量禁用）或 `disabled:opacity-50`（标准禁用）
- 交互：`disabled:pointer-events-none`

---

## 铁律

### 1. 主题色是白色，禁止使用彩色
- ✅ `text-white`、`border-white/30`、`bg-white/15`
- ❌ `text-cyan-400`、`border-pink-400`、`bg-blue-500`
- 唯一的彩色例外：logo 渐变圆点（`from-cyan-400 to-pink-400`）

### 2. 交互元素必须有玻璃质感
- 按钮、选择器、滑动条等使用 `glass-interactive` 类或等价白色半透明样式
- 边框、背景、阴影必须与玻璃卡片风格统一

### 3. 只用四种玻璃层级，禁止自创

### 4. 所有玻璃 CSS 集中在 `src/app/globals.css`

### 5. 修改后同步更新本文档

### 6. 新增 UI 组件 checklist
- [ ] 使用正确的玻璃层级
- [ ] 文字使用白色透明度层级
- [ ] 交互元素有玻璃边框和 inset 高光
- [ ] 没有手写 `backdrop-filter` 等玻璃 CSS（用 utility class）
- [ ] 圆角在 10-20px 范围内
- [ ] 间距遵循统一规范

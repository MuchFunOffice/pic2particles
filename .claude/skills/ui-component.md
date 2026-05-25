# UI Component 规范

## 适用范围
所有 `src/components/` 下的 React 组件，包括 `ui/`、`controls/`、`upload/`、`layout/`。

## 铁律

### 1. 组件库：唯一使用 shadcn/ui
- 所有基础 UI 组件（Button, Slider, Select, Dialog, Tabs, Tooltip 等）**必须**使用 shadcn/ui 组件，禁止引入其他 UI 库（Ant Design, MUI, Chakra 等）
- 新增 shadcn 组件使用 `npx shadcn-ui@latest add <component>` 命令添加，禁止手动复制源码
- shadcn/ui 组件统一放在 `src/components/ui/` 目录下，通过 `@/components/ui/<name>` 导入

### 2. 样式：Tailwind CSS 优先
- 所有样式使用 Tailwind utility classes，禁止创建 `.css` / `.module.css` 文件
- 复杂布局使用 Tailwind 的 flex/grid，不手写 CSS
- 颜色使用 Tailwind token（如 `bg-background`, `text-foreground`），通过 CSS 变量对接 shadcn 主题
- 需要条件样式时，使用 `cn()` 工具函数（`@/lib/utils`），禁止模板字符串拼接 className

### 3. 组件拆分粒度
- 页面组件（`page.tsx`）只组合 layout 组件，不含业务逻辑
- Canvas 内 3D 组件独立文件，一个文件只导出一个组件
- 控制面板按功能分区：animation-controls、particle-controls、preset-selector 独立文件
- 单个组件不超过 200 行，超过时必须拆分子组件

### 4. 组件签名规范
```tsx
// ✅ 正确：Props 独立 interface，export 组件
interface UploadZoneProps {
  onImageSelected: (file: File) => void;
  accept?: string[];
}

export function UploadZone({ onImageSelected, accept = ["image/png", "image/jpeg"] }: UploadZoneProps) {
  // ...
}

// ❌ 错误：内联 Props、默认 export
export default function UploadZone({ onImageSelected }: any) { ... }
```

### 5. 交互反馈
- 按钮点击、上传状态、加载态必须使用 shadcn/ui 的 `Button` 的 `loading` / `disabled` 状态
- 异步操作使用 `useTransition` 或 `useState` 管理 loading，不可"无反馈静默执行"
- Toast 通知使用 shadcn/ui 的 `sonner`（项目模板自带）

### 6. 响应式
- 控制面板在移动端（<768px）自动折叠到底部 Sheet/Drawer
- 使用 Tailwind 断点前缀（`md:`, `lg:`），不写媒体查询
- 3D Canvas 在移动端占满视口，控制面板为 overlay 浮层

### 7. 可访问性（a11y）
- 交互元素必须有 `aria-label` 或可视文本
- 颜色对比度满足 WCAG AA（shadcn 默认主题已满足）
- 键盘可操作：Slider 可用方向键、按钮可用 Enter/Space

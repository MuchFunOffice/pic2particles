# 状态管理规范

## 适用范围
`src/stores/` 下所有 Zustand Store 和 `src/hooks/` 下所有自定义 Hook。

## 铁律

### 1. Store 设计原则
- 一个 Store 一个领域，不做巨型 Store
- Store 文件命名：`xxx-store.ts`，导出 hook：`useXxxStore`
- 状态字段扁平化，不超过 2 层嵌套
- 每个 Store 导出对应的 TypeScript interface

### 2. Store 模板
```ts
// stores/particle-store.ts
import { create } from "zustand";
import type { ParticleConfig } from "@/types/particle";
import { DEFAULT_PARTICLE_CONFIG } from "@/config/particles";

interface ParticleStore {
  config: ParticleConfig;
  updateConfig: (partial: Partial<ParticleConfig>) => void;
  resetConfig: () => void;
}

export const useParticleStore = create<ParticleStore>((set) => ({
  config: DEFAULT_PARTICLE_CONFIG,
  updateConfig: (partial) =>
    set((state) => ({ config: { ...state.config, ...partial } })),
  resetConfig: () => set({ config: DEFAULT_PARTICLE_CONFIG }),
}));
```

### 3. Store 范围限制
- Store 中只放状态和纯状态变更 action，不含副作用
- 副作用（async 请求、localStorage、Canvas API 调用）放在 hooks 中，调用 store 的 action
- 禁止在 `create()` 中写 async 逻辑（zustand 不推荐）

### 4. Hook 设计
```ts
// hooks/use-image-upload.ts
// Hook 封装完整的副作用流程，组件只消费最终状态
export function useImageUpload() {
  const { source, status, error, setImage, clearImage } = useImageStore();
  const { resetConfig } = useParticleStore();

  const handleFile = useCallback(async (file: File) => {
    try {
      await setImage(file);  // store action 内部处理异步
    } catch (e) {
      // error 已在 store 中设置
    }
  }, [setImage]);

  const handleClear = useCallback(() => {
    clearImage();
    resetConfig();  // 清除图片时联动重置粒子配置
  }, [clearImage, resetConfig]);

  return { source, status, error, handleFile, handleClear };
}
```

### 5. 跨 Store 通信
- 通过 hooks 层串联多个 Store，不直接在 Store A 中 import Store B
- 顺序：`Hook → Store A action + Store B action`

### 6. DevTools
- 开发环境启用 zustand devtools middleware
- 每个 Store 有明确的 name（方便 Redux DevTools 定位）

### 7. 禁止事项
- 禁止使用 React Context 做全局状态（除 Theme 外）
- 禁止在组件内用 `useState` 管理跨组件共享的状态
- 禁止在 Store 中存储 DOM ref 或 Three.js 实例（用 React ref）
- 禁止在 Store action 外部直接修改 state（必须通过 action）

### 8. 状态持久化
- 粒子配置和动画预设选择可持久化到 localStorage
- 使用 zustand `persist` middleware，只持久化 config 部分，不持久化运行时状态（time, isPlaying）
- 图片源数据不持久化（内存占用大）

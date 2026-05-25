# 测试规范

## 适用范围
`src/__tests__/` 下所有测试文件。

## 铁律

### 1. 测试分层

| 层 | 工具 | 覆盖目标 |
|----|------|---------|
| 单元测试 | vitest | `lib/` 纯函数（图像处理、粒子算法、颜色转换） |
| 组件测试 | vitest + @testing-library/react | `components/` UI 交互（上传区域、控制面板） |
| E2E | playwright | 关键用户路径（上传 → 调整 → 导出） |

### 2. 单元测试要求
- `lib/` 下所有导出函数必须有测试
- 测试文件与被测文件同目录，命名为 `xxx.test.ts`
- 使用 `describe` + `it` 组织，AAA 模式（Arrange, Act, Assert）

```ts
// lib/image/sampling.test.ts
import { describe, it, expect } from "vitest";
import { uniformSample } from "./sampling";

describe("uniformSample", () => {
  it("returns correct number of samples for density 1.0", () => {
    const pixels = createMockPixels(100);
    const result = uniformSample(pixels, 1.0);
    expect(result).toHaveLength(100);
  });

  it("returns subset for density 0.5", () => {
    const pixels = createMockPixels(100);
    const result = uniformSample(pixels, 0.5);
    expect(result.length).toBeCloseTo(50, -1); // 约 50
  });

  it("returns empty array for density 0", () => {
    const pixels = createMockPixels(100);
    const result = uniformSample(pixels, 0);
    expect(result).toHaveLength(0);
  });
});
```

### 3. 组件测试要求
- 只测试核心交互组件（UploadZone, ControlPanel, PresetSelector）
- 使用 `@testing-library/react` 的 `render` + `screen` + `userEvent`
- 不测试 3D Canvas 组件（Three.js 需要 WebGL context，vitest 无法模拟）
- 选择器优先使用 `getByRole` / `getByLabelText`，避免 `getByTestId`

### 4. E2E 测试要求
- 覆盖完整用户流程：打开页面 → 上传图片 → 看到 3D 粒子 → 切换预设 → 导出
- Playwright 使用 `chromium` + `firefox` 双浏览器
- 测试文件放在 `e2e/` 目录下

### 5. 覆盖率
- `lib/` 覆盖率目标 ≥ 90%
- `components/` 覆盖率目标 ≥ 60%
- CI 中覆盖率不达标不通过

### 6. Mock 规范
- 禁止 mock zustand store（直接 set 状态测试）
- 禁止 mock Three.js / R3F（跳过测试，E2E 中覆盖）
- 图片文件 mock 使用真实 PNG/JPG fixture 文件

### 7. 运行命令
```bash
pnpm test          # 单元 + 组件测试
pnpm test:e2e      # E2E 测试
pnpm test:coverage # 覆盖率报告
```

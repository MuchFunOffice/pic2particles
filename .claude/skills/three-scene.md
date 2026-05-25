# Three.js / React Three Fiber 规范

## 适用范围
`src/components/canvas/` 下所有 3D 相关组件，以及 `src/lib/three/` 下的工具函数。

## 铁律

### 1. 声明式优先
- 场景结构使用 R3F 声明式组件（`<Canvas>`, `<Points>`, `<shaderMaterial>`），不手动操作 Three.js 原生 API
- `useFrame` 仅用于动画循环更新，不用于创建/销毁对象
- 命令式操作（如手动创建 BufferGeometry）封装在 `lib/three/` 下，返回 JSX 可用的 props

### 2. Canvas 容器
```tsx
// canvas/scene.tsx — 唯一挂载点
import { Canvas } from "@react-three/fiber";

export function Scene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 45 }}
      dpr={[1, 2]}  // 性能：移动端 1x，桌面端 2x
      gl={{ antialias: true, alpha: true }}
    >
      <ParticleSystem />
      <CameraController />
      <Grid />
    </Canvas>
  );
}
```
- 整个应用只有一个 `<Canvas>`，放在 `scene.tsx` 中
- `dpr` 上限设为 2，防止 3x 设备性能问题
- Canvas 不得包含 UI 组件（Button, Slider 等），UI 通过 HTML overlay 实现

### 3. 粒子系统
- 粒子必须使用 `<points>` + `<bufferGeometry>` + `<shaderMaterial>` 三者组合
- 禁止为每个粒子创建独立的 `<mesh>`——一个 geometry，一个 draw call
- position/color/size 数据通过 Float32Array 写入 BufferGeometry attributes
- 最大粒子数硬限制 50000，在 `config/particles.ts` 中定义常量

### 4. 着色器
```ts
// lib/three/shaders/ — 自定义 GLSL
// 使用 shaderMaterial 封装
import { shaderMaterial } from "@react-three/drei";

const ParticleMaterial = shaderMaterial(
  { time: 0, uScale: 1.0 },
  // vertex shader
  `...`,
  // fragment shader
  `...`
);
```
- 动画参数通过 uniform 传递，不在 JS 中逐帧计算粒子位置
- vertex shader 负责位置动画（wave/explode/morph）
- fragment shader 负责粒子形状（圆形 + 软边缘）

### 5. 相机控制
- 使用 `@react-three/drei` 的 `OrbitControls`
- 配置 damping、旋转速度、缩放范围
- 移动端自动适配触摸手势

### 6. 性能
- `React.memo` 包裹所有 Canvas 内组件
- 不在 `useFrame` 中 console.log 或创建新对象
- 使用 `useMemo` 缓存 BufferGeometry，依赖不变不重建
- 使用 `useThree` 获取 scene/camera/gl，不通过 props 层层传递

### 7. 清理
- 所有 Three.js 对象（geometry, material, texture）在组件卸载时必须 dispose
- 使用 R3F 的 `onUnmount` 回调或在 `useEffect` 中返回 cleanup 函数

### 8. 禁止事项
- 禁止在 Canvas 内使用 React state 触发重渲染——使用 ref + `useFrame` 更新
- 禁止在组件中使用 `new THREE.Scene()`——由 R3F Canvas 管理
- 禁止导入 `THREE` 直接操作 R3F 托管的 scene（应通过 `useThree()` 访问）

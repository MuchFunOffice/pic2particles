# API Route 规范

## 适用范围
`src/app/api/` 下所有 Next.js Route Handler。

## 铁律

### 1. 入参校验：zod 必检
- 所有外部输入（query params, body, path params, headers）必须通过 zod schema 校验
- 校验失败立即返回 400，附带结构化错误信息
- Schema 定义在 route 文件顶部，不抽取到 types 文件夹

```ts
import { z } from "zod";
import { NextResponse } from "next/server";

const QuerySchema = z.object({
  category: z.enum(["all", "flow", "transform"]).default("all"),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = QuerySchema.safeParse(Object.fromEntries(searchParams));

  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: "INVALID_PARAMS", message: parsed.error.flatten().fieldErrors } },
      { status: 400 }
    );
  }

  const { category, limit } = parsed.data;
  // ... business logic
}
```

### 2. 响应格式：统一信封
```ts
// 成功
{ success: true, data: T }

// 失败
{ success: false, error: { code: string; message: string | Record<string, string[]> } }
```

- `code` 使用 `UPPER_SNAKE_CASE` 枚举，如 `INVALID_PARAMS`, `NOT_FOUND`, `INTERNAL_ERROR`
- `message` 对用户友好，不暴露内部实现细节
- 禁止返回裸数据或 `{ error: "xxx" }` 格式

### 3. HTTP 状态码
| 场景 | 状态码 |
|------|--------|
| 校验失败 | 400 |
| 资源不存在 | 404 |
| 服务端错误 | 500 |
| 成功 | 200 |
| 创建成功 | 201 |

- 禁止返回 200 + error body，必须用正确的 HTTP 状态码

### 4. 错误处理
- Route handler 顶层必须有 try-catch
- 捕获到未知错误时返回 500 + `{ code: "INTERNAL_ERROR" }`，不暴露 stack trace
- 开发环境可通过 `process.env.NODE_ENV` 控制是否输出详细错误

```ts
export async function GET(request: Request) {
  try {
    // ... logic
  } catch (error) {
    console.error("[GET /api/presets]", error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: process.env.NODE_ENV === "development" ? String(error) : "服务器内部错误",
        },
      },
      { status: 500 }
    );
  }
}
```

### 5. 路由文件
- 一个 route.ts 只处理一个资源路径
- HTTP 方法（GET/POST/PUT/DELETE）在同一个 route.ts 中导出
- 不跨文件共享 handler 逻辑（如有复用需求，抽取到 `src/lib/` 下）

### 6. 安全
- 禁止在 API route 中直接执行 shell 命令或操作文件系统（除 `/tmp` 临时文件外）
- 所有用户输入的字符串在存储/返回前做 XSS 防护（Next.js JSX 默认安全转义）
- CORS 限制使用 Next.js `headers()` 配置，不安装第三方 CORS 中间件

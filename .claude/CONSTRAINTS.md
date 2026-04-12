# 关键约束（踩坑记录）

> **重要**：这些是项目中踩过的坑，务必遵守，避免重犯。

---

## Prisma 7 适配

### 问题

Prisma 7 不支持在 `schema.prisma` 中使用 `url = env("DATABASE_URL")`。

### 解决方案

```ts
// packages/database/prisma.config.ts
import { defineConfig } from '@prisma/client/generator-build'

export default defineConfig({
  datasourceUrl: process.env.DATABASE_URL,
})
```

### PrismaClient 初始化

```ts
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'

const prisma = new PrismaClient({
  adapter: new PrismaPg(new pg.Pool({ connectionString: process.env.DATABASE_URL })),
})
```

### .env 文件编码

- **必须为 UTF-8 无 BOM**
- UTF-16 LE 会导致解析失败

---

## shared 包 CJS/ESM 兼容

### 问题

后端 NestJS 需要 `require` shared 包，前端 Vite 需要 ESM 格式。

### 解决方案

1. shared 包输出 **CJS 格式**
2. package.json **不设** `type:module`
3. exports 同时提供 require/import 条件：

```json
{
  "exports": {
    ".": {
      "require": "./dist/index.js",
      "import": "./dist/index.js",
      "types": "./dist/index.d.ts"
    }
  }
}
```

4. 前端 Vite 配置：

```ts
// vite.config.ts
export default defineConfig({
  optimizeDeps: {
    include: ['@dream-crm/shared'],
  },
  build: {
    commonjsOptions: {
      include: [/shared/, /node_modules/],
    },
  },
})
```

---

## Server tsconfig

### 问题

NestJS 需要 CommonJS + Node moduleResolution，与 base 的 ESNext + bundler 冲突。

### 解决方案

- server 的 tsconfig.json **不继承** tsconfig.base.json
- server tsconfig.json 中必须**完整声明**所有 compilerOptions

```json
{
  "compilerOptions": {
    "module": "CommonJS",
    "moduleResolution": "Node",
    "target": "ES2022",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  }
}
```

---

## 前端响应解包

### 问题

后端响应格式为 `{ code: 0, message: 'success', data: {...} }`，前端需要解包。

### 解决方案

响应拦截器直接解包到业务数据层：

```ts
// api/request.ts
axiosInstance.interceptors.response.use((response) => {
  const { code, message, data } = response.data
  if (code !== 0) {
    return Promise.reject(new Error(message || '请求失败'))
  }
  return data // 直接返回 data
})
```

**消费方直接使用 `res`，不需要 `res.data || res` 兜底。**

---

## shadcn-vue + Tailwind 4

### 初始化命令

```bash
npx shadcn-vue@latest init --base reika --style vega --base-color slate
```

### 配置特点

- Tailwind 4 用 **CSS-first config**（`@theme inline` 块）
- **不是** tailwind.config.js
- 颜色变量用 **oklch** 格式
- 组件安装在 `apps/web/src/components/ui/`

### CSS 变量使用

```vue
<!-- 正确：使用 Tailwind 语义类 -->
<Button>保存</Button>
<div class="bg-card text-card-foreground">

<!-- 错误：使用 var() -->
<button class="bg-[var(--color-primary)]">
```

---

## 前端组件规范

### 禁止使用的原生元素

| 场景     | 正确              | 错误         |
| -------- | ----------------- | ------------ |
| 按钮     | `<Button>`        | `<button>`   |
| 输入框   | `<Input>`         | `<input>`    |
| 选择器   | `<Select>`        | `<select>`   |
| 文本域   | `<Textarea>`      | `<textarea>` |
| 确认弹窗 | `<AlertDialog>`   | `confirm()`  |
| 提示消息 | `toast.success()` | `alert()`    |

### 图标规范

- **唯一图标源**：`lucide-vue-next`
- **禁止**：emoji 做图标、其他图标库

---

## 金融色规范

遵循中国市场惯例：

- **涨/收入/正数** → 红色（`text-red-600` / dark: `text-red-400`）
- **跌/支出/负数** → 绿色（`text-green-600` / dark: `text-green-400`）
- **中性/零值** → `text-muted-foreground`

**禁止**使用国际市场红绿含义（红=跌/绿=涨）。

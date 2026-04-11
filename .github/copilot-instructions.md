# AI_INSTRUCTIONS.md — Dream-CRM 项目 AI Agent 统一指令

> **本文件是所有 AI 编程工具的统一入口。**
> 任何 AI agent 接手此项目时，**必须先读本文件**，再根据需要深入阅读引用的子文档。
>
> 通过 `scripts/sync-ai-rules.ps1` 同步到各工具格式：
> CLAUDE.md / .cursorrules / .windsurfrules / .clinerules / .github/copilot-instructions.md

---

## 项目简介

**Dream-CRM 云销存系统** — 面向珠海顺泰包装材料有限公司的进销存管理平台，替代现有 SQL Server 老系统（53张表，21503张单据）。

## 技术栈（严格遵守，不可更换）

| 层         | 技术                                  | 版本                    |
| ---------- | ------------------------------------- | ----------------------- |
| Monorepo   | Turborepo + pnpm workspaces           | 2.x / 10.x              |
| 后端       | NestJS + Prisma + PostgreSQL          | 11 / 7 / 17             |
| 缓存       | Redis                                 | 7.x                     |
| Web 前端   | Vue 3 + Vite + shadcn-vue + vxe-table | 3.5 / 6 / latest / 4.18 |
| CSS        | TailwindCSS 4（CSS-first config）     | 4.x                     |
| 状态管理   | Pinia                                 | 3.x                     |
| 小程序     | Taro 4 + Vue 3                        | ⏸️ 搁置                 |
| 认证       | JWT + Refresh Token + RBAC            | —                       |
| TypeScript | 5.7.x                                 | —                       |

## 项目结构

```
dream-crm/
├── apps/
│   ├── server/          # NestJS 11 后端
│   ├── web/             # Vue 3.5 Web 管理端
│   └── miniapp/         # Taro 4 微信小程序（搁置）
├── packages/
│   ├── shared/          # 共享类型/常量/工具（CJS 输出）
│   ├── database/        # Prisma 7 Schema + Client
│   └── eslint-config/   # 共享 ESLint 配置
├── docker/              # 开发环境 Docker Compose
├── docs/                # 技术文档
├── scripts/             # 工具脚本
├── .planning/           # 项目管理文档（路线图/状态/需求）
├── CLAUDE.md            # Claude Code 指令
└── CONTRIBUTING.md      # 多团队协作规范
```

## 关键约束（踩坑记录，勿再犯）

### Prisma 7 适配

- `schema.prisma` 中**不能**有 `url = env("DATABASE_URL")`，Prisma 7 不允许
- 使用 `packages/database/prisma.config.ts` 配置 datasource + migrations
- PrismaClient 用 `@prisma/adapter-pg` + `pg` 驱动初始化：
  ```ts
  new PrismaClient({ adapter: new PrismaPg(new pg.Pool({ connectionString })) })
  ```
- `.env` 文件必须为 **UTF-8 无 BOM**（UTF-16 LE 会导致解析失败）

### shared 包 CJS/ESM 兼容

- shared 包输出 **CJS 格式**（后端 NestJS require 需要）
- package.json **不设** `type:module`，exports 同时提供 require/import 条件
- 前端 Vite 通过 `optimizeDeps.include` + `commonjsOptions` 处理 CJS→ESM 转换

### Server tsconfig

- server 的 tsconfig.json **不继承** tsconfig.base.json
- 原因：NestJS 需要 CommonJS + Node moduleResolution，与 base 的 ESNext + bundler 冲突
- server tsconfig.json 中必须**完整声明**所有 compilerOptions

### 前端响应解包

- 响应拦截器直接解包到业务数据层：`response.data.data`
- 业务错误（code !== 0）统一 reject
- 所有消费方直接使用 `res`，不需要 `res.data || res` 兜底

### shadcn-vue + Tailwind 4

- 初始化方式：`npx shadcn-vue@latest init --base reika --style vega --base-color slate`
- Tailwind 4 用 CSS-first config（`@theme inline` 块），不是 tailwind.config.js
- 颜色变量用 oklch 格式
- 组件安装在 `apps/web/src/components/ui/`

## 编码规范

### 后端（NestJS）

- 模块结构：`module/controller/service/dto`
- 所有控制器参数**必须**绑定 DTO，禁止 `@Body() body: any`
- 全局 ValidationPipe 已启用（whitelist + forbidNonWhitelisted + transform）
- 权限守卫：`@RequirePermission` 装饰器
- 统一响应格式：`{ code: 0, message: 'success', data }`

### 前端（Vue 3）

- Composition API + `<script setup lang="ts">`
- UI 组件：优先使用 shadcn-vue 组件（`@/components/ui/*`）
- 图标：lucide-vue-next（禁止 emoji 做图标）
- 通知：vue-sonner（禁止 alert/confirm/prompt）
- 确认对话框：shadcn AlertDialog
- 表格：简单只读用 shadcn Table，可编辑用 vxe-table
- 导出：useExport composable（xlsx 库）
- 打印：usePrint composable + BillPrintDialog

### Git Commit

```
<type>(<scope>): <subject>
```

- Type: `feat` / `fix` / `refactor` / `test` / `docs` / `chore`
- Scope: `auth` | `user` | `bill` | `inventory` | `payment` | `report` | `api` | `ui`

## 开发命令

```bash
# 启动
pnpm dev              # 同时启动 server + web
pnpm dev:server       # 后端 http://localhost:3000
pnpm dev:web          # 前端 http://localhost:5173

# 数据库
pnpm db:generate      # 生成 Prisma Client
pnpm db:migrate       # 运行迁移
pnpm db:seed          # 种子数据

# 构建 & 检查
pnpm build            # 构建所有包
pnpm lint             # ESLint 检查
pnpm typecheck        # TypeScript 类型检查

# 测试
pnpm test             # 运行所有测试
pnpm test:unit        # 单元测试
pnpm test:integration # 集成测试
pnpm test:e2e         # E2E 测试
```

## 种子数据

- 管理员：`admin` / `admin123`（拥有全部 47 条权限）
- 业务员角色：基本查看+开单权限
- 默认仓库、5 个计量单位、14 条单据编号规则、5 个商品分类

## 文档索引

| 文档         | 路径                             | 说明                                   |
| ------------ | -------------------------------- | -------------------------------------- |
| **进度追踪** | `docs/PROGRESS.md`               | 任务进度、当前阶段、待办清单           |
| 架构设计     | `docs/ARCHITECTURE.md`           | 技术选型、模块划分、状态机、数据库设计 |
| 开发规范     | `docs/DEVELOPMENT_GUIDELINES.md` | TDD、Git 分支、Commit 规范、CI/CD      |
| 数据库设计   | `数据库设计文档.md`              | 老系统分析、新系统 DDL、迁移方案       |
| 项目需求     | `.planning/PROJECT.md`           | 需求状态清单                           |
| 路线图       | `.planning/ROADMAP.md`           | Phase 规划与进度                       |
| 当前状态     | `.planning/STATE.md`             | 关键决策、构建状态、阻塞问题           |
| 协作规范     | `CONTRIBUTING.md`                | 多团队协作流程                         |

---

> **重要**：修改本文件后，运行 `powershell scripts/sync-ai-rules.ps1` 同步到各工具指令文件。

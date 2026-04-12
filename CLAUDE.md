# Dream-CRM 项目指令

> **Claude Code 入口文件** — 接手本项目时请先阅读此文件

---

## 项目简介

**Dream-CRM 云销存系统** — 面向珠海顺泰包装材料有限公司的进销存管理平台，替代现有 SQL Server 老系统（53张表，21503张单据）。

---

## 技术栈

| 层   | 技术                                   | 版本                   |
| ---- | -------------------------------------- | ---------------------- |
| 后端 | NestJS + Prisma + PostgreSQL           | 11 / 7 / 17            |
| 前端 | Vue 3 + Vite + shadcn-vue + Tailwind 4 | 3.5 / 6 / latest / 4.x |
| 认证 | JWT + Refresh Token + RBAC             | —                      |

---

## 快速开始

```bash
pnpm dev              # 启动 server + web
pnpm dev:server       # 后端 http://localhost:3000
pnpm dev:web          # 前端 http://localhost:5173
```

**种子数据**：管理员 `admin` / `admin123`（全部 47 条权限）

---

## 关键约束

| 约束            | 说明                                                    |
| --------------- | ------------------------------------------------------- |
| Prisma 7        | schema.prisma 不能有 `url = env()`，用 prisma.config.ts |
| .env 编码       | 必须为 UTF-8 无 BOM                                     |
| Server tsconfig | 不继承 base，NestJS 需 CommonJS                         |
| 前端响应        | 已解包，直接用 `res`                                    |
| Tailwind 4      | CSS-first config，oklch 颜色                            |

**详细约束**：[.claude/CONSTRAINTS.md](.claude/CONSTRAINTS.md)

---

## 编码规范

### 后端

- DTO 绑定，**禁止** `@Body() body: any`
- 权限守卫：`@RequirePermission`
- 响应格式：`{ code: 0, message: 'success', data }`

### 前端

- shadcn-vue 组件，**禁止**原生 HTML（`<button>` `<input>` `<select>`）
- 图标：lucide-vue-next，**禁止** emoji
- 通知：vue-sonner，**禁止** `alert()` `confirm()`
- 表格：只读用 shadcn Table，可编辑用 vxe-table

**详细规范**：[.claude/CONVENTIONS.md](.claude/CONVENTIONS.md)

---

## Git Commit

```
<type>(<scope>): <subject>
```

- Type: `feat` / `fix` / `refactor` / `test` / `docs` / `chore`
- Scope: `auth` | `user` | `bill` | `inventory` | `payment` | `report` | `api` | `ui`

---

## 文档索引

| 文档       | 路径                                                             | 说明               |
| ---------- | ---------------------------------------------------------------- | ------------------ |
| 项目上下文 | [.claude/CONTEXT.md](.claude/CONTEXT.md)                         | 技术栈、结构、模块 |
| 关键约束   | [.claude/CONSTRAINTS.md](.claude/CONSTRAINTS.md)                 | 踩坑记录           |
| 编码规范   | [.claude/CONVENTIONS.md](.claude/CONVENTIONS.md)                 | 后端/前端规范      |
| 命令速查   | [.claude/COMMANDS.md](.claude/COMMANDS.md)                       | 开发命令           |
| 架构设计   | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)                     | 模块划分、状态机   |
| 设计规范   | [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)                   | UI/UX 规范         |
| 开发规范   | [docs/DEVELOPMENT_GUIDELINES.md](docs/DEVELOPMENT_GUIDELINES.md) | TDD、Git、CI/CD    |
| 进度追踪   | [docs/PROGRESS.md](docs/PROGRESS.md)                             | 当前任务           |
| 路线图     | [.planning/ROADMAP.md](.planning/ROADMAP.md)                     | Phase 规划         |
| 当前状态   | [.planning/STATE.md](.planning/STATE.md)                         | 关键决策           |

---

## 开发进度

```
Phase 1-8: 100% ✅ 完成
Phase 8.5: 浏览器端验证 🔵 进行中
Phase 8.6: BillForm 重构 🔵 进行中
Phase 8.7: 优化补强 🔲 待开始
Phase 9: 核心功能补强 🔲 待开始（打印模板/表格功能/数据导入）
Phase 10: 单据增强 🔲 待开始（单据复制/关联/批量操作）
Phase 11: 价格体系 🔲 待开始（多价格/客户专属价）
Phase 12: 库存增强 🔲 待开始（批次管理/序列号/条码扫描）
Phase 13: 报表增强 🔲 低优先级
Phase 14: 用户体验优化 🔲 待开始
Phase 15: 数据迁移 ⏸️ 搁置
Phase 16: AI/高级 🔲 远期规划
```

**目标客户**：制造业（需批次管理、序列号、套打、多价格体系）

---

## 项目结构

```
dream-crm/
├── apps/
│   ├── server/          # NestJS 11 后端
│   └── web/             # Vue 3.5 Web 管理端
├── packages/
│   ├── shared/          # 共享类型/常量（CJS 输出）
│   └── database/        # Prisma 7 Schema + Client
├── docs/                # 技术文档
├── .planning/           # 项目管理
└── .claude/             # Claude Code 配置
```

---

文档要注意尽可能给中文注释或者使用中文

# 项目上下文

> 项目背景和核心信息

---

## 项目简介

**Dream-CRM 云销存系统** — 面向珠海顺泰包装材料有限公司的进销存管理平台，替代现有 SQL Server 老系统（53张表，21503张单据）。

---

## 核心目标

- **全链路打通**：采购 → 库存 → 销售 → 收付款 → 财务
- **兼容旧数据**：SQL Server 53 张表的数据迁移
- **多端覆盖**：Web 管理端 + 微信小程序（搁置）
- **AI 辅助**：智能定价、库存补货建议（待开发）

---

## 技术栈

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

---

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
├── .planning/           # 项目管理文档
├── .claude/             # Claude Code 配置
├── CLAUDE.md            # Claude Code 指令入口
└── CONTRIBUTING.md      # 多团队协作规范
```

---

## 后端模块划分

```
apps/server/src/modules/
├── auth/                # 认证：JWT签发/刷新/守卫
├── user/                # 用户管理
├── role/                # 角色管理
├── permission/          # 权限点管理
├── product/             # 商品主数据
├── category/            # 商品分类（树形）
├── unit/                # 计量单位 + 换算
├── customer/            # 客户管理
├── supplier/            # 供应商管理
├── warehouse/           # 仓库管理
├── inventory/           # 实时库存 + 库存流水
├── bill/                # 单据通用基座
├── delivery/            # 送货单
├── purchase/            # 采购相关
├── sales/               # 销售相关
├── quotation/           # 报价单
├── payment/             # 收付款
├── report/              # 报表中心
├── dashboard/           # 数据看板
├── notification/        # 消息通知
├── audit-log/           # 操作审计日志
└── system-config/       # 系统配置
```

---

## 单据类型（13 种）

| 类型     | 说明            | 状态机                       |
| -------- | --------------- | ---------------------------- |
| 送货单   | DELIVERY        | DRAFT → SUBMITTED → APPROVED |
| 采购订单 | PURCHASE_ORDER  | DRAFT → SUBMITTED → APPROVED |
| 采购入仓 | PURCHASE_IN     | DRAFT → SUBMITTED → APPROVED |
| 采购退货 | PURCHASE_RETURN | DRAFT → SUBMITTED → APPROVED |
| 销售订单 | SALES_ORDER     | DRAFT → SUBMITTED → APPROVED |
| 销售退货 | SALES_RETURN    | DRAFT → SUBMITTED → APPROVED |
| 报价单   | QUOTATION       | DRAFT → SUBMITTED → APPROVED |
| 其他入仓 | STOCK_IN        | DRAFT → SUBMITTED → APPROVED |
| 其他出仓 | STOCK_OUT       | DRAFT → SUBMITTED → APPROVED |
| 盘盈     | STOCK_SURPLUS   | DRAFT → SUBMITTED → APPROVED |
| 盘亏     | STOCK_LOSS      | DRAFT → SUBMITTED → APPROVED |
| 组装拆卸 | ASSEMBLY        | DRAFT → SUBMITTED → APPROVED |

---

## 开发进度

```
Phase 1-8: 100% ✅ 完成
Phase 8.5: 浏览器端验证 🔵 进行中
Phase 8.6: BillForm 重构 🔵 进行中
Phase 8.7: 优化补强 🔲 待开始
Phase 9: 数据迁移 ⏸️ 搁置
Phase 10: AI/高级 🔲 待开始
```

---

## 文档索引

| 文档     | 路径                           | 说明             |
| -------- | ------------------------------ | ---------------- |
| 架构设计 | docs/ARCHITECTURE.md           | 模块划分、状态机 |
| 设计规范 | docs/DESIGN_SYSTEM.md          | UI/UX 规范       |
| 开发规范 | docs/DEVELOPMENT_GUIDELINES.md | TDD、Git、CI/CD  |
| 进度追踪 | docs/PROGRESS.md               | 当前任务         |
| 路线图   | .planning/ROADMAP.md           | Phase 规划       |
| 当前状态 | .planning/STATE.md             | 关键决策         |

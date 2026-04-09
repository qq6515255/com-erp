# Dream-CRM 云销存系统

> 面向中小型贸易/制造企业的全链路进销存管理平台

## 技术栈

| 层       | 技术                                  | 版本           |
| -------- | ------------------------------------- | -------------- |
| Monorepo | Turborepo + pnpm workspaces           | 2.x / 10.x     |
| 后端     | NestJS + Prisma + PostgreSQL          | 11 / 7 / 17    |
| Web 前端 | Vue 3 + Vite + shadcn-vue + vxe-table | 3.5 / 6 / 4.18 |
| 小程序   | Taro + Vue 3                          | 4.x            |
| 缓存     | Redis                                 | 7.x            |
| 认证     | JWT + RBAC                            | —              |

## 快速开始

### 前置要求

- Node.js 22+
- pnpm 10+
- Docker & Docker Compose（可选，用于本地数据库）

### 1. 启动数据库

```bash
cd docker
docker compose up -d
```

### 2. 安装依赖

```bash
pnpm install
```

### 3. 初始化数据库

```bash
# 生成 Prisma Client
pnpm db:generate

# 运行数据库迁移
pnpm db:migrate

# 种子数据
pnpm db:seed
```

### 4. 启动开发服务

```bash
# 同时启动后端 + 前端
pnpm dev

# 或单独启动
pnpm dev:server   # 后端 http://localhost:3000
pnpm dev:web      # 前端 http://localhost:5173
pnpm dev:miniapp  # 小程序编译
```

## 项目结构

```
dream-crm/
├── apps/
│   ├── server/              # NestJS 后端
│   ├── web/                 # Vue 3 Web 管理端
│   └── miniapp/             # Taro 微信小程序
├── packages/
│   ├── shared/              # 共享类型、常量、工具
│   ├── database/            # Prisma Schema + Client
│   └── eslint-config/       # 共享 ESLint 配置
├── docker/                  # 开发环境 Docker
├── docs/                    # 文档
└── scripts/                 # 迁移脚本
```

## 功能模块

- 📦 商品管理（多价格体系、多计量单位、客户专属价）
- 👥 客户/供应商管理
- 🏠 仓库与库存（实时库存、批次管理、库存预警）
- 📋 单据系统（送货/采购/销售/报价/退货/调拨，通用状态机）
- 💰 收付款与财务（多账户结算、成本核算、对账管理）
- 📊 报表中心（销售/采购/库存/财务报表）
- 📈 经营看板
- 🖨️ 打印模板
- 🔔 消息通知
- 📜 操作审计
- 🤖 AI 辅助（价格建议、库存补货）
- ⚙️ 系统配置（编号规则、公司信息、RBAC权限）

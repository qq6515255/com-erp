# CLAUDE.md — Server 后端 (apps/server)

> 本文件是后端模块的 AI Agent 指南。开始后端开发前必读。

## 技术栈

- **NestJS 11** + TypeScript 5.7
- **Prisma 7** + `@prisma/adapter-pg` + `pg` 驱动
- **PostgreSQL 17** 数据库
- **Redis 7** 缓存（已预留，尚未集成）
- **JWT** 双令牌认证 + RBAC 权限

## 关键约束

### tsconfig 不继承 base

- server/tsconfig.json **独立配置**，不继承 tsconfig.base.json
- 原因：NestJS 需要 CommonJS + Node moduleResolution
- 修改 tsconfig 时只能改 server/tsconfig.json

### Prisma 7 适配

- schema.prisma **不能**有 `url = env("DATABASE_URL")`
- 数据源配置在 `packages/database/prisma.config.ts`
- PrismaClient 初始化方式：
  ```ts
  new PrismaClient({ adapter: new PrismaPg(new pg.Pool({ connectionString })) })
  ```

### DTO 验证

- 全局 ValidationPipe 已启用（whitelist + forbidNonWhitelisted + transform）
- **禁止** `@Body() body: any`，必须绑定 DTO
- DTO 用 class-validator 装饰器

## 目录结构

```
apps/server/src/
├── main.ts              # 入口（ValidationPipe + 全局过滤器/拦截器）
├── app.module.ts        # 根模块
├── modules/
│   ├── auth/            # 认证（JWT签发/刷新/守卫/策略）
│   ├── user/            # 用户 CRUD + 修改/重置密码
│   ├── role/            # 角色 CRUD + 权限分配
│   ├── product/         # 商品 CRUD + 分类
│   ├── customer/        # 客户 CRUD
│   ├── supplier/        # 供应商 CRUD
│   ├── warehouse/       # 仓库 CRUD
│   ├── inventory/       # 库存（查询/汇总/流水/预警/调整）
│   ├── bill/            # 单据（状态机 + 13种类型 + 审核 + 作废回滚）
│   ├── payment/         # 收付款（创建/确认/作废）
│   ├── report/          # 报表（销售/采购/库存/财务）
│   ├── dashboard/       # 经营看板
│   ├── notification/    # 通知
│   ├── audit-log/       # 审计日志
│   └── system-config/   # 系统配置
├── common/
│   ├── guards/          # AuthGuard, PermissionGuard
│   ├── decorators/      # @CurrentUser, @RequirePermission, @Public
│   ├── filters/         # AllExceptionsFilter
│   ├── interceptors/    # TransformInterceptor, AuditLogInterceptor
│   └── dto/             # 通用分页 DTO
└── config/
    ├── database.config.ts
    └── jwt.config.ts
```

## 模块开发规范

### 新建模块

1. 使用 NestJS CLI：`npx nest g module modules/xxx`
2. 创建完整结构：`module/controller/service/dto`
3. 所有控制器参数绑定 DTO
4. 权限控制加 `@RequirePermission` 装饰器
5. 在 seed.ts 中添加对应权限

### 统一响应格式

所有 API 返回：`{ code: 0, message: 'success', data }`

- 成功：TransformInterceptor 自动包装
- 失败：AllExceptionsFilter 自动捕获并格式化

### 单据状态机

```
DRAFT → SUBMITTED → APPROVED → COMPLETED
  │         │           │
  └────→ CANCELLED ←────┘
```

- 审核(APPROVED)触发库存变动 + 成本核算
- 作废(CANCELLED)回滚库存 + 回滚已付金额

## 测试

```bash
pnpm test:unit         # 单元测试
pnpm test:integration  # 集成测试
pnpm test:e2e          # E2E 测试
```

覆盖率要求：Service ≥80%, Controller ≥70%, 工具函数 ≥90%

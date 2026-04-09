# Dream-CRM 云销存系统 — 架构设计文档

> 版本：1.0
> 日期：2026-04-09
> 状态：已确认

---

## 一、项目概览

云销存系统（Dream-CRM），面向中小型贸易/制造企业的进销存管理平台，替换现有 SQL Server 老系统。

**核心目标：**

- 全链路打通：采购→库存→销售→收付款→财务
- 兼容旧数据：SQL Server 53 张表的数据迁移
- 多端覆盖：Web 管理端 + 微信小程序
- AI 辅助：智能定价、库存补货建议

---

## 二、技术决策

| 项         | 决策                        | 版本                      |
| ---------- | --------------------------- | ------------------------- |
| Monorepo   | Turborepo + pnpm workspaces | Turborepo 2.x / pnpm 10.x |
| 运行时     | Node.js                     | 22.x                      |
| 后端框架   | NestJS                      | 11.x                      |
| ORM        | Prisma                      | 7.x                       |
| 数据库     | PostgreSQL                  | 17.x                      |
| 缓存       | Redis                       | 7.x                       |
| 认证       | JWT + Refresh Token         | @nestjs/jwt               |
| 权限       | RBAC（角色+权限点）         | 自建                      |
| 前端框架   | Vue                         | 3.5.x                     |
| 构建       | Vite                        | 6.x                       |
| UI 组件库  | shadcn-vue                  | latest                    |
| CSS        | TailwindCSS                 | 4.x                       |
| 状态管理   | Pinia                       | 3.x                       |
| 复杂表单   | vxe-table                   | 4.18.x                    |
| JSX 支持   | @vitejs/plugin-vue-jsx      | latest                    |
| 小程序     | Taro                        | 4.x                       |
| TypeScript | TS                          | 5.7.x                     |

---

## 三、Monorepo 结构

```
dream-crm/
├── apps/
│   ├── server/              # NestJS 11 后端
│   ├── web/                 # Vue 3.5 + Vite 6 Web 管理端
│   └── miniapp/             # Taro 4 微信小程序
├── packages/
│   ├── shared/              # 共享类型、常量、工具函数
│   ├── database/            # Prisma 7 Schema + Client + 迁移脚本
│   └── eslint-config/       # 共享 ESLint 配置
├── docker/                  # Docker Compose + 各服务 Dockerfile
├── scripts/                 # 数据迁移 ETL、种子数据等
├── docs/                    # 文档
├── turbo.json               # Turborepo 任务编排
├── pnpm-workspace.yaml
├── package.json              # 根 package.json
├── tsconfig.base.json        # 共享 TS 配置
└── .env.example
```

---

## 四、后端模块划分

```
apps/server/src/
├── main.ts
├── app.module.ts
│
├── modules/
│   ├── auth/                    # 认证：JWT签发/刷新/守卫/装饰器
│   ├── user/                    # 用户管理
│   ├── role/                    # 角色管理
│   ├── permission/              # 权限点管理
│   │
│   ├── product/                 # 商品主数据
│   ├── category/                # 商品分类（树形）
│   ├── unit/                    # 计量单位 + 换算
│   ├── product-price/           # 商品多价格体系
│   ├── customer-price/          # 客户专属价（非标报价）
│   │
│   ├── customer/                # 客户管理
│   ├── customer-category/       # 客户分类
│   ├── supplier/                # 供应商管理
│   │
│   ├── warehouse/               # 仓库管理
│   ├── inventory/               # 实时库存 + 库存流水
│   ├── inventory-batch/         # 批次库存
│   ├── inventory-alert/         # 库存预警
│   │
│   ├── bill/                    # 单据通用基座（状态机 + 编号生成）
│   ├── bill-item/               # 单据明细
│   ├── bill-log/                # 单据操作日志
│   ├── delivery/                # 送货单
│   ├── purchase/                # 采购相关（订单/入仓/退货）
│   ├── sales/                   # 销售相关（订单/退货）
│   ├── quotation/               # 报价单
│   ├── stock-move/              # 调拨/组装拆卸/盘盈盘亏
│   │
│   ├── payment/                 # 收付款主表 + 明细
│   ├── finance-account/         # 资金账户（多账户结算）
│   ├── finance-subject/         # 费用科目
│   ├── cost/                    # 成本核算（移动加权平均）
│   ├── reconciliation/          # 对账管理（客户/供应商对账单）
│   │
│   ├── report/                  # 报表中心
│   │   ├── sales-report/        #   销售报表（排行/趋势/毛利）
│   │   ├── purchase-report/     #   采购报表
│   │   ├── inventory-report/    #   库存报表（进销存汇总）
│   │   ├── finance-report/      #   财务报表（应收/应付/利润）
│   │   └── customer-report/     #   客户报表（对账/欠款）
│   │
│   ├── dashboard/               # 数据看板（经营首页）
│   ├── print-template/          # 打印模板管理
│   ├── notification/            # 消息通知（站内 + 微信模板消息）
│   ├── audit-log/               # 操作审计日志
│   ├── system-config/           # 系统配置（编号规则/公司信息/字典）
│   ├── data-import/             # 数据导入（Excel批量导入）
│   │
│   └── ai/                      # AI 模块
│       ├── chat/                #   对话记录
│       ├── price-suggest/       #   价格建议
│       └── inventory-advice/    #   库存补货建议
│
├── common/
│   ├── guards/                  # AuthGuard, RolesGuard, PermissionGuard
│   ├── decorators/              # @CurrentUser, @Permissions, @Public
│   ├── filters/                 # 全局异常过滤器
│   ├── interceptors/            # 响应格式化、日志
│   ├── pipes/                   # 验证管道
│   └── dto/                     # 通用分页、排序 DTO
│
└── config/
    ├── database.config.ts
    ├── jwt.config.ts
    └── redis.config.ts
```

### 单据状态机

```
DRAFT ──→ SUBMITTED ──→ APPROVED ──→ COMPLETED
  │           │             │
  │           │             └──→ CANCELLED
  │           └──→ CANCELLED
  └──→ CANCELLED
```

### 成本核算

- 方法：移动加权平均法
- 触发节点：采购入库、采购退货、销售出库、销售退货
- 销售出库取当前库存成本，销售退货取原出库成本

---

## 五、Web 前端结构

```
apps/web/src/
├── main.ts
├── App.vue
├── router/                     # 路由 + 守卫 + 按模块拆分
├── stores/                     # Pinia 3 状态管理
│   ├── auth.ts
│   ├── app.ts
│   ├── permission.ts
│   └── notification.ts
├── api/                        # API 请求层
├── composables/                # 组合式函数
│   ├── useTable.ts
│   ├── useVxeTable.ts          # vxe-table 通用配置
│   ├── useForm.ts
│   ├── usePermission.ts
│   ├── usePrint.ts
│   ├── useExport.ts
│   ├── useBill.ts              # 单据通用逻辑
│   └── useCostCalc.ts          # 成本计算
├── components/
│   ├── ui/                     # shadcn-vue 组件
│   ├── common/                 # 通用组件
│   ├── business/               # 业务组件
│   │   ├── BillItemTable.vue   # vxe-table 可编辑明细表格
│   │   ├── PriceEditTable.vue  # vxe-table 价格编辑
│   │   ├── ReconciliationTable.vue
│   │   ├── ProductSelector.vue
│   │   ├── CustomerSelector.vue
│   │   └── WarehouseSelector.vue
│   └── print/
├── layouts/
│   ├── DefaultLayout.vue
│   ├── AuthLayout.vue
│   └── BlankLayout.vue
├── views/                      # 页面
├── styles/
├── lib/
└── types/
```

### vxe-table 使用场景

| 场景             | vxe-table 特性                          |
| ---------------- | --------------------------------------- |
| 单据明细编辑     | 可编辑单元格 + 行增删 + 自动计算 + 校验 |
| 多价格体系编辑   | 可编辑单元格 + 批量填充                 |
| 对账单明细       | 可编辑 + 勾选关联单据                   |
| 商品批量导入预览 | 可编辑 + 校验 + 错误标注                |
| 报表数据展示     | 虚拟滚动 + 冻结列 + 合计行 + 导出       |
| 打印模板字段配置 | 拖拽排序                                |

---

## 六、小程序端结构

```
apps/miniapp/src/
├── app.ts
├── app.config.ts
├── pages/
│   ├── index/              # 首页（经营看板简化版）
│   ├── bill/               # 单据（列表/详情/开单/审批）
│   ├── inventory/          # 库存（查询/预警）
│   ├── customer/           # 客户（列表/详情/欠款）
│   ├── finance/            # 财务（应收/收款）
│   ├── product/            # 商品（列表/详情/价格/库存）
│   ├── notification/       # 消息
│   └── mine/               # 我的
├── components/
├── services/
├── stores/
├── utils/
└── types/
```

定位：移动端辅助，核心场景为查库存、开单、审批、看应收。

---

## 七、共享包

### packages/shared

共享类型、常量、工具函数，Web/小程序/后端三方共用。

### packages/database

Prisma Schema + Client 单例，后端和迁移脚本共用。

### packages/eslint-config

共享 ESLint 配置。

---

## 八、数据库设计

详见 [数据库设计文档](../数据库设计文档.md)。

### 新增表（本次架构补充）

| 表名                | 用途          |
| ------------------- | ------------- |
| user                | 用户          |
| role                | 角色          |
| permission          | 权限点        |
| user_role           | 用户-角色关联 |
| role_permission     | 角色-权限关联 |
| refresh_token       | Refresh Token |
| cost_record         | 成本核算记录  |
| reconciliation      | 对账单        |
| reconciliation_item | 对账明细      |
| report_snapshot     | 报表快照缓存  |
| print_template      | 打印模板      |
| notification        | 通知消息      |
| notification_log    | 通知发送记录  |
| audit_log           | 操作审计日志  |
| sys_config          | 系统配置      |
| bill_no_rule        | 单据编号规则  |
| company             | 公司信息      |

完整 DDL 见数据库设计文档及本次补充设计。

---

## 九、数据迁移策略

- 老系统保持只读备份，不动
- ETL 阶段：SQL Server → JSON/CSV → PostgreSQL
- 库存脏数据：剔除异常负库存，从单据流水重新计算
- 编码保留：客户/供应商编码原样迁移
- 分阶段：先核心表，再辅助数据

---

## 十、开发环境

- Docker Compose：PostgreSQL 17 + Redis 7 + pgAdmin
- 本地开发：`pnpm dev` 同时启动 server + web
- 小程序：`pnpm dev:miniapp` 启动 Taro 编译
- 数据库迁移：`pnpm db:migrate` / `pnpm db:seed`

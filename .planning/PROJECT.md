# Dream-CRM 云销存系统

## What This Is

替代珠海顺泰包装 SQL Server 老系统的全栈云销存（进销存+财务）系统。覆盖从采购、销售、库存到财务的全业务链，含 AI 辅助、成本核算、对账、报表、打印、通知、审计等功能。

## Core Value

- 替代 53 张表、21503 张单据的老系统，消除 SQL Server 依赖
- 全流程单据状态机 + 移动加权平均成本核算
- Web + 微信小程序双端覆盖
- 0-1 人开发，追求高效精简

## Tech Stack

| 层       | 技术                                                                     |
| -------- | ------------------------------------------------------------------------ |
| Monorepo | Turborepo 2.x + pnpm 10.x workspaces                                     |
| 后端     | NestJS 11 + Prisma 7 + PostgreSQL 17 + Redis 7                           |
| Web 前端 | Vue 3.5 + Vite 6 + TailwindCSS 4 + Pinia 3 + shadcn-vue + vxe-table 4.18 |
| 小程序   | Taro 4 + Vue 3 (微信端)                                                  |
| 认证     | JWT + Refresh Token + RBAC                                               |
| 数据库   | PostgreSQL 17 (Prisma 7 adapter-pg 驱动)                                 |

## Requirements Status

- ✅ 认证与权限（JWT 双令牌 + RBAC + 47 条权限）
- ✅ 基础数据（商品/客户/供应商/仓库/分类 CRUD）
- ✅ 单据系统（13 种单据类型 + 状态机 + 审核 + 作废回滚）
- ✅ 库存管理（统一最小单位记账 + 预警 + 调整）
- ✅ 成本核算（移动加权平均法）
- ✅ 收付款（创建/确认/作废 + 关联单据已付金额更新/回滚）
- ✅ 对账管理（客户/供应商汇总 + 明细）
- ✅ 报表（销售/采购/库存/财务）
- ✅ 经营看板（7 天趋势 + 环比增长）
- ✅ 通知系统（未读计数 + 标记已读）
- ✅ 审计日志（自动记录拦截器）
- ✅ 系统配置（公司信息 + 编号规则）
- ✅ Web UI/UX 重构（shadcn-vue + Tailwind 4 + 32 页面升级）
- ✅ DTO 验证补充（8 新 DTO + 9 控制器绑定 + ValidationPipe）
- ✅ 打印模板（usePrint + BillPrintDialog + 12 单据页集成）
- ✅ 数据导出（useExport + xlsx + 21 页面导出按钮）
- ⬜ 浏览器端全流程验证（Phase 8.5，最优先）
- ⬜ BillForm 重构（shadcn 组件 + vxe-table 可编辑明细，Phase 8.6）
- ⬜ 前端优化 + 测试补充（Phase 8.7）
- ⏸️ 老系统数据迁移（搁置）
- ⬜ 微信小程序（搁置）
- ⬜ AI 辅助功能

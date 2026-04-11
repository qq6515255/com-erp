# Dream-CRM Roadmap

## Milestone 1: MVP 核心功能

### Phase 1: 基础骨架 ✅

- [x] Monorepo 搭建 (Turborepo + pnpm workspaces)
- [x] 数据库 Schema 设计 (Prisma 7 + PostgreSQL 17)
- [x] 后端基础设施 (异常过滤器/响应拦截器/审计拦截器/权限守卫)
- [x] 前端基础设施 (Vite + Vue Router + Pinia + Axios + 主题系统)
- [x] 认证系统 (JWT 双令牌 + RBAC)

### Phase 2: 核心业务模块 ✅

- [x] 商品管理 (CRUD + 分类 + 拼音/条码搜索)
- [x] 客户/供应商管理
- [x] 仓库管理
- [x] 单据系统 (13 种类型 + 状态机 + 审核触发库存)
- [x] 成本核算 (移动加权平均法)
- [x] 库存管理 (查询/汇总/流水/预警/调整)

### Phase 3: 财务与报表 ✅

- [x] 收付款 (创建/确认/作废)
- [x] 对账管理
- [x] 报表 (销售/采购/库存/财务)
- [x] 经营看板
- [x] 通知系统
- [x] 审计日志
- [x] 系统配置

### Phase 4: 前后端联调 ✅

- [x] 后端服务稳定启动（shared ES modules 修复）
- [x] 登录 API 测试通过（admin/admin123）
- [x] 前端 Vite 服务启动
- [x] 响应拦截器统一解包策略
- [x] Token 刷新流程修复（刷新锁 + 请求排队）
- [x] 路由守卫修复（fetchUserInfo 恢复权限）
- [x] shared 包 CJS/ESM 兼容性
- [x] 后端所有只读 API 验证通过

### Phase 5: Web UI/UX 重构 ✅ (2026-04-11 完成)

- [x] shadcn-vue 初始化（reka base + vega style + slate color）
- [x] TailwindCSS 4 主题系统（oklch 色彩 + @theme inline）
- [x] lucide-vue-next 图标替换（全部 emoji → SVG 图标）
- [x] shadcn 组件库搭建（button/input/label/card/dialog/alert-dialog/select/badge/table 等 20+ 组件）
- [x] DefaultLayout 重构（Sidebar + DropdownMenu + 通知 Popover）
- [x] vue-sonner 替代 alert()
- [x] AlertDialog 替代 confirm()
- [x] 32 个页面全部重构为 shadcn 组件
- [x] 暗色模式支持（oklch 色彩变量）

### Phase 6: DTO 验证补充 ✅ (2026-04-11 完成)

- [x] auth/dto — LoginDto, RefreshTokenDto
- [x] role/dto — CreateRoleDto, UpdateRoleDto
- [x] product/dto/category.dto — CreateCategoryDto, UpdateCategoryDto
- [x] warehouse/dto — CreateWarehouseDto, UpdateWarehouseDto
- [x] inventory/dto — InventoryAdjustDto
- [x] system-config/dto — UpsertConfigDto, UpdateCompanyDto, UpdateBillNoRuleDto
- [x] payment/dto/confirm-payment.dto — ConfirmPaymentDto
- [x] bill/dto/cancel-bill.dto — CancelBillDto
- [x] 9 个控制器绑定 DTO（auth/role/product/customer/supplier/warehouse/inventory/payment/system-config）
- [x] 全局 ValidationPipe 启用（whitelist + forbidNonWhitelisted + transform）

### Phase 7: 打印模板 ✅ (2026-04-11 完成)

- [x] usePrint composable（printElement/printPage/formatAmount/formatPrintDate）
- [x] print.css 打印样式（@media print，隐藏侧边栏，A4 排版）
- [x] BillPrintView 通用打印视图组件（公司头 + 单据信息 + 明细表格 + 金额）
- [x] BillPrintDialog 打印预览对话框
- [x] 12 个单据列表页集成打印按钮

### Phase 8: 数据导出 ✅ (2026-04-11 完成)

- [x] useExport composable（exportToFile + formatters + exportColumns）
- [x] xlsx (SheetJS) 前端 Excel 导出
- [x] 预定义导出列：product/customer/supplier/warehouse/bill/payment/inventory
- [x] 报表导出列：salesReport/inventoryReport/financeReport
- [x] 21 个列表/报表页集成导出按钮（Download 图标 + Excel 导出）
- [x] CSV 导出格式支持（format 参数切换）

---

### Phase 8.5: 浏览器端全流程验证 🔵 进行中

- [ ] 启动后端 + 前端 dev server
- [ ] 登录流程验证（admin/admin123）
- [ ] 基础数据 CRUD 验证（商品/客户/供应商/仓库/分类）
- [ ] 单据创建→提交→审核→打印全链路
- [ ] 收付款 创建→确认→作废
- [ ] 库存查询 + 调整 + 预警
- [ ] 报表数据渲染
- [ ] 退出登录 + Token 刷新
- [ ] 修复验证中发现的所有 bug

### Phase 8.6: BillForm 重构 + vxe-table 集成 🔲 待开始

- [ ] BillForm 用 shadcn 组件重写（表单布局/字段分组/弹窗选择）
- [ ] vxe-table 集成（可编辑明细行：商品选择/数量/单价/金额/税率）
- [ ] 明细行自动计算（行金额、税额、合计）
- [ ] 13 种单据类型适配

### Phase 8.7: 优化 & 补强 🔲 待开始

- [ ] 前端 chunk 拆分（懒加载 + 代码分割）
- [ ] 关键 Service 单元测试（≥80% 覆盖率）
- [ ] Redis 缓存集成
- [ ] Swagger API 文档

---

### ~~Phase 小程序~~ ⏸️ 搁置

- [ ] Taro 4 + Vue 3 小程序脚手架
- [ ] 核心页面移植
- [ ] 微信登录对接

### Phase 9: 数据迁移 ⏸️ 搁置

- [ ] 老系统数据分析 (53 张表)
- [ ] 客户/供应商编码原样保留
- [ ] 库存脏数据剔除
- [ ] 历史单据迁移脚本

### Phase 10: AI 与高级功能 🔲 待开始

- [ ] AI 辅助（智能推荐/自动分类）
- [ ] 高级报表（利润分析/趋势预测）
- [ ] 消息推送（WebSocket/邮件/微信模板消息）
- [ ] 多仓库调拨

---

## 后续待办（Phase 5-8 后遗留）

### 前端优化

- [ ] BillForm 通用单据创建/编辑页重构（当前仍为原始 HTML）
- [ ] vxe-table 可编辑表格集成（单据明细行编辑）
- [ ] 前端 main chunk 体积优化（当前 ~710KB）
- [ ] 前后端全流程浏览器端验证

### 后端补充

- [ ] 测试补充（Service 层 ≥80% 覆盖率）
- [ ] Redis 缓存集成（当前未使用）
- [ ] API 接口文档（Swagger/OpenAPI）

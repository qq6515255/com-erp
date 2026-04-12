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

### Phase 8.6: BillForm 重构 + vxe-table 集成 🔵 进行中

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

## Phase 9: 核心功能补强 🔲 待开始

> **目标**：补齐与市面云销存产品的核心功能差距

### 9.1 打印模板管理

- [ ] print_template 表设计 + CRUD API
- [ ] 模板可视化设计器（字段拖拽排序、显示/隐藏、宽度调整）
- [ ] 多模板切换（销售单/送货单/退货单不同模板）
- [ ] 公司 Logo 上传
- [ ] 自定义打印纸张（A4/A5/三联单/自定义尺寸）
- [ ] **套打功能**（针式打印机三联单定位打印）
- [ ] 打印预览缩放

### 9.2 表格高级功能

- [ ] 列筛选（显示/隐藏）+ 配置持久化
- [ ] 列宽拖拽调整
- [ ] 列顺序拖拽
- [ ] 列固定（左/右冻结）
- [ ] 高级筛选（多条件组合 Popover）
- [ ] 筛选条件保存（常用筛选）
- [ ] 列合计/小计行
- [ ] 表格密度切换（紧凑/标准/宽松）
- [ ] 行斑马纹

### 9.3 数据导入

- [ ] Excel 批量导入商品
- [ ] 导入预览 + 错误标注（vxe-table）
- [ ] 导入模板下载
- [ ] 客户/供应商批量导入
- [ ] 期初库存导入
- [ ] 导入日志记录

---

## Phase 10: 单据增强 🔲 待开始

> **目标**：完善单据业务流程

### 10.1 单据关联与复制

- [ ] 单据复制（销售单→送货单→出库单）
- [ ] 单据引用链（订单→送货单→收款单）
- [ ] 红冲（反审核）功能
- [ ] 单据变更记录追踪

### 10.2 批量操作

- [ ] 批量审核
- [ ] 批量打印
- [ ] 批量导出
- [ ] 批量删除（草稿状态）

### 10.3 单据体验优化

- [ ] 草稿自动保存（防数据丢失）
- [ ] 单据附件上传（合同/照片）
- [ ] 单据备注富文本

---

## Phase 11: 价格体系 🔲 待开始

> **目标**：支持制造业多价格场景

### 11.1 多价格体系

- [ ] 商品多价格字段（零售价/批发价/VIP价/成本价）
- [ ] 价格类型管理
- [ ] 开单时价格类型选择

### 11.2 客户专属价

- [ ] 客户专属价表设计
- [ ] 非标报价管理
- [ ] 开单自动匹配客户价

### 11.3 价格管理

- [ ] 价格历史记录
- [ ] 价格批量调整
- [ ] 价格变动日志

---

## Phase 12: 库存增强（制造业） 🔲 待开始

> **目标**：满足制造业库存管理需求

### 12.1 批次管理

- [ ] 批次号字段 + 批次库存表
- [ ] 生产日期 + 保质期管理
- [ ] 先进先出/后进先出策略
- [ ] 保质期预警

### 12.2 序列号管理

- [ ] 序列号字段 + 序列号追踪
- [ ] 序列号入库/出库
- [ ] 序列号查询

### 12.3 条码扫描

- [ ] 扫码开单（扫码枪/摄像头）
- [ ] 扫码盘点
- [ ] 商品条码打印

### 12.4 库位管理

- [ ] 仓库分区/货架管理
- [ ] 库位编码
- [ ] 库位库存查询

---

## Phase 13: 报表增强 🔲 待开始

> **目标**：提升报表分析能力（优先级较低）

### 13.1 图表可视化

- [ ] ECharts 集成
- [ ] 销售趋势图
- [ ] 库存分布图
- [ ] 收付款统计图

### 13.2 报表功能

- [ ] 报表钻取（汇总→明细→单据）
- [ ] 同比/环比分析
- [ ] 报表导出 PDF
- [ ] 报表缓存优化

---

## Phase 14: 用户体验优化 🔲 待开始

### 14.1 操作效率

- [ ] 全局快捷键（Ctrl+S 保存、F2 编辑）
- [ ] 多标签页（多页面同时打开）
- [ ] 最近访问记录
- [ ] 收藏夹/书签

### 14.2 移动端适配

- [ ] 响应式布局优化
- [ ] 移动端表格适配
- [ ] 移动端表单优化

### 14.3 新手引导

- [ ] 操作引导 Tour
- [ ] 功能提示 Tooltip
- [ ] 帮助文档集成

---

### ~~Phase 小程序~~ ⏸️ 搁置

- [ ] Taro 4 + Vue 3 小程序脚手架
- [ ] 核心页面移植
- [ ] 微信登录对接

### Phase 15: 数据迁移 ⏸️ 搁置

- [ ] 老系统数据分析 (53 张表)
- [ ] 客户/供应商编码原样保留
- [ ] 库存脏数据剔除
- [ ] 历史单据迁移脚本

### Phase 16: AI 与高级功能 🔲 远期规划

- [ ] AI 辅助（智能推荐/自动分类）
- [ ] 高级报表（利润分析/趋势预测）
- [ ] 消息推送（WebSocket/邮件/微信）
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

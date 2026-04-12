# GSD State — Dream-CRM

## Current Position

- **Phase**: Phase 5-8 已完成，进入 Phase 8.5 浏览器端全流程验证
- **Status**: 所有代码已写完，但从未在浏览器中端到端跑通过。项目尚未"活起来"
- **Updated**: 2026-04-13
- **日常开发工具**: WorkBuddy + Claude Code
- **旧系统迁移**: ⏸️ 搁置，暂无切换 deadline
- **目标客户**: 制造业（需批次管理、序列号、套打）

## Key Decisions

- Prisma 7 不支持 schema.prisma 中 `url = env()`，改用 prisma.config.ts
- PrismaClient 用 @prisma/adapter-pg + pg 驱动初始化（非 datasourceUrl）
- .env 必须为 UTF-8 无 BOM（UTF-16 LE 会导致解析失败）
- Server tsconfig 独立配置（不继承 base，因 NestJS 需 CommonJS + Node resolution）
- shared 包输出 CJS 格式（后端 require 需要），Vite 通过 optimizeDeps + commonjsOptions 处理 CJS→ESM 转换
- 小程序端暂时搁置，优先 Web 端完善
- UI 基于 shadcn-vue + TailwindCSS 4（oklch 色彩系统）
- 打印使用 window.print() + CSS @media print 方案
- 导出使用前端 xlsx (SheetJS) 方案
- **套打功能**：需支持针式打印机三联单定位打印
- **多价格体系**：零售价/批发价/VIP价 + 客户专属价

## Completed Phases

### Phase 5: Web UI/UX 重构 ✅ (2026-04-11)

- shadcn-vue 初始化 + 20+ 组件安装
- TailwindCSS 4 主题系统（oklch + @theme inline）
- 32 个页面全部用 shadcn 组件重构
- lucide-vue-next 图标替换所有 emoji
- vue-sonner toast 替代 alert()
- AlertDialog 替代 confirm()

### Phase 6: DTO 验证补充 ✅ (2026-04-11)

- 8 个新 DTO 文件创建
- 9 个控制器绑定 DTO
- ValidationPipe 全局启用
- 0 处 `@Body() body: any` 残留

### Phase 7: 打印模板 ✅ (2026-04-11)

- usePrint composable + print.css
- BillPrintView/BillPrintDialog 组件
- 12 个单据列表页集成打印

### Phase 8: 数据导出 ✅ (2026-04-11)

- useExport composable（xlsx + CSV）
- 21 个页面集成导出按钮
- 9 套预定义导出列配置

## Build Status

- 后端 NestJS 编译：0 错误 ✅
- 前端 Vite 构建：成功 ✅
- Prisma Client 生成：成功 ✅
- shared 包 CJS 编译：成功 ✅
- TypeScript 类型检查：0 错误 ✅

## Blockers/Concerns

- 前端 main chunk 710KB 过大（需代码分割优化）
- 前端登录流程还需要浏览器端实际验证
- BillForm.vue 尚未用 shadcn 组件重构
- vxe-table 可编辑表格未集成（单据明细行编辑依赖此功能）
- Redis 缓存未启用（后端已预留但未集成）
- **打印模板**：无自定义模板、无套打功能
- **表格功能**：无列筛选、无列宽拖拽、无高级筛选
- **价格体系**：无多价格、无客户专属价
- **批次管理**：制造业客户必需，尚未实现

## Next Actions

1. **Phase 8.5: 浏览器端全流程验证**（最优先，所有后续工作的前提）
   - 启动 dev server → 登录 → 基础 CRUD → 单据创建/审核 → 退出
   - 修复验证中发现的所有 bug
2. **Phase 8.6: BillForm 重构 + vxe-table 集成**（核心业务断链）
   - BillForm shadcn 组件重写
   - vxe-table 可编辑明细行
3. **Phase 8.7: 优化补强**（chunk 拆分 / 测试 / Redis / Swagger）
4. **Phase 9: 核心功能补强**（打印模板/表格功能/数据导入）
5. **Phase 10: 单据增强**（单据复制/关联/批量操作）
6. **Phase 11: 价格体系**（多价格/客户专属价）
7. **Phase 12: 库存增强**（批次管理/序列号/条码扫描）
8. ~~Phase 15 数据迁移~~ ⏸️ 搁置

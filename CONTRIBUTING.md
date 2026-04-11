# CONTRIBUTING.md — Dream-CRM 多团队协作规范

> 本文档确保多个 AI Agent（Claude Code、Cursor、Cline 等）和人类开发者可以无缝协作。

---

## 一、工作流原则

### 1.1 进入项目必读

1. **CLAUDE.md** — 项目入口，技术栈、关键约束、编码规范
2. **`.planning/STATE.md`** — 当前状态、进度、阻塞问题
3. **`.planning/ROADMAP.md`** — Phase 规划，了解全局进度

### 1.2 开始开发前

1. 读 STATE.md 了解当前进度和阻塞问题
2. 读相关模块的现有代码，理解当前实现方式
3. 确认你要做的任务不在别人的进行中（看 STATE.md 的 Next Actions）

### 1.3 完成开发后

1. **必须更新 STATE.md** — 记录你做了什么、改了哪些文件、发现了什么问题
2. **必须更新 ROADMAP.md** — 标记完成的任务项
3. **必须更新 PROJECT.md** — 如果需求状态发生变化
4. **必须更新 CLAUDE.md** — 如果发现了新的关键约束或踩坑记录
5. 运行 `pnpm build` 确保构建通过
6. 运行 `pnpm typecheck` 确保类型检查通过

---

## 二、代码规范

### 2.1 后端（NestJS）

- 模块结构：`module/controller/service/dto/`
- **禁止** `@Body() body: any`，必须绑定 DTO
- DTO 用 class-validator 装饰器
- 统一响应格式：`{ code: 0, message: 'success', data }`
- 权限控制：`@RequirePermission('xxx')` 装饰器

### 2.2 前端（Vue 3）

- Composition API + `<script setup lang="ts">`
- UI 组件：shadcn-vue（`@/components/ui/*`）
- 图标：lucide-vue-next
- 通知：vue-sonner（`toast.success()` / `toast.error()`）
- 确认：AlertDialog（禁止 `confirm()`）
- 表格只读：shadcn Table；可编辑：vxe-table
- 导出：useExport composable
- 打印：usePrint composable + BillPrintDialog

### 2.3 共享包（shared）

- 输出 CJS 格式（后端 NestJS 需要）
- 不设 `type: module`
- exports 同时提供 require 和 import 条件

---

## 三、Git 规范

### 3.1 分支策略

```
main (生产)
  └── develop (开发主分支)
        ├── feature/<模块>-<功能>
        ├── bugfix/<模块>-<问题>
        └── hotfix/<问题>
```

### 3.2 Commit 格式

```
<type>(<scope>): <subject>
```

- Type: `feat` / `fix` / `refactor` / `test` / `docs` / `chore` / `perf`
- Scope: `auth` | `user` | `bill` | `inventory` | `payment` | `report` | `api` | `ui`
- Subject: 中文描述，不超过 50 字符

### 3.3 示例

```
feat(bill): 添加销售退货单导出功能
fix(auth): 修复 JWT 刷新令牌验证失败
refactor(inventory): 优化移动加权平均成本计算
docs: 更新 CLAUDE.md 添加踩坑记录
```

---

## 四、文档更新规范

### 4.1 什么时候更新什么文件

| 场景                  | 更新文件                              |
| --------------------- | ------------------------------------- |
| 发现新的技术约束/踩坑 | CLAUDE.md（关键约束章节）             |
| 完成一个功能/修复     | STATE.md（Recent Work + Next Action） |
| 完成一个 Phase 的任务 | ROADMAP.md（标记完成）                |
| 需求状态变化          | PROJECT.md（Requirements Status）     |
| 新增编码规范          | CONTRIBUTING.md + CLAUDE.md           |
| 新增模块              | CLAUDE.md（编码规范章节）             |

### 4.2 文档格式要求

- 使用 Markdown 格式
- 时间戳格式：`YYYY-MM-DD`
- 状态标记：✅ 完成 / 🔧 进行中 / 🔲 待开始 / ⏸️ 搁置 / ❌ 取消
- 文件路径使用相对于项目根目录的相对路径

---

## 五、Agent 交接规范

### 5.1 交接清单

当开发任务从一个 Agent/开发者切换到另一个时，必须：

1. **更新 STATE.md** — 写清楚：
   - 当前在做什么
   - 做到哪一步了
   - 遇到了什么问题
   - 下一步该做什么
   - 涉及的文件列表

2. **更新 ROADMAP.md** — 标记已完成的子任务

3. **本地构建验证** — `pnpm build && pnpm typecheck`

4. **未完成的工作** — 在 STATE.md 中用 `🔧` 标记，说明完成度和剩余工作

### 5.2 信息密度原则

- 写文档时假设读者**完全不了解上下文**
- 每条决策都要写原因（不只是结论）
- 踩坑记录要写：现象 → 原因 → 解决方案
- 代码变更要写：改了什么 → 为什么改 → 影响范围

---

## 六、禁止事项

1. ❌ 不允许更换技术栈（已确认的选型见 CLAUDE.md）
2. ❌ 不允许引入 CLAUDE.md 未列出的新依赖（需先讨论）
3. ❌ 不允许删除或修改 Prisma schema 中的现有字段（除非有迁移脚本）
4. ❌ 不允许跳过文档更新直接提交代码
5. ❌ 不允许使用 `@Body() body: any`（必须绑定 DTO）
6. ❌ 不允许在 UI 中使用 emoji 做图标（用 lucide-vue-next）
7. ❌ 不允许使用 `alert()` / `confirm()` / `prompt()`（用 shadcn 组件）
8. ❌ 不允许硬编码颜色值（用 CSS 变量 / Tailwind 类名）

---

## 七、快速参考

```bash
# 启动开发
pnpm dev

# 数据库
pnpm db:generate && pnpm db:migrate && pnpm db:seed

# 构建检查
pnpm build && pnpm typecheck

# 测试
pnpm test

# 种子数据账号
# admin / admin123
```

---

> 本文件和 CLAUDE.md 共同构成项目的"开发宪法"。任何 Agent 或开发者都必须遵守。

# CLAUDE.md — Web 前端 (apps/web)

> 本文件是 Web 前端模块的 AI Agent 指南。开始前端开发前必读。

## 技术栈

- **Vue 3.5** + `<script setup lang="ts">`
- **Vite 6** 构建
- **TailwindCSS 4**（CSS-first config，`@theme inline` 块，不是 tailwind.config.js）
- **shadcn-vue**（reka-ui base，vega style，slate color）
- **Pinia 3** 状态管理
- **lucide-vue-next** 图标
- **vue-sonner** 通知
- **vxe-table 4.18** 可编辑表格（尚未集成，待 BillForm 重构时使用）

## 目录结构

```
apps/web/src/
├── main.ts              # 入口
├── App.vue              # 根组件（TooltipProvider + Toaster）
├── router/              # 路由 + 守卫
├── stores/              # Pinia stores（auth/app/permission/notification）
├── api/                 # API 请求层（index.ts 统一导出）
├── composables/         # 组合式函数
│   ├── useTable.ts      # 分页列表通用逻辑
│   ├── useConfirm.ts    # 确认对话框
│   ├── usePermission.ts # 权限检查
│   ├── usePrint.ts      # 打印功能
│   └── useExport.ts     # Excel/CSV 导出
├── components/
│   ├── ui/              # shadcn-vue 组件（自动生成，勿手动修改）
│   └── bill/            # 单据相关组件（BillPrintView/BillPrintDialog）
├── views/               # 页面（按模块分目录）
├── layouts/             # 布局（DefaultLayout）
├── styles/
│   ├── globals.css      # 全局样式 + Tailwind 主题变量
│   └── print.css        # 打印样式
└── lib/
    └── utils.ts         # cn() 工具函数
```

## 编码规范

### 组件使用

- **按钮**: `import { Button } from '@/components/ui/button'`
- **输入框**: `import { Input } from '@/components/ui/input'`
- **表格**: `import { Table, TableBody, ... } from '@/components/ui/table'`
- **对话框**: `import { Dialog, DialogContent, ... } from '@/components/ui/dialog'`
- **确认**: `import { AlertDialog, ... } from '@/components/ui/alert-dialog'`
- **图标**: `import { Plus, Download, Printer } from 'lucide-vue-next'`
- **通知**: `import { toast } from 'vue-sonner'`

### API 调用

- 从 `@/api` 统一导入：`import { productApi, billApi } from '@/api'`
- 响应已自动解包到业务数据层，直接用 `res`（不需要 `res.data || res`）
- useTable composable：`const table = useTable({ fetchData: productApi.list })`

### 导出功能

```ts
import { exportToFile, exportColumns } from '@/composables/useExport'
// 使用预定义列
exportToFile({ filename: '商品列表', columns: exportColumns.product, data: list })
// 自定义列
exportToFile({
  filename: 'xxx',
  columns: [{ key: 'name', header: '名称' }],
  data: list,
  format: 'csv',
})
```

### 列表页标准模式

```
搜索栏（Input + Select + 搜索/重置按钮 + 导出按钮 + 新建按钮）
↓
shadcn Table（数据展示 + 操作按钮）
↓
分页（上一页/页码/下一页）
↓
Dialog（编辑弹窗）
↓
AlertDialog（删除/操作确认）
```

## 已知问题

- BillForm.vue 尚未用 shadcn 重构（仍是原始 HTML）
- vxe-table 全局注册但未在业务页面使用
- main chunk ~710KB 过大（需代码分割）

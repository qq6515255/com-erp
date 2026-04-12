# Dream-CRM 设计规范（Design System）

> **版本**：v1.0  
> **更新日期**：2026-04-11  
> **适用范围**：Dream-CRM 云销存系统 Web 端全部页面  
> **技术栈**：Vue 3 + Tailwind CSS 4 + shadcn-vue + lucide-vue-next

---

## 目录

1. [设计理念](#1-设计理念)
2. [色彩体系](#2-色彩体系)
3. [排版规范](#3-排版规范)
4. [间距与布局](#4-间距与布局)
5. [圆角与阴影](#5-圆角与阴影)
6. [图标规范](#6-图标规范)
7. [组件规范](#7-组件规范)
8. [页面模板](#8-页面模板)
9. [交互规范](#9-交互规范)
10. [暗色模式](#10-暗色模式)
11. [反模式清单](#11-反模式清单)
12. [迁移指南](#12-迁移指南)

---

## 1. 设计理念

Dream-CRM 是面向中小型包装贸易企业的 ERP 系统，用户群体为仓库管理员、业务员、财务人员。设计原则：

| 原则         | 说明                                                         |
| ------------ | ------------------------------------------------------------ |
| **效率优先** | 信息密度适中，操作路径最短，减少点击次数                     |
| **专业可信** | 克制配色、清晰层级、严谨数据展示                             |
| **一致性**   | 所有页面使用相同的组件、间距、色彩、交互模式                 |
| **渐进增强** | shadcn-vue 组件优先，Tailwind 工具类补充，杜绝原生 HTML 元素 |
| **暗色兼容** | 所有设计必须同时适配 Light / Dark 模式                       |

**风格关键词**：Professional SaaS Dashboard — 简洁、功能导向、数据密集

---

## 2. 色彩体系

### 2.1 语义色（shadcn-vue CSS 变量）

项目已有完整的 oklch CSS 变量体系，**直接使用 Tailwind 语义类名**，禁止 `var(--color-*)` 写法。

| 语义                   | Tailwind 类                           | 用途                |
| ---------------------- | ------------------------------------- | ------------------- |
| `--background`         | `bg-background`                       | 页面底色            |
| `--foreground`         | `text-foreground`                     | 主文本色            |
| `--card`               | `bg-card`                             | 卡片容器            |
| `--card-foreground`    | `text-card-foreground`                | 卡片文本            |
| `--primary`            | `bg-primary` / `text-primary`         | 主操作/品牌色       |
| `--primary-foreground` | `text-primary-foreground`             | 主操作上文本        |
| `--secondary`          | `bg-secondary`                        | 次要背景            |
| `--muted`              | `bg-muted`                            | 弱化背景            |
| `--muted-foreground`   | `text-muted-foreground`               | 辅助文本            |
| `--accent`             | `bg-accent`                           | 强调背景            |
| `--destructive`        | `bg-destructive` / `text-destructive` | 危险/删除           |
| `--border`             | `border-border`                       | 边框                |
| `--ring`               | `ring-ring`                           | 焦点环              |
| `--success`            | `bg-success` / `text-success`         | 成功/确认（自定义） |
| `--warning`            | `bg-warning` / `text-warning`         | 警告/提醒（自定义） |

### 2.2 业务扩展色

除 shadcn 标准语义色外，系统新增两个业务色：

| 色名 | CSS 变量    | Tailwind 类                   | 用途                         |
| ---- | ----------- | ----------------------------- | ---------------------------- |
| 成功 | `--success` | `bg-success` / `text-success` | 审核通过、库存正常、收款确认 |
| 警告 | `--warning` | `bg-warning` / `text-warning` | 库存预警、待处理、即将到期   |

### 2.3 单据状态色映射

| 状态             | Badge variant           | 说明             |
| ---------------- | ----------------------- | ---------------- |
| 草稿 DRAFT       | `variant="secondary"`   | 灰色，不突出     |
| 已提交 SUBMITTED | `variant="outline"`     | 描边，待处理感   |
| 已审核 APPROVED  | `variant="default"`     | 主色填充，已完成 |
| 已作废 CANCELLED | `variant="destructive"` | 红色，警示       |
| 已确认 CONFIRMED | `variant="default"`     | 主色填充         |

### 2.4 金融色规范

遵循中国市场惯例：

- **涨/收入/正数** → 红色（`text-red-600` / dark: `text-red-400`）
- **跌/支出/负数** → 绿色（`text-green-600` / dark: `text-green-400`）
- **中性/零值** → `text-muted-foreground`

**禁止**使用国际市场红绿含义（红=跌/绿=涨）。

---

## 3. 排版规范

### 3.1 字体

```
font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
```

- **主字体**：Inter（Google Fonts CDN 加载）
- **回退字体**：系统字体栈
- **等宽字体**：`font-mono`（用于编码、金额、数量等数字）

### 3.2 字号层级

| 层级     | Tailwind 类                                 | 字号 | 字重 | 场景             |
| -------- | ------------------------------------------- | ---- | ---- | ---------------- |
| 页面标题 | `text-xl font-semibold`                     | 20px | 600  | 页面顶部 `<h1>`  |
| 区域标题 | `text-base font-medium`                     | 16px | 500  | 卡片内 `<h2>`    |
| 卡片标题 | `text-sm font-medium text-muted-foreground` | 14px | 500  | 统计卡片标题     |
| 正文     | `text-sm`                                   | 14px | 400  | 表格、表单、描述 |
| 辅助文字 | `text-xs text-muted-foreground`             | 12px | 400  | 时间、提示、备注 |
| 大数字   | `text-2xl font-bold`                        | 24px | 700  | 看板统计值       |
| 金额     | `text-sm font-mono`                         | 14px | 400  | 表格中金额列     |

### 3.3 行高

| 类别 | Tailwind          | 值    |
| ---- | ----------------- | ----- |
| 正文 | `leading-normal`  | 1.5   |
| 紧凑 | `leading-tight`   | 1.25  |
| 宽松 | `leading-relaxed` | 1.625 |

**默认**：body 已设 `line-height: 1.5`，通常无需额外指定。

---

## 4. 间距与布局

### 4.1 页面结构

```
SidebarProvider
├── Sidebar (collapsible="icon", 带右侧 border-r)
│   ├── SidebarHeader — Logo + 系统名
│   ├── SidebarContent — 8个 SidebarGroup
│   ├── SidebarFooter — 用户头像 + 菜单
│   └── SidebarRail — 折叠调节条
│
└── SidebarInset
    ├── Header (h-14, border-b, px-6)
    │   ├── SidebarTrigger + Separator + 页面标题
    │   └── 主题切换 + 通知铃铛
    │
    └── Main (flex-1, overflow-y-auto, p-6)
        └── <router-view />
```

### 4.2 间距 Token

| 场景           | Tailwind 类                       | 值   |
| -------------- | --------------------------------- | ---- |
| 页面内区域间距 | `space-y-6`                       | 24px |
| 卡片内间距     | `p-6`                             | 24px |
| 表单项间距     | `space-y-4`                       | 16px |
| 表单行内双列   | `grid grid-cols-2 gap-4`          | 16px |
| 表单行内四列   | `grid grid-cols-4 gap-4`          | 16px |
| 搜索栏按钮间距 | `gap-2`                           | 8px  |
| 操作按钮组     | `gap-1`                           | 4px  |
| 卡片头部底间距 | `pb-2`                            | 8px  |
| 分页区上下间距 | `space-y-4`（含搜索栏+表格+分页） | —    |

### 4.3 内容最大宽度

| 页面类型            | 最大宽度            |
| ------------------- | ------------------- |
| 列表页              | 无限制（100% 宽）   |
| 表单页（新建/编辑） | `max-w-3xl mx-auto` |
| 单据表单页          | `max-w-5xl`         |
| 登录页              | `max-w-md`          |

---

## 5. 圆角与阴影

### 5.1 圆角

| 组件         | Tailwind 类                   | 值                                       |
| ------------ | ----------------------------- | ---------------------------------------- |
| 卡片/面板    | `rounded-lg`                  | 8px（`var(--radius)` = 0.625rem ≈ 10px） |
| 表格容器     | `rounded-lg border`           | 8px                                      |
| 输入框       | `rounded-md`（shadcn 内置）   | 6px                                      |
| 按钮         | `rounded-md`（shadcn 内置）   | 6px                                      |
| Badge        | `rounded-full`（shadcn 内置） | 全圆                                     |
| Dialog       | `rounded-lg`（shadcn 内置）   | 8px                                      |
| 快捷操作卡片 | `rounded-xl`                  | 12px                                     |

### 5.2 阴影

| 层级     | Tailwind 类                | 场景                       |
| -------- | -------------------------- | -------------------------- |
| 无阴影   | —                          | 卡片（用 border 区分边界） |
| 微阴影   | `shadow-xs`                | 按钮 outline variant       |
| 弹层阴影 | shadcn Dialog/Popover 内置 | 弹窗/下拉                  |

**原则**：卡片用 `border` 而非 `shadow`，弹层组件用 shadcn 自带阴影。

---

## 6. 图标规范

### 6.1 图标库

**唯一图标源**：`lucide-vue-next`

**禁止**：

- ❌ 使用 emoji 作为图标（🚀 ⚙️ 📦 等）
- ❌ 使用其他图标库（Font Awesome、Material Icons）
- ❌ 使用图片作为图标

### 6.2 图标尺寸

| 场景       | Tailwind 类                               | 尺寸 |
| ---------- | ----------------------------------------- | ---- |
| 侧边栏菜单 | `size-4`（shadcn SidebarMenuButton 内置） | 16px |
| 按钮内图标 | `h-4 w-4`                                 | 16px |
| 统计卡片   | `h-4 w-4`                                 | 16px |
| 空状态     | `h-12 w-12`                               | 48px |

### 6.3 图标颜色

- 跟随文本色：`text-muted-foreground`（默认）
- 强调图标：`text-primary`
- 危险图标：`text-destructive`
- 成功图标：`text-success`

### 6.4 页面图标映射（侧边栏）

| 模块       | 图标     | lucide 组件                             |
| ---------- | -------- | --------------------------------------- |
| 经营看板   | 仪表盘   | `LayoutDashboard`                       |
| 商品管理   | 立方体   | `Box`                                   |
| 商品分类   | 标签     | `Tag`                                   |
| 客户管理   | 用户组   | `Users`                                 |
| 供应商管理 | 建筑     | `Building2`                             |
| 仓库管理   | 仓库     | `Warehouse`                             |
| 库存查询   | 剪贴板   | `ClipboardList`                         |
| 库存预警   | 三角警示 | `AlertTriangle`                         |
| 送货单     | 卡车     | `Truck`                                 |
| 采购订单   | 文件下载 | `FileDown`                              |
| 销售订单   | 文件上传 | `FileUp`                                |
| 报价单     | 文件     | `FileText`                              |
| 退货       | 循环     | `RotateCcw`                             |
| 入仓       | 下箭头   | `ArrowDownToLine`                       |
| 出仓       | 上箭头   | `ArrowUpFromLine`                       |
| 报溢       | 加圈     | `PlusCircle`                            |
| 报损       | 减圈     | `MinusCircle`                           |
| 组装       | 扳手     | `Wrench`                                |
| 收付款     | 钞票     | `Banknote`                              |
| 对账       | 收据     | `Receipt`                               |
| 报表       | 图表     | `BarChart3` / `TrendingUp` / `PieChart` |
| 用户管理   | 用户齿轮 | `UserCog`                               |
| 角色管理   | 盾牌     | `ShieldCheck`                           |
| 操作日志   | 卷轴     | `ScrollText`                            |
| 系统配置   | 齿轮     | `Cog`                                   |

---

## 7. 组件规范

### 7.1 组件优先级

**强制使用 shadcn-vue 组件**，禁止用原生 HTML 元素替代：

| 场景     | ✅ 正确                             | ❌ 错误               |
| -------- | ----------------------------------- | --------------------- |
| 按钮     | `<Button>`                          | `<button>`            |
| 输入框   | `<Input>`                           | `<input>`             |
| 选择器   | `<Select><SelectTrigger>...`        | `<select>`            |
| 文本域   | `<Textarea>`                        | `<textarea>`          |
| 表格     | `<Table><TableHeader>...`           | `<table>`             |
| 对话框   | `<Dialog>`                          | 自定义 modal          |
| 确认弹窗 | `<AlertDialog>`                     | `confirm()`           |
| 提示消息 | `toast.success/error()`             | `alert()`             |
| 标签     | `<Badge>`                           | `<span class="...">`  |
| 标签页   | `<Tabs>`                            | 自定义 tab            |
| 日期选择 | `<Input type="date">` 或 DatePicker | `<input type="date">` |

### 7.2 Button 规范

| 场景                  | variant                            | size           | 示例                                                                       |
| --------------------- | ---------------------------------- | -------------- | -------------------------------------------------------------------------- |
| 主操作（新建/保存）   | `default`                          | `default`      | `<Button>新建商品</Button>`                                                |
| 次要操作（导出/重置） | `outline`                          | `sm`           | `<Button variant="outline" size="sm">导出</Button>`                        |
| 危险操作（删除/作废） | `ghost` + `text-destructive`       | `sm`           | `<Button variant="ghost" size="sm" class="text-destructive">删除</Button>` |
| 确认危险操作          | `destructive`（AlertDialogAction） | `default`      | `<AlertDialogAction class="bg-destructive">删除</AlertDialogAction>`       |
| 图标按钮              | `ghost`                            | `icon`         | `<Button variant="ghost" size="icon"><Settings /></Button>`                |
| 带图标的按钮          | `default`/`outline`                | `default`/`sm` | `<Button><Plus class="mr-2 h-4 w-4" />新建</Button>`                       |

### 7.3 Input 规范

```vue
<!-- 基础输入 -->
<Input v-model="value" placeholder="请输入..." />

<!-- 搜索输入（带宽度限制） -->
<Input v-model="keyword" placeholder="搜索..." class="w-64" @keyup.enter="handleSearch" />

<!-- 日期输入 -->
<Input v-model="date" type="date" />

<!-- 数字输入 -->
<Input v-model.number="amount" type="number" step="0.01" />
```

### 7.4 Select 规范

```vue
<Select v-model="value">
  <SelectTrigger>
    <SelectValue placeholder="请选择..." />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="option1">选项1</SelectItem>
    <SelectItem value="option2">选项2</SelectItem>
  </SelectContent>
</Select>
```

**注意**：所有 `<select>` 必须替换为 shadcn `Select` 组件。

### 7.5 Table 规范

```vue
<div class="rounded-lg border">
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>列标题</TableHead>
        <TableHead class="text-right">金额列</TableHead>
        <TableHead class="text-center">状态列</TableHead>
        <TableHead class="text-right">操作</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow v-for="item in list" :key="item.id">
        <TableCell class="font-mono">编码值</TableCell>
        <TableCell class="font-medium">名称值</TableCell>
        <TableCell class="text-right font-mono">¥1,000.00</TableCell>
        <TableCell class="text-center">
          <Badge :variant="statusVariant">{{ statusLabel }}</Badge>
        </TableCell>
        <TableCell class="text-right">
          <Button variant="ghost" size="sm">编辑</Button>
          <Button variant="ghost" size="sm" class="text-destructive">删除</Button>
        </TableCell>
      </TableRow>
      <!-- 空状态 -->
      <TableRow v-if="list.length === 0">
        <TableCell colspan="7" class="h-24 text-center text-muted-foreground">
          暂无数据
        </TableCell>
      </TableRow>
    </TableBody>
  </Table>
</div>
```

**列对齐规范**：

- 文本列：左对齐（默认）
- 编码列：左对齐 + `font-mono`
- 名称列：左对齐 + `font-medium`
- 金额列：右对齐 + `text-right font-mono`
- 状态列：居中 + `text-center` + Badge
- 操作列：右对齐 + `text-right`

### 7.6 Dialog 规范

**表单弹窗**（新建/编辑）：

```vue
<Dialog :open="showForm" @update:open="showForm = $event">
  <DialogContent class="sm:max-w-[500px]">
    <DialogHeader>
      <DialogTitle>新建XXX</DialogTitle>
    </DialogHeader>
    <form @submit.prevent="handleSave" class="space-y-4">
      <!-- 表单内容 -->
      <DialogFooter>
        <Button type="button" variant="outline" @click="showForm = false">取消</Button>
        <Button type="submit">保存</Button>
      </DialogFooter>
    </form>
  </DialogContent>
</Dialog>
```

**确认弹窗**（删除/作废/审核）：

```vue
<AlertDialog :open="dialogOpen" @update:open="dialogOpen = $event">
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>确认删除</AlertDialogTitle>
      <AlertDialogDescription>确定要删除XXX吗？此操作不可撤销。</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>取消</AlertDialogCancel>
      <AlertDialogAction @click="confirmAction" class="bg-destructive text-destructive-foreground hover:bg-destructive/90">
        删除
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

### 7.7 Badge 规范

| 用途               | variant       | 示例                                            |
| ------------------ | ------------- | ----------------------------------------------- |
| 状态-启用/已审核   | `default`     | `<Badge variant="default">启用</Badge>`         |
| 状态-草稿/停用     | `secondary`   | `<Badge variant="secondary">草稿</Badge>`       |
| 状态-已作废/危险   | `destructive` | `<Badge variant="destructive">已作废</Badge>`   |
| 状态-已提交/待处理 | `outline`     | `<Badge variant="outline">已提交</Badge>`       |
| 类型标签           | `outline`     | `<Badge variant="outline">收款</Badge>`         |
| 预警标记           | `destructive` | `<Badge variant="destructive">低于预警</Badge>` |

### 7.8 缺失组件优先级

以下组件需要新增安装，按优先级排列：

| 优先级 | 组件                                          | 用途                     | 状态                            |
| ------ | --------------------------------------------- | ------------------------ | ------------------------------- |
| 🔴 P0  | **Pagination**                                | 统一所有列表页的分页     | ✅ 已安装 + DataPagination 封装 |
| 🔴 P0  | **Form / FormField / FormItem / FormMessage** | 表单验证 + 错误提示      | 🔲 待安装                       |
| 🟡 P1  | **DatePicker / Calendar**                     | 单据日期选择             | 🔲 待安装                       |
| 🟡 P1  | **Combobox / Command**                        | 商品搜索选择（BillForm） | 🔲 待安装                       |
| 🟡 P1  | **Checkbox**                                  | 多选场景                 | 🔲 待安装                       |
| 🟢 P2  | **Switch**                                    | 状态切换（启用/停用）    | 🔲 待安装                       |
| 🟢 P2  | **Breadcrumb**                                | 面包屑导航               | 🔲 待安装                       |
| 🟢 P2  | **Progress**                                  | 进度展示                 | 🔲 待安装                       |
| 🟢 P2  | **Drawer**                                    | 移动端侧滑               | 🔲 待安装                       |

---

## 8. 页面模板

### 8.1 列表页模板

所有列表页（ProductList, CustomerList, DeliveryList 等）必须遵循以下结构：

```vue
<template>
  <div class="space-y-4">
    <!-- 1. 搜索栏 -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <Input v-model="keyword" placeholder="搜索..." class="w-64" @keyup.enter="handleSearch" />
        <!-- 可选：状态筛选 -->
        <Select v-model="statusFilter" @update:model-value="handleSearch">
          <SelectTrigger class="w-32">
            <SelectValue placeholder="全部状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">全部状态</SelectItem>
            <!-- 状态选项 -->
          </SelectContent>
        </Select>
        <Button @click="handleSearch" size="sm">搜索</Button>
        <Button @click="resetSearch" variant="outline" size="sm">重置</Button>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="outline" size="sm" @click="handleExport">
          <Download class="mr-2 h-4 w-4" />导出
        </Button>
        <Button @click="handleCreate"> <Plus class="mr-2 h-4 w-4" />新建XXX </Button>
      </div>
    </div>

    <!-- 2. 统计卡片（可选，如库存页） -->
    <div v-if="showSummary" class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card v-for="s in summary" :key="s.label">
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-muted-foreground">{{ s.label }}</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ s.value }}</div>
        </CardContent>
      </Card>
    </div>

    <!-- 3. 表格 -->
    <div class="rounded-lg border">
      <Table>
        <!-- 见 7.5 Table 规范 -->
      </Table>
    </div>

    <!-- 4. 分页 -->
    <div class="flex items-center justify-between text-sm">
      <span class="text-muted-foreground">共 {{ table.state.total }} 条</span>
      <!-- TODO: 替换为 Pagination 组件 -->
      <div class="flex items-center gap-1">
        <Button
          v-for="p in Math.min(table.state.totalPages, 10)"
          :key="p"
          @click="table.handlePageChange(p)"
          :variant="p === table.state.page ? 'default' : 'outline'"
          size="sm"
          class="h-8 w-8 p-0"
        >
          {{ p }}
        </Button>
      </div>
    </div>

    <!-- 5. 新建/编辑 Dialog -->
    <!-- 6. 确认 AlertDialog -->
  </div>
</template>
```

### 8.2 表单页模板

```vue
<template>
  <div class="max-w-3xl mx-auto space-y-6">
    <!-- 页面标题 -->
    <div class="flex items-center justify-between">
      <h1 class="text-xl font-semibold">{{ isEdit ? '编辑' : '新建' }}XXX</h1>
      <!-- 可选：操作按钮 -->
    </div>

    <!-- 表单卡片 -->
    <Card>
      <CardContent class="pt-6">
        <form @submit.prevent="handleSubmit" class="space-y-4">
          <!-- 两列布局 -->
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label for="field1">字段1 <span class="text-destructive">*</span></Label>
              <Input id="field1" v-model="form.field1" required />
            </div>
            <div class="space-y-2">
              <Label for="field2">字段2</Label>
              <Select v-model="form.field2">
                <SelectTrigger><SelectValue placeholder="请选择" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="a">选项A</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <!-- 单列布局 -->
          <div class="space-y-2">
            <Label for="notes">备注</Label>
            <Textarea id="notes" v-model="form.notes" rows="3" />
          </div>

          <!-- 底部操作栏 -->
          <div class="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" @click="goBack">取消</Button>
            <Button type="submit" :disabled="submitting">
              <Loader2 v-if="submitting" class="mr-2 h-4 w-4 animate-spin" />
              {{ submitting ? '提交中...' : '保存' }}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>
```

### 8.3 单据表单页模板（BillForm）

```vue
<template>
  <div class="max-w-5xl mx-auto space-y-6">
    <!-- 顶部标题栏 -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <Button variant="ghost" size="sm" @click="goBack">
          <ArrowLeft class="mr-1 h-4 w-4" />返回
        </Button>
        <h1 class="text-xl font-semibold">{{ isEdit ? '编辑' : '新建' }}{{ billTypeLabel }}</h1>
      </div>
      <div class="flex items-center gap-3">
        <Button variant="outline" @click="goBack">取消</Button>
        <Button @click="handleSave" :disabled="saving">
          <Loader2 v-if="saving" class="mr-2 h-4 w-4 animate-spin" />
          {{ saving ? '保存中...' : '保存草稿' }}
        </Button>
        <Button v-if="!isEdit" variant="default" @click="handleSaveAndSubmit" :disabled="saving">
          保存并提交
        </Button>
      </div>
    </div>

    <!-- 基本信息卡片 -->
    <Card>
      <CardHeader>
        <CardTitle>基本信息</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-4 gap-4">
          <!-- 表单字段，全部使用 shadcn 组件 -->
        </div>
      </CardContent>
    </Card>

    <!-- 商品明细卡片 -->
    <Card>
      <CardHeader class="flex flex-row items-center justify-between">
        <CardTitle>商品明细</CardTitle>
        <Button size="sm" @click="addItem"> <Plus class="mr-1 h-4 w-4" />添加商品 </Button>
      </CardHeader>
      <CardContent>
        <!-- 使用 vxe-table 或 shadcn Table 实现可编辑表格 -->
        <!-- 合计栏 -->
        <div class="flex justify-end pt-4 border-t mt-4">
          <!-- 合计信息 -->
        </div>
      </CardContent>
    </Card>

    <!-- 备注卡片 -->
    <Card>
      <CardHeader>
        <CardTitle>备注</CardTitle>
      </CardHeader>
      <CardContent>
        <Textarea v-model="form.notes" rows="3" placeholder="输入备注信息..." />
      </CardContent>
    </Card>
  </div>
</template>
```

### 8.4 Dashboard 模板

```vue
<template>
  <div class="space-y-6">
    <!-- 统计卡片行 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card v-for="card in statCards" :key="card.label">
        <CardHeader class="flex flex-row items-center justify-between pb-2">
          <CardTitle class="text-sm font-medium text-muted-foreground">{{ card.label }}</CardTitle>
          <component :is="card.icon" class="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ card.value }}</div>
          <p v-if="card.sub" class="text-xs text-muted-foreground mt-1">{{ card.sub }}</p>
        </CardContent>
      </Card>
    </div>

    <!-- 图表区域 -->
    <Card>
      <CardHeader>
        <CardTitle class="text-base">近7天销售趋势</CardTitle>
      </CardHeader>
      <CardContent>
        <!-- 图表内容 -->
      </CardContent>
    </Card>

    <!-- 快捷操作 -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <router-link
        v-for="action in quickActions"
        :key="action.path"
        :to="action.path"
        class="flex items-center gap-3 p-4 rounded-xl border bg-card hover:border-primary transition-colors cursor-pointer"
      >
        <component :is="action.icon" class="h-5 w-5 text-primary" />
        <div>
          <div class="font-medium">{{ action.title }}</div>
          <div class="text-xs text-muted-foreground">{{ action.desc }}</div>
        </div>
      </router-link>
    </div>
  </div>
</template>
```

---

## 9. 交互规范

### 9.1 反馈机制

| 场景          | 方式                   | 组件                                  |
| ------------- | ---------------------- | ------------------------------------- |
| 操作成功      | toast 提示             | `toast.success('操作成功')`           |
| 操作失败      | toast 提示             | `toast.error('操作失败')`             |
| 表单验证      | 内联错误               | `<FormMessage>` 或 `text-destructive` |
| 删除确认      | 确认对话框             | `<AlertDialog>`                       |
| 提交/审核确认 | 确认对话框             | `<AlertDialog>`                       |
| 加载中        | 按钮 loading + spinner | `<Loader2 class="animate-spin" />`    |
| 数据加载      | 骨架屏                 | `<Skeleton>`                          |

**禁止**：

- ❌ `alert()` — 使用 `toast` 或 `AlertDialog`
- ❌ `confirm()` — 使用 `AlertDialog`
- ❌ `prompt()` — 使用 `Dialog` + `Input`

### 9.2 过渡动画

| 类型     | Tailwind 类                      | 时长  | 场景               |
| -------- | -------------------------------- | ----- | ------------------ |
| 颜色过渡 | `transition-colors duration-200` | 200ms | hover 状态变化     |
| 通用过渡 | `transition-all duration-200`    | 200ms | 通用场景           |
| 弹窗动画 | shadcn 内置                      | 150ms | Dialog/AlertDialog |
| 侧边栏   | shadcn 内置                      | 200ms | 折叠/展开          |

**原则**：

- 动画时长 150-300ms
- 优先用 `transition-colors`，避免 `transition-all`（性能）
- 尊重 `prefers-reduced-motion`

### 9.3 焦点管理

- 所有可交互元素必须有可见焦点环（shadcn 组件已内置）
- `focus-visible:ring-2 focus-visible:ring-ring`
- Tab 顺序与视觉顺序一致
- 弹窗打开时焦点 trap 在弹窗内

### 9.4 加载状态

```vue
<!-- 按钮加载 -->
<Button :disabled="loading">
  <Loader2 v-if="loading" class="mr-2 h-4 w-4 animate-spin" />
  {{ loading ? '处理中...' : '提交' }}
</Button>

<!-- 表格加载骨架 -->
<template v-if="loading">
  <TableRow v-for="i in 5" :key="i">
    <TableCell v-for="j in 6" :key="j"><Skeleton class="h-4 w-full" /></TableCell>
  </TableRow>
</template>
```

### 9.5 空状态

```vue
<TableRow v-if="!loading && list.length === 0">
  <TableCell colspan="7" class="h-24 text-center text-muted-foreground">
    暂无数据
  </TableCell>
</TableRow>
```

---

## 10. 暗色模式

### 10.1 适配原则

- 所有颜色必须通过语义变量引用，禁止硬编码颜色值
- Light / Dark 主题变量已在 `globals.css` 中定义
- 通过 `@custom-variant dark (&:is(.dark *))` 启用 Tailwind `dark:` 变体

### 10.2 常见暗色适配问题

| 问题                           | 修复方式                                                                        |
| ------------------------------ | ------------------------------------------------------------------------------- |
| 透明度过低（light 模式看不见） | Light 模式用 `bg-white/80`，不用 `bg-white/10`                                  |
| 文字对比度不足                 | Light 模式正文用 `text-foreground`（≈ slate-900），不用 `text-muted-foreground` |
| 边框不可见                     | Light 用 `border-border`，不用 `border-white/10`                                |
| 自定义颜色不适配               | 在 `.dark {} 块中定义暗色变体                                                   |

### 10.3 主题切换

- 三态切换：`light` → `dark` → `system` → 循环
- 主题状态持久化到 `localStorage`
- `system` 模式跟随 `prefers-color-scheme`

---

## 11. 反模式清单

以下是在当前代码中发现的问题，**必须避免**：

### 11.1 ❌ 使用 `var(--color-*)` CSS 变量写法

```vue
<!-- ❌ 错误 — BillForm 中的写法 -->
<button class="bg-[var(--color-primary)] text-[var(--color-primary-foreground)]">
<div class="border-[var(--color-border)]">
<span class="text-[var(--color-muted-foreground)]">

<!-- ✅ 正确 — 使用 Tailwind 语义类 -->
<Button>保存</Button>
<div class="border-border">
<span class="text-muted-foreground">
```

### 11.2 ❌ 使用原生 HTML 元素替代 shadcn 组件

**截至 2026-04-12，以下原生元素已全部消除：**

- ✅ `<select>` → 全部替换为 `<Select>`（ProductForm 3处已修复）
- ✅ `<input type="checkbox">` → 全部替换为 `<Checkbox>`（RoleList 1处已修复）
- ✅ `<button>` → 全部替换为 `<Button>`（DataPagination 1处已修复）
- ✅ `ring-offset-background` → 全部消除（6处已修复）
- ✅ `text-green-600` → 统一为 `text-success`（13处已替换）
- ✅ 硬编码单位数据 → 改为 API 获取（ProductForm + InventoryList 已修复）

```vue
<!-- ❌ 错误 -->
<button @click="handle">按钮</button>
<input type="text" v-model="value" />
```

### 11.3 ❌ 使用 `alert()` / `confirm()` / `prompt()`

```vue
<!-- ❌ 错误 -->
alert('请选择客户') if (confirm('确定删除？')) { ... }

<!-- ✅ 正确 -->
toast.error('请选择客户') // 或使用 AlertDialog 组件
```

### 11.4 ❌ 引用不存在的 CSS 变量

```vue
<!-- ❌ 错误 — --color-primary-hover 不存在 -->
class="hover:bg-[var(--color-primary-hover)]"

<!-- ✅ 正确 — shadcn Button 内置 hover 状态 -->
<Button>保存草稿</Button>
<!-- 或使用 Tailwind opacity 修饰 -->
class="hover:bg-primary/90"
```

### 11.5 ❌ 使用 Tailwind v3 旧语法

```vue
<!-- ❌ 错误 — ring-offset-background 是 Tailwind v3 写法 -->
class="ring-offset-background focus-visible:ring-2 focus-visible:ring-ring"

<!-- ✅ 正确 — 使用 shadcn Select 组件，或 Tailwind v4 写法 -->
<Select v-model="value">...</Select>
```

### 11.6 ❌ 使用 emoji 作为图标

```vue
<!-- ❌ 错误 -->
<span>📦 商品</span>
<span>⚙️ 设置</span>

<!-- ✅ 正确 -->
<Package class="h-4 w-4" />
<Settings class="h-4 w-4" />
```

### 11.7 ❌ 硬编码单位数据

```vue
<!-- ❌ 错误 -->
const unitOptions = ref([ { id: 1, name: '个' }, { id: 2, name: '箱' }, ... ])

<!-- ✅ 正确 — 从后端 API 获取 -->
const unitOptions = ref([]) onMounted(async () => { const units = await unitApi.list()
unitOptions.value = units.list || [] })
```

---

## 12. 迁移指南

### 12.1 BillForm 重构优先级

BillForm.vue 已于 2026-04-12 完成重构，当前状态：

1. ✅ **替换所有 `var(--color-*)` 为 Tailwind 语义类**
2. ✅ **替换所有原生 `<button>` 为 `<Button>`**
3. ✅ **替换所有原生 `<input>` 为 `<Input>`**
4. ✅ **替换所有原生 `<select>` 为 `<Select>`**
5. ✅ **替换所有原生 `<textarea>` 为 `<Textarea>`**
6. ✅ **替换原生 `<table>` 为 shadcn `<Table>`**
7. ✅ **替换 `alert()` 为 `AlertDialog` + 内联验证**
8. ✅ **删除 `--color-primary-hover` 引用**
9. ✅ **使用 `<Card>` 替代手动拼装的圆角边框容器**
10. ✅ **消除硬编码单位数据**

**待完成**：

- [ ] vxe-table 可编辑明细行集成（提升大数据量下的编辑体验）
- [ ] Combobox 商品搜索选择（替代 Select 下拉）

### 12.2 ProductForm 修复 ✅ 已完成

1. ✅ 替换 3 处原生 `<select>` 为 shadcn `<Select>` 组件
2. ✅ 删除 `ring-offset-background` 旧语法
3. ✅ 消除硬编码单位数据，改为从 API 获取

### 12.3 全局统一分页 ✅ 已完成

1. ✅ 安装 shadcn-vue Pagination 组件
2. ✅ 创建通用分页组件 `src/components/common/DataPagination.vue`
3. ✅ 替换所有 18 个列表页的手动分页按钮

### 12.4 通用列表组件

10+ 个列表页代码高度重复，建议抽取通用列表组件：

```
src/components/common/
├── PageList.vue       — 通用列表页模板（搜索栏+表格+分页+Dialog）
├── PageForm.vue       — 通用表单页模板
└── Pagination.vue     — 通用分页
```

---

## 附录 A：文件路径约定

```
apps/web/src/
├── components/
│   ├── ui/                    — shadcn-vue 组件（自动生成，不手动改）
│   ├── common/                — 通用业务组件（待创建）
│   │   ├── Pagination.vue
│   │   ├── PageList.vue
│   │   └── PageForm.vue
│   └── bill/                  — 单据专用组件
│       ├── BillForm.vue       — 单据表单
│       ├── BillPrintDialog.vue
│       └── BillPrintView.vue
├── views/                     — 页面组件
├── composables/               — 组合式函数
├── stores/                    — Pinia stores
├── api/                       — API 层
├── styles/
│   ├── globals.css            — 全局样式 + CSS 变量
│   └── print.css              — 打印样式
└── lib/
    └── utils.ts               — cn() 工具函数
```

## 附录 B：设计 Token 速查

```css
/* globals.css 中已定义的完整 Token 列表 */

/* 基础色 */
--background / --foreground
--card / --card-foreground
--popover / --popover-foreground

/* 语义色 */
--primary / --primary-foreground
--secondary / --secondary-foreground
--muted / --muted-foreground
--accent / --accent-foreground
--destructive

/* 边框/输入 */
--border / --input / --ring

/* 业务扩展 */
--success / --warning

/* 图表色 */
--chart-1 ~ --chart-5

/* 侧边栏 */
--sidebar / --sidebar-foreground
--sidebar-primary / --sidebar-primary-foreground
--sidebar-accent / --sidebar-accent-foreground
--sidebar-border / --sidebar-ring

/* 圆角 */
--radius: 0.625rem  (衍生 sm/md/lg/xl)
```

## 附录 C：shadcn-vue 组件安装命令

```bash
# 在 apps/web 目录下执行
npx shadcn-vue@latest add pagination
npx shadcn-vue@latest add form
npx shadcn-vue@latest add calendar
npx shadcn-vue@latest add date-picker
npx shadcn-vue@latest add command
npx shadcn-vue@latest add combobox
npx shadcn-vue@latest add checkbox
npx shadcn-vue@latest add switch
npx shadcn-vue@latest add breadcrumb
npx shadcn-vue@latest add drawer
npx shadcn-vue@latest add progress
```

---

> **维护说明**：此文档是 Dream-CRM 前端设计的唯一权威来源。任何 UI 相关的决策必须参考此文档。如有更新，需同步修改并通知团队。

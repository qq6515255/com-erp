# 编码规范

> 本文档定义项目的编码规范，所有代码必须遵守。

---

## 后端（NestJS）

### 模块结构

```
modules/
├── feature/
│   ├── feature.module.ts
│   ├── feature.controller.ts
│   ├── feature.service.ts
│   └── dto/
│       ├── create-feature.dto.ts
│       └── update-feature.dto.ts
```

### 控制器规范

- 所有参数**必须**绑定 DTO
- **禁止** `@Body() body: any`

```ts
// 正确
@Post()
create(@Body() dto: CreateProductDto) {
  return this.service.create(dto)
}

// 错误
@Post()
create(@Body() body: any) {
  return this.service.create(body)
}
```

### 权限守卫

```ts
@UseGuards(PermissionGuard)
@RequirePermission('product:create')
@Post()
create(@Body() dto: CreateProductDto) {}
```

### 统一响应格式

```ts
{
  code: 0,
  message: 'success',
  data: { ... }
}
```

### ValidationPipe

全局已启用，配置：

- `whitelist: true` - 剥离未定义属性
- `forbidNonWhitelisted: true` - 拒绝未定义属性
- `transform: true` - 自动类型转换

---

## 前端（Vue 3）

### 组件结构

```vue
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// 1. Props/Emits
const props = defineProps<{ id?: string }>()
const emit = defineEmits<{ save: [data: any] }>()

// 2. 响应式状态
const loading = ref(false)
const form = ref({ name: '' })

// 3. 计算属性
const isEdit = computed(() => !!props.id)

// 4. 方法
const handleSubmit = async () => {
  loading.value = true
  try {
    await api.save(form.value)
    emit('save', form.value)
  } finally {
    loading.value = false
  }
}

// 5. 生命周期
onMounted(() => {
  if (props.id) loadDetail()
})
</script>

<template>
  <!-- 模板内容 -->
</template>
```

### UI 组件优先级

1. **shadcn-vue 组件**（`@/components/ui/*`）
2. Tailwind 工具类
3. **禁止**原生 HTML 元素

### 通知规范

```ts
import { toast } from 'vue-sonner'

// 成功
toast.success('保存成功')

// 错误
toast.error('操作失败')

// 确认对话框
<AlertDialog>
  <AlertDialogContent>
    <AlertDialogTitle>确认删除？</AlertDialogTitle>
    <AlertDialogFooter>
      <AlertDialogCancel>取消</AlertDialogCancel>
      <AlertDialogAction @click="confirmDelete">删除</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

### 表格规范

- 简单只读：shadcn `<Table>`
- 可编辑/大数据量：`vxe-table`

### 导出规范

```ts
import { useExport } from '@/composables/useExport'

const { exportToExcel } = useExport()

const handleExport = () => {
  exportToExcel({
    data: list.value,
    columns: exportColumns.product,
    filename: '商品列表',
  })
}
```

### 打印规范

```ts
import { usePrint } from '@/composables/usePrint'

const { printElement } = usePrint()

const handlePrint = () => {
  printElement(printRef.value, '送货单')
}
```

---

## Git Commit 规范

### 格式

```
<type>(<scope>): <subject>
```

### Type

| Type       | 说明      | 示例                                 |
| ---------- | --------- | ------------------------------------ |
| `feat`     | 新功能    | `feat(bill): 添加销售单导出功能`     |
| `fix`      | Bug 修复  | `fix(auth): 修复 token 过期计算错误` |
| `refactor` | 重构      | `refactor(inventory): 优化库存计算`  |
| `test`     | 测试      | `test(bill): 添加审核单元测试`       |
| `docs`     | 文档      | `docs: 更新部署文档`                 |
| `chore`    | 构建/工具 | `chore: 升级 prisma 到 7.7.0`        |

### Scope

`auth` | `user` | `bill` | `inventory` | `payment` | `report` | `api` | `ui`

---

## 命名规范

### 文件命名

- 组件：`PascalCase.vue`（如 `ProductList.vue`）
- Composable：`camelCase.ts`（如 `useTable.ts`）
- API：`camelCase.ts`（如 `product.ts`）
- 类型：`PascalCase.ts`（如 `Product.ts`）

### 变量命名

- 常量：`UPPER_SNAKE_CASE`
- 变量/函数：`camelCase`
- 类型/接口：`PascalCase`
- 私有属性：`_camelCase`

### 数据库命名

- 表名：`snake_case`（如 `bill_item`）
- 字段名：`snake_case`（如 `created_at`）

<script setup lang="ts">
/**
 * 单位选择器组件
 * 支持下拉选择、自定义输入、保存到全局
 */
import { ref, computed, watch } from 'vue'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Plus, Check, ChevronDown } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { cn } from '@/lib/utils'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

interface Unit {
  id: number
  name: string
  shortName?: string
  groupId?: number
}

interface Props {
  modelValue?: string
  units?: Unit[]
  allowCustom?: boolean
  disabled?: boolean
  placeholder?: string
  /** 是否显示"保存到全局"选项 */
  showSaveOption?: boolean
}

interface Emits {
  (e: 'update:modelValue', unitId: string): void
  (e: 'change', unit: Unit | { id: string; name: string; isNew: true }): void
  (e: 'create', unitName: string): Promise<Unit | void>
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: undefined,
  units: () => [],
  allowCustom: true,
  disabled: false,
  placeholder: '选择单位',
  showSaveOption: true,
})

const emit = defineEmits<Emits>()

// 状态
const isCustomMode = ref(false)
const customValue = ref('')
const saveToGlobal = ref(true)
const popoverOpen = ref(false)
const searchValue = ref('')

// 过滤后的单位列表
const filteredUnits = computed(() => {
  if (!searchValue.value) return props.units
  const searchLower = searchValue.value.toLowerCase()
  return props.units.filter(u =>
    u.name.toLowerCase().includes(searchLower) ||
    (u.shortName && u.shortName.toLowerCase().includes(searchLower))
  )
})

// 当前选中的单位名称
const selectedUnitName = computed(() => {
  if (!props.modelValue) return ''
  // 检查是否是自定义值（非数字ID）
  if (props.modelValue.startsWith('custom:')) {
    return props.modelValue.slice(7)
  }
  const unit = props.units.find(u => String(u.id) === props.modelValue)
  return unit ? (unit.shortName || unit.name) : ''
})

// 选择单位
function handleSelect(value: string) {
  if (value === '__custom__') {
    // 切换到自定义输入模式
    isCustomMode.value = true
    popoverOpen.value = false
    return
  }

  const unit = props.units.find(u => String(u.id) === value)
  if (unit) {
    emit('update:modelValue', String(unit.id))
    emit('change', unit)
  }
  popoverOpen.value = false
  searchValue.value = ''
}

// 确认自定义输入
async function confirmCustomInput() {
  const value = customValue.value.trim()
  if (!value) {
    toast.error('请输入单位名称')
    return
  }

  // 检查是否已存在相同单位
  const existingUnit = props.units.find(
    u => u.name === value || u.shortName === value
  )
  if (existingUnit) {
    // 如果已存在，直接选择
    emit('update:modelValue', String(existingUnit.id))
    emit('change', existingUnit)
    resetCustomMode()
    return
  }

  // 如果需要保存到全局，调用创建 API
  if (saveToGlobal.value) {
    try {
      const newUnit = await emit('create', value)
      if (newUnit) {
        emit('update:modelValue', String(newUnit.id))
        emit('change', newUnit)
        toast.success(`已添加单位「${value}」到全局单位库`)
      }
    } catch (err: any) {
      toast.error('创建单位失败', { description: err.message })
      // 即使保存失败，也使用自定义值
      emit('update:modelValue', `custom:${value}`)
      emit('change', { id: `custom:${value}`, name: value, isNew: true })
    }
  } else {
    // 不保存到全局，使用临时值
    emit('update:modelValue', `custom:${value}`)
    emit('change', { id: `custom:${value}`, name: value, isNew: true })
  }

  resetCustomMode()
}

// 重置自定义输入模式
function resetCustomMode() {
  isCustomMode.value = false
  customValue.value = ''
  saveToGlobal.value = true
}

// 取消自定义输入
function cancelCustomInput() {
  resetCustomMode()
}

// 键盘事件处理
function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    event.preventDefault()
    confirmCustomInput()
  } else if (event.key === 'Escape') {
    cancelCustomInput()
  }
}

// 监听 modelValue 变化
watch(
  () => props.modelValue,
  (newVal) => {
    if (!newVal) {
      resetCustomMode()
    }
  }
)
</script>

<template>
  <div class="unit-selector">
    <!-- 自定义输入模式 -->
    <div v-if="isCustomMode" class="space-y-2">
      <div class="flex items-center gap-2">
        <Input
          v-model="customValue"
          :placeholder="'输入单位名称'"
          :disabled="disabled"
          class="h-8 text-xs flex-1"
          @keydown="handleKeydown"
        />
        <Button
          variant="ghost"
          size="sm"
          class="h-8 px-2 text-xs"
          @click="cancelCustomInput"
        >
          取消
        </Button>
        <Button
          size="sm"
          class="h-8 px-2 text-xs"
          @click="confirmCustomInput"
        >
          确认
        </Button>
      </div>
      <!-- 保存到全局选项 -->
      <div v-if="showSaveOption && allowCustom" class="flex items-center gap-2">
        <Checkbox
          id="save-to-global"
          v-model:checked="saveToGlobal"
          class="h-4 w-4"
        />
        <Label for="save-to-global" class="text-xs text-muted-foreground cursor-pointer">
          保存到全局单位库
        </Label>
      </div>
    </div>

    <!-- 下拉选择模式 -->
    <Popover v-else v-model:open="popoverOpen">
      <PopoverTrigger as-child>
        <Button
          variant="outline"
          role="combobox"
          :aria-expanded="popoverOpen"
          :disabled="disabled"
          class="w-full justify-between h-8 text-xs font-normal"
        >
          <span :class="cn(!modelValue && 'text-muted-foreground')">
            {{ selectedUnitName || placeholder }}
          </span>
          <ChevronDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent class="w-[200px] p-0" align="start">
        <!-- 搜索输入 -->
        <div class="p-2 border-b">
          <Input
            v-model="searchValue"
            placeholder="搜索单位..."
            class="h-8 text-xs"
          />
        </div>

        <!-- 单位列表 -->
        <div class="max-h-60 overflow-auto p-1">
          <div
            v-for="unit in filteredUnits"
            :key="unit.id"
            :class="cn(
              'relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-xs outline-none',
              'hover:bg-accent hover:text-accent-foreground',
              String(unit.id) === modelValue && 'bg-accent'
            )"
            @click="handleSelect(String(unit.id))"
          >
            <Check
              :class="cn(
                'mr-2 h-4 w-4',
                String(unit.id) === modelValue ? 'opacity-100' : 'opacity-0'
              )"
            />
            {{ unit.shortName || unit.name }}
            <span v-if="unit.shortName && unit.shortName !== unit.name" class="ml-1 text-muted-foreground">
              ({{ unit.name }})
            </span>
          </div>

          <!-- 空状态 -->
          <div
            v-if="filteredUnits.length === 0 && searchValue"
            class="py-6 text-center text-xs text-muted-foreground"
          >
            未找到匹配单位
          </div>

          <!-- 自定义输入入口 -->
          <div
            v-if="allowCustom"
            :class="cn(
              'relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-xs outline-none',
              'hover:bg-accent hover:text-accent-foreground text-primary'
            )"
            @click="handleSelect('__custom__')"
          >
            <Plus class="mr-2 h-4 w-4" />
            自定义输入
          </div>
        </div>
      </PopoverContent>
    </Popover>
  </div>
</template>

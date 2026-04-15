<script setup lang="ts">
/**
 * 单位选择器组件
 * 用于在表单中选择单位
 */
import { ref, computed, onMounted } from 'vue'
import { ChevronDown, X } from 'lucide-vue-next'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

import { unitApi } from '@/services/api'

interface Unit {
  id: number
  name: string
  shortName: string
  status: boolean
}

defineProps<{
  modelValue?: number | null
  placeholder?: string
  disabled?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: number | null]
  'change': [unit: Unit | null]
}>()

// 单位列表
const units = ref<Unit[]>([])
// 选中的单位
const selectedUnit = ref<Unit | null>(null)
// Popover 开关
const open = ref(false)

// 显示文本
const displayText = computed(() => {
  if (selectedUnit.value) {
    return selectedUnit.value.shortName || selectedUnit.value.name
  }
  return ''
})

// 加载单位列表
async function loadUnits() {
  try {
    const res = await unitApi.list({ status: true, pageSize: 100 })
    if (res.code === 0 && res.data) {
      units.value = res.data.list || []
    }
  } catch {
    // ignore
  }
}

// 选择单位
function selectUnit(unit: Unit) {
  selectedUnit.value = unit
  emit('update:modelValue', unit.id)
  emit('change', unit)
  open.value = false
}

// 清除选择
function clearSelection() {
  selectedUnit.value = null
  emit('update:modelValue', null)
  emit('change', null)
}

// 初始化
onMounted(() => {
  loadUnits()
})
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <div class="relative">
        <Input
          :value="displayText"
          :placeholder="placeholder || '选择单位'"
          :disabled="disabled"
          readonly
          class="pr-8 cursor-pointer"
        />
        <div class="absolute right-0 top-0 h-full flex items-center">
          <Button
            v-if="selectedUnit && !disabled"
            variant="ghost"
            size="sm"
            class="h-6 w-6 p-0"
            @click.stop="clearSelection"
          >
            <X class="h-3 w-3" />
          </Button>
          <ChevronDown class="h-4 w-4 text-muted-foreground mr-2" />
        </div>
      </div>
    </PopoverTrigger>
    <PopoverContent class="w-48 p-0" align="start">
      <div class="max-h-60 overflow-auto">
        <div
          v-for="unit in units"
          :key="unit.id"
          class="px-3 py-2 cursor-pointer hover:bg-muted/50 text-sm"
          :class="{ 'bg-primary/10': selectedUnit?.id === unit.id }"
          @click="selectUnit(unit)"
        >
          <div class="font-medium">{{ unit.name }}</div>
          <div class="text-muted-foreground text-xs">{{ unit.shortName }}</div>
        </div>
        <div v-if="units.length === 0" class="px-3 py-4 text-center text-muted-foreground text-sm">
          暂无数据
        </div>
      </div>
    </PopoverContent>
  </Popover>
</template>

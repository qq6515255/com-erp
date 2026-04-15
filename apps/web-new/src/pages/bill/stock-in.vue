<script setup lang="ts">
import BillListBase from './BillListBase.vue'

const route = useRoute()
// 判断是否为列表路由（非创建/编辑）
const isListRoute = computed(() => route.name === '/bill/stock-in')
</script>

<template>
  <router-view v-if="!isListRoute" />
  <BillListBase
    v-else
    bill-type="stock-in"
    title="其他入库"
    description="管理其他入库单据"
  />
</template>

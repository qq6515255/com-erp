<script setup lang="ts">
import BillListBase from './BillListBase.vue'

const route = useRoute()
// 判断是否为列表路由（非创建/编辑）
const isListRoute = computed(() => route.name === '/bill/delivery')
</script>

<template>
  <router-view v-if="!isListRoute" />
  <BillListBase
    v-else
    bill-type="delivery"
    title="销售出库"
    description="管理销售出库单据"
  />
</template>

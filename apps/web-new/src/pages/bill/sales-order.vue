<script setup lang="ts">
import BillListBase from './BillListBase.vue'

const route = useRoute()
// 判断是否为列表路由（非创建/编辑）
const isListRoute = computed(() => route.name === '/bill/sales-order')
</script>

<template>
  <router-view v-if="!isListRoute" />
  <BillListBase
    v-else
    bill-type="sales-order"
    title="销售订单"
    description="管理销售订单"
  />
</template>

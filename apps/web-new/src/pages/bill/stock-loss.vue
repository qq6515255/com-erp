<script setup lang="ts">
import BillListBase from './BillListBase.vue'

const route = useRoute()
// 判断是否为列表路由（非创建/编辑）
const isListRoute = computed(() => route.name === '/bill/stock-loss')
</script>

<template>
  <router-view v-if="!isListRoute" />
  <BillListBase
    v-else
    bill-type="stock-loss"
    title="库存报损"
    description="管理库存报损单据"
  />
</template>

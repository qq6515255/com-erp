<script setup lang="ts">
import BillListBase from './BillListBase.vue'

const route = useRoute()
// 判断是否为列表路由（非创建/编辑）
const isListRoute = computed(() => route.name === '/bill/assembly')
</script>

<template>
  <router-view v-if="!isListRoute" />
  <BillListBase
    v-else
    bill-type="assembly"
    title="组装单"
    description="管理组装单据"
  />
</template>

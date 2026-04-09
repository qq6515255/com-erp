<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">系统配置</h2>
      <button @click="loadData" class="px-4 py-2 border border-[var(--color-border)] rounded-lg text-sm">🔄 刷新</button>
    </div>

    <!-- 公司信息 -->
    <div class="p-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
      <h3 class="text-base font-semibold mb-4">公司信息</h3>
      <form @submit.prevent="saveCompany" class="space-y-3">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-sm font-medium mb-1">公司名称</label>
            <input v-model="company.name"
              class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">简称</label>
            <input v-model="company.shortName"
              class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-sm font-medium mb-1">税号</label>
            <input v-model="company.taxNo"
              class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">地址</label>
            <input v-model="company.address"
              class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-sm font-medium mb-1">开户银行</label>
            <input v-model="company.bankName"
              class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">银行账号</label>
            <input v-model="company.bankAccount"
              class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
          </div>
        </div>
        <div class="flex justify-end">
          <button type="submit" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">保存公司信息</button>
        </div>
      </form>
    </div>

    <!-- 单据编号规则 -->
    <div class="p-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
      <h3 class="text-base font-semibold mb-4">单据编号规则</h3>
      <table class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-2 text-left font-medium">单据类型</th>
            <th class="px-4 py-2 text-left font-medium">前缀</th>
            <th class="px-4 py-2 text-left font-medium">日期格式</th>
            <th class="px-4 py-2 text-center font-medium">序号长度</th>
            <th class="px-4 py-2 text-left font-medium">重置规则</th>
            <th class="px-4 py-2 text-right font-medium">当前序号</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="rule in billNoRules" :key="rule.billType" class="border-t border-[var(--color-border)]">
            <td class="px-4 py-2">{{ rule.billType }}</td>
            <td class="px-4 py-2 font-mono">{{ rule.prefix || '(无)' }}</td>
            <td class="px-4 py-2 font-mono">{{ rule.dateFormat }}</td>
            <td class="px-4 py-2 text-center">{{ rule.seqLength }}</td>
            <td class="px-4 py-2">{{ rule.resetRule }}</td>
            <td class="px-4 py-2 text-right font-mono">{{ rule.currentSeq }}</td>
          </tr>
          <tr v-if="billNoRules.length === 0">
            <td colspan="6" class="px-4 py-4 text-center text-[var(--color-muted-foreground)]">暂无规则</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 系统参数 -->
    <div class="p-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
      <h3 class="text-base font-semibold mb-4">系统参数</h3>
      <div class="space-y-3">
        <div v-for="config in configs" :key="config.id" class="flex items-center gap-4 p-3 border border-[var(--color-border)] rounded-lg">
          <div class="flex-1">
            <div class="font-medium text-sm">{{ config.configKey }}</div>
            <div class="text-xs text-[var(--color-muted-foreground)]">{{ config.description || '-' }}</div>
          </div>
          <div class="w-64">
            <input :value="config.configValue" @change="updateConfig(config.configKey, ($event.target as HTMLInputElement).value, config.description)"
              class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
          </div>
        </div>
        <div v-if="configs.length === 0" class="text-center text-[var(--color-muted-foreground)] py-4">暂无配置项</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { systemApi } from '@/api'

const company = reactive({
  id: 0, name: '', shortName: '', taxNo: '', address: '', bankName: '', bankAccount: '',
})
const billNoRules = ref<any[]>([])
const configs = ref<any[]>([])

async function loadData() {
  try {
    const [companyRes, rulesRes, configRes] = await Promise.all([
      systemApi.getCompany(),
      systemApi.getBillNoRules(),
      systemApi.getConfig(),
    ])
    const c = (companyRes as any).data || companyRes
    if (c) Object.assign(company, c)
    billNoRules.value = (rulesRes as any).data || (Array.isArray(rulesRes) ? rulesRes : [])
    configs.value = (configRes as any).data || (Array.isArray(configRes) ? configRes : [])
  } catch (e) { console.error('加载配置失败:', e) }
}

async function saveCompany() {
  try {
    await systemApi.updateCompany(company.id, company)
    alert('公司信息已保存')
  } catch (e) { console.error('保存失败:', e) }
}

async function updateConfig(key: string, value: string, description?: string) {
  try {
    await systemApi.upsertConfig(key, value, description)
  } catch (e) { console.error('更新配置失败:', e) }
}

onMounted(() => loadData())
</script>

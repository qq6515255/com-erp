<template>
  <div class="space-y-6">
    <h2 class="text-lg font-semibold">系统配置</h2>
    <!-- 公司信息 -->
    <Card>
      <CardHeader><CardTitle>公司信息</CardTitle></CardHeader>
      <CardContent>
        <form @submit.prevent="saveCompany" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2"><Label>公司名称</Label><Input v-model="company.name" /></div>
            <div class="space-y-2"><Label>联系电话</Label><Input v-model="company.phone" /></div>
          </div>
          <div class="space-y-2"><Label>地址</Label><Input v-model="company.address" /></div>
          <Button type="submit" size="sm">保存</Button>
        </form>
      </CardContent>
    </Card>
    <!-- 编号规则 -->
    <Card>
      <CardHeader><CardTitle>单据编号规则</CardTitle></CardHeader>
      <CardContent>
        <div class="space-y-3">
          <div v-for="rule in billNoRules" :key="rule.id" class="flex items-center gap-4 py-2 border-b last:border-0">
            <span class="w-32 text-sm font-medium">{{ rule.billType }}</span>
            <span class="text-sm text-muted-foreground">前缀: {{ rule.prefix }}</span>
            <span class="text-sm text-muted-foreground">位数: {{ rule.digits }}</span>
            <span class="text-sm text-muted-foreground">当前: {{ rule.currentNumber }}</span>
          </div>
        </div>
      </CardContent>
    </Card>
    <!-- 系统配置项 -->
    <Card>
      <CardHeader><CardTitle>系统参数</CardTitle></CardHeader>
      <CardContent>
        <div class="space-y-3">
          <div v-for="config in configs" :key="config.id" class="flex items-center justify-between py-2 border-b last:border-0">
            <div><span class="text-sm font-medium">{{ config.key }}</span><span class="text-xs text-muted-foreground ml-2">{{ config.description }}</span></div>
            <Input v-model="config.value" class="w-48" size="sm" @blur="saveConfig(config)" />
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { systemApi } from '@/api'
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const company = reactive({ name: '', phone: '', address: '' })
const billNoRules = ref<any[]>([])
const configs = ref<any[]>([])

async function saveCompany() { try { await systemApi.updateCompany(1, company); toast.success('保存成功') } catch { toast.error('保存失败') } }
async function saveConfig(config: any) { try { await systemApi.upsertConfig(config.key, config.value, config.description); toast.success('已保存') } catch { toast.error('保存失败') } }

onMounted(async () => {
  try {
    const [companyRes, rulesRes, configRes] = await Promise.all([
      systemApi.getCompany(), systemApi.getBillNoRules(), systemApi.getConfig()
    ])
    const c = companyRes; if (c) Object.assign(company, c)
    billNoRules.value = Array.isArray(rulesRes) ? rulesRes : rulesRes?.list || []
    configs.value = Array.isArray(configRes) ? configRes : configRes?.list || []
  } catch {}
})
</script>

<script setup lang="ts">
/**
 * 帮助中心页面
 */
import { ref } from 'vue'
import { HelpCircle, BookOpen, MessageCircle, Phone, Mail, ChevronDown, ChevronRight } from 'lucide-vue-next'

import { BasicPage } from '@/components/global-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'

// FAQ 数据
const faqItems = [
  {
    question: '如何创建销售订单？',
    answer: '进入【单据管理】->【销售订单】，点击【新建】按钮，选择客户、仓库，添加商品明细后保存即可。保存后可提交审核。',
  },
  {
    question: '如何进行库存盘点？',
    answer: '进入【库存管理】->【库存查询】，点击【库存调整】按钮，输入实际盘点数量，系统会自动计算差异并调整库存。',
  },
  {
    question: '如何导入商品数据？',
    answer: '进入【商品管理】，点击【导入】按钮，下载导入模板，按模板格式填写数据后上传即可。支持跳过重复商品。',
  },
  {
    question: '如何设置用户权限？',
    answer: '进入【系统管理】->【角色管理】，创建或编辑角色，勾选对应权限后保存。然后在【用户管理】中为用户分配角色。',
  },
  {
    question: '如何查看销售报表？',
    answer: '进入【报表中心】->【销售报表】，选择时间范围和其他筛选条件，点击查询即可查看销售统计数据。',
  },
  {
    question: '如何进行红冲操作？',
    answer: '进入需要红冲的单据详情页，点击【红冲】按钮，系统会自动生成一张红冲单据，冲销原单据的库存和金额。',
  },
  {
    question: '如何管理批次和有效期？',
    answer: '进入【批次管理】可以查看和管理所有批次信息。系统支持批次过期预警，可在【库存预警】中查看即将过期的批次。',
  },
  {
    question: '如何打印单据？',
    answer: '在单据列表或详情页点击【打印】按钮，系统会弹出打印预览窗口，支持选择打印模板和打印设置。',
  },
]

// 使用指南数据
const guideItems = [
  {
    title: '快速入门',
    description: '了解系统基本功能和操作流程',
    icon: BookOpen,
    items: [
      '系统登录与首页介绍',
      '基础数据设置（商品、客户、供应商、仓库）',
      '单据创建与审核流程',
      '报表查询与导出',
    ],
  },
  {
    title: '单据管理',
    description: '各类单据的操作说明',
    icon: HelpCircle,
    items: [
      '销售订单与送货单',
      '采购订单与采购入仓',
      '库存调拨与盘点',
      '收付款与对账',
    ],
  },
  {
    title: '系统设置',
    description: '系统配置与权限管理',
    icon: MessageCircle,
    items: [
      '用户与角色管理',
      '权限配置说明',
      '打印模板设置',
      '编号规则配置',
    ],
  },
]

// 展开的使用指南
const expandedGuide = ref<string | null>(null)

function toggleGuide(title: string) {
  expandedGuide.value = expandedGuide.value === title ? null : title
}
</script>

<template>
  <BasicPage
    title="帮助中心"
    description="系统使用指南和常见问题解答"
    sticky
  >
    <div class="grid gap-6 lg:grid-cols-3">
      <!-- 左侧：使用指南 -->
      <div class="lg:col-span-2 space-y-6">
        <!-- 快速链接 -->
        <div class="grid gap-4 sm:grid-cols-3">
          <Card v-for="guide in guideItems" :key="guide.title" class="cursor-pointer hover:shadow-md transition-shadow" @click="toggleGuide(guide.title)">
            <CardHeader class="pb-3">
              <div class="flex items-center gap-2">
                <component :is="guide.icon" class="h-5 w-5 text-primary" />
                <CardTitle class="text-base">{{ guide.title }}</CardTitle>
              </div>
              <CardDescription class="text-sm">{{ guide.description }}</CardDescription>
            </CardHeader>
            <CardContent v-if="expandedGuide === guide.title">
              <ul class="space-y-2 text-sm">
                <li v-for="item in guide.items" :key="item" class="flex items-center gap-2">
                  <ChevronRight class="h-3 w-3 text-muted-foreground" />
                  {{ item }}
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <!-- FAQ -->
        <Card>
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <HelpCircle class="h-5 w-5" />
              常见问题
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible class="w-full">
              <AccordionItem v-for="(item, index) in faqItems" :key="index" :value="`item-${index}`">
                <AccordionTrigger class="text-left">
                  {{ item.question }}
                </AccordionTrigger>
                <AccordionContent class="text-muted-foreground">
                  {{ item.answer }}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>
      </div>

      <!-- 右侧：联系方式 -->
      <div class="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>联系我们</CardTitle>
            <CardDescription>如有问题，欢迎联系我们</CardDescription>
          </CardHeader>
          <CardContent class="space-y-4">
            <div class="flex items-center gap-3">
              <Phone class="h-4 w-4 text-muted-foreground" />
              <div>
                <div class="text-sm font-medium">客服电话</div>
                <div class="text-sm text-muted-foreground">400-XXX-XXXX</div>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <Mail class="h-4 w-4 text-muted-foreground" />
              <div>
                <div class="text-sm font-medium">邮箱</div>
                <div class="text-sm text-muted-foreground">support@example.com</div>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <MessageCircle class="h-4 w-4 text-muted-foreground" />
              <div>
                <div class="text-sm font-medium">在线客服</div>
                <div class="text-sm text-muted-foreground">工作日 9:00-18:00</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>系统信息</CardTitle>
          </CardHeader>
          <CardContent class="space-y-2 text-sm">
            <div class="flex justify-between">
              <span class="text-muted-foreground">版本号</span>
              <span>v1.0.0</span>
            </div>
            <div class="flex justify-between">
              <span class="text-muted-foreground">更新日期</span>
              <span>2026-04-15</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-muted-foreground">状态</span>
              <Badge variant="outline" class="bg-green-50 text-green-700 border-green-200">正常运行</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  </BasicPage>
</template>

<template>
  <view class="container">
    <view class="header">
      <text class="title">Dream-CRM</text>
      <text class="subtitle">云销存管理系统</text>
    </view>

    <!-- 快捷入口 -->
    <view class="quick-actions">
      <view class="action-item" @tap="navigateTo('/pages/bill/list/index')">
        <text class="action-icon">📋</text>
        <text class="action-text">单据</text>
      </view>
      <view class="action-item" @tap="navigateTo('/pages/inventory/query/index')">
        <text class="action-icon">📦</text>
        <text class="action-text">库存</text>
      </view>
      <view class="action-item" @tap="navigateTo('/pages/customer/list/index')">
        <text class="action-icon">👥</text>
        <text class="action-text">客户</text>
      </view>
      <view class="action-item" @tap="navigateTo('/pages/finance/receivable/index')">
        <text class="action-icon">💰</text>
        <text class="action-text">应收</text>
      </view>
    </view>

    <!-- 经营概览 -->
    <view class="section">
      <text class="section-title">经营概览</text>
      <view class="stat-grid">
        <view class="stat-card">
          <text class="stat-value">{{ overview.monthSales }}</text>
          <text class="stat-label">本月销售</text>
        </view>
        <view class="stat-card">
          <text class="stat-value">{{ overview.receivable }}</text>
          <text class="stat-label">应收金额</text>
        </view>
        <view class="stat-card">
          <text class="stat-value">{{ overview.alertCount }}</text>
          <text class="stat-label">库存预警</text>
        </view>
        <view class="stat-card">
          <text class="stat-value">{{ overview.todayOrders }}</text>
          <text class="stat-label">今日订单</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Taro from '@tarojs/taro'

const overview = ref({
  monthSales: '¥0',
  receivable: '¥0',
  alertCount: '0',
  todayOrders: '0',
})

function navigateTo(url: string) {
  Taro.navigateTo({ url })
}
</script>

<style lang="scss">
.header {
  padding: 40rpx 0;
  text-align: center;
}
.title {
  display: block;
  font-size: 48rpx;
  font-weight: bold;
  color: #2563eb;
}
.subtitle {
  display: block;
  font-size: 28rpx;
  color: #64748b;
  margin-top: 8rpx;
}
.quick-actions {
  display: flex;
  justify-content: space-around;
  padding: 32rpx 0;
  background: #fff;
  border-radius: 16rpx;
  margin-bottom: 32rpx;
}
.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.action-icon {
  font-size: 48rpx;
}
.action-text {
  font-size: 24rpx;
  color: #64748b;
  margin-top: 8rpx;
}
.section {
  margin-bottom: 32rpx;
}
.section-title {
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 16rpx;
}
.stat-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
}
.stat-card {
  background: #fff;
  padding: 24rpx;
  border-radius: 12rpx;
}
.stat-value {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  color: #0f172a;
}
.stat-label {
  display: block;
  font-size: 24rpx;
  color: #64748b;
  margin-top: 4rpx;
}
</style>

import { test, expect } from '@playwright/test'

/**
 * 单据管理 E2E 测试
 * 测试采购入库、销售出库等单据功能
 * 重点验证 SelectItem 空字符串 value 修复
 */

test.describe('单据管理', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
    await page.locator('#username').fill('admin')
    await page.locator('#password').fill('admin123')
    await page.getByRole('button', { name: /登.*录/ }).click()
    // 等待登录完成
    await page.waitForURL(/\/(dashboard)?$/, { timeout: 15000 })
    // 关闭 driver.js 引导层并设置 localStorage
    await page.evaluate(() => {
      localStorage.setItem('dream-crm-tour-completed', 'true')
    })
    // 刷新页面使设置生效
    await page.reload()
  })

  const billPages = [
    { name: '采购入库单', path: '/bills/purchase-in' },
    { name: '销售出库单', path: '/bills/delivery' },
    { name: '采购订单', path: '/bills/purchase-order' },
    { name: '销售订单', path: '/bills/sales-order' },
    { name: '报价单', path: '/bills/quotation' },
    { name: '其他入库单', path: '/bills/stock-in' },
    { name: '其他出库单', path: '/bills/stock-out' },
    { name: '盘盈单', path: '/bills/stock-surplus' },
    { name: '盘亏单', path: '/bills/stock-loss' },
    { name: '组装单', path: '/bills/assembly' },
    { name: '采购退货单', path: '/bills/purchase-return' },
    { name: '销售退货单', path: '/bills/sales-return' },
  ]

  for (const bill of billPages) {
    test(`${bill.name}列表页面加载正常`, async ({ page }) => {
      await page.goto(bill.path)

      // 检查页面加载
      await expect(page.locator('table')).toBeVisible({ timeout: 10000 })

      // 检查搜索框存在
      await expect(page.locator('input[placeholder*="搜索"]')).toBeVisible()
    })

    test(`${bill.name}状态筛选功能正常（验证 SelectItem 修复）`, async ({ page }) => {
      await page.goto(bill.path)

      // 等待页面加载
      await page.waitForSelector('table', { timeout: 10000 })

      // 检查状态筛选下拉框存在 - 使用更精确的选择器
      const statusSelect = page.locator('button').filter({ hasText: '全部状态' }).first()
      await expect(statusSelect).toBeVisible({ timeout: 5000 })

      // 点击下拉框 - 使用 force 点击绕过引导层
      await statusSelect.click({ force: true })

      // 等待下拉选项出现
      await page.waitForSelector('[role="option"], [data-value]', { timeout: 5000 })

      // 验证选项存在（不应该有空字符串 value 错误）
      const options = page.locator('[role="option"], [data-value]')
      const count = await options.count()
      expect(count).toBeGreaterThan(0)

      // 按 Escape 关闭下拉
      await page.keyboard.press('Escape')
    })
  }
})

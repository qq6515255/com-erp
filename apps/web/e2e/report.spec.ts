import { test, expect } from '@playwright/test'

/**
 * 报表功能 E2E 测试
 * 测试库存报表、销售报表等功能
 * 重点验证 SelectItem 空字符串 value 修复
 */

test.describe('报表功能', () => {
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

  test('库存报表页面加载正常', async ({ page }) => {
    await page.goto('/reports/inventory')

    // 检查页面标题
    await expect(page.locator('h2, h1').first()).toContainText('库存')

    // 检查表格存在
    await expect(page.locator('table')).toBeVisible({ timeout: 10000 })
  })

  test('库存报表仓库筛选功能正常（验证 SelectItem 修复）', async ({ page }) => {
    await page.goto('/reports/inventory')

    // 等待页面加载
    await page.waitForSelector('table', { timeout: 10000 })

    // 检查仓库筛选下拉框 - 使用更精确的选择器
    const warehouseSelect = page.locator('button').filter({ hasText: '全部仓库' }).first()
    await expect(warehouseSelect).toBeVisible({ timeout: 5000 })

    // 点击下拉框 - 使用 force 点击绕过引导层
    await warehouseSelect.click({ force: true })

    // 等待下拉选项出现
    await page.waitForSelector('[role="option"], [data-value]', { timeout: 5000 })

    // 验证选项存在
    const options = page.locator('[role="option"], [data-value]')
    const count = await options.count()
    expect(count).toBeGreaterThan(0)
  })

  test('销售报表页面加载正常', async ({ page }) => {
    await page.goto('/reports/sales')

    // 检查页面标题
    await expect(page.locator('h2, h1').first()).toContainText('销售')

    // 检查表格存在
    await expect(page.locator('table').first()).toBeVisible({ timeout: 10000 })
  })

  test('财务报表页面加载正常', async ({ page }) => {
    await page.goto('/reports/finance')

    // 检查页面标题
    await expect(page.locator('h2, h1').first()).toContainText('财务')

    // 检查表格存在
    await expect(page.locator('table')).toBeVisible({ timeout: 10000 })
  })
})

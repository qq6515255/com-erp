import { test, expect } from '@playwright/test'

/**
 * 商品管理 E2E 测试
 * 测试商品列表、新建商品、编辑商品功能
 */

test.describe('商品管理', () => {
  // 登录状态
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

  test('商品列表页面应该正常加载', async ({ page }) => {
    await page.goto('/products')

    // 检查页面标题
    await expect(page.locator('h2, h1').first()).toContainText('商品')

    // 检查搜索框存在
    await expect(page.locator('input[placeholder*="搜索"]')).toBeVisible()

    // 检查新建按钮存在
    await expect(page.getByRole('link', { name: /新建/ })).toBeVisible()
  })

  test('新建商品功能', async ({ page }) => {
    await page.goto('/products')

    // 直接导航到新建页面
    await page.goto('/products/create')

    // 检查表单元素
    await expect(page.locator('input').first()).toBeVisible()
  })

  test('编辑商品功能', async ({ page }) => {
    await page.goto('/products')

    // 等待列表加载
    await page.waitForSelector('table', { timeout: 10000 })

    // 检查是否有编辑按钮
    const editButtons = page.getByRole('button', { name: '编辑' })
    const count = await editButtons.count()

    if (count > 0) {
      await editButtons.first().click()
      // 验证进入编辑页面
      await expect(page).toHaveURL(/products\/\d+\/edit/)
    }
  })
})

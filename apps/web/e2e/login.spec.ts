import { test, expect } from '@playwright/test'

/**
 * 登录功能 E2E 测试
 * 测试用户登录流程，包括成功登录和失败场景
 */

test.describe('登录功能', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
  })

  test('登录页面应该正常加载', async ({ page }) => {
    // 检查页面标题 - CardTitle 使用 h3 而不是 h2
    await expect(page.locator('text=Dream-CRM')).toBeVisible()

    // 检查表单元素存在
    await expect(page.locator('#username')).toBeVisible()
    await expect(page.locator('#password')).toBeVisible()
    await expect(page.getByRole('button', { name: /登.*录/ })).toBeVisible()
  })

  test('成功登录后应该跳转到首页', async ({ page }) => {
    // 填写登录表单
    await page.locator('#username').fill('admin')
    await page.locator('#password').fill('admin123')

    // 点击登录按钮
    await page.getByRole('button', { name: /登.*录/ }).click()

    // 等待跳转到首页（可能是 / 或 /dashboard）
    await page.waitForURL(/\/(dashboard)?$/, { timeout: 15000 })

    // 关闭 driver.js 引导层（如果存在）
    await page.evaluate(() => {
      localStorage.setItem('dream-crm-tour-completed', 'true')
    })

    // 验证已登录状态 - 检查不在登录页面
    await expect(page).not.toHaveURL(/login/)
  })

  test('登录失败应该显示错误提示', async ({ page }) => {
    // 填写错误的登录信息
    await page.locator('#username').fill('wronguser')
    await page.locator('#password').fill('wrongpass')

    // 点击登录按钮
    await page.getByRole('button', { name: /登.*录/ }).click()

    // 等待错误提示出现
    await expect(page.locator('text=登录失败')).toBeVisible({ timeout: 5000 })
  })
})

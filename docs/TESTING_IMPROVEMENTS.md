# 测试流程优化总结

> 基于 2026-04-13 BillForm.vue bug 分析，优化项目测试流程

---

## 一、问题分析

### 1.1 Bug 详情

```
错误: BillForm.vue:441 Uncaught (in promise) ReferenceError: Cannot access 'form' before initialization
原因: watch() 在第 440 行引用 form，但 form 在第 494 行才定义
发现: 用户手动测试发现
```

### 1.2 为什么自动化测试没发现？

| 测试类型     | 覆盖情况      | 问题                            |
| ------------ | ------------- | ------------------------------- |
| 后端单元测试 | ✅ 31/31 通过 | 不覆盖前端代码                  |
| 前端构建     | ✅ 成功       | 只检查编译，不检查运行时        |
| E2E 测试     | ⚠️ 部分覆盖   | 只测试列表页，未测试创建/编辑页 |

### 1.3 根本原因

1. **测试覆盖不完整**: E2E 测试只覆盖了列表页面，没有覆盖表单创建/编辑页面
2. **未执行 TDD**: 代码先于测试编写，没有测试保护
3. **缺少组件测试**: Vue 组件没有单元测试，无法捕获变量声明顺序问题

---

## 二、改进措施

### 2.1 强制 TDD 流程

```
┌─────────────────────────────────────────────────────────────────────┐
│  🔴 强制流程（违反则 PR 不予合并）                                    │
├─────────────────────────────────────────────────────────────────────┤
│  1. 理解需求                                                         │
│  2. 写测试用例（必须先写！）                                          │
│  3. 运行测试 → 确认失败（红灯）                                       │
│  4. 写实现代码                                                       │
│  5. 运行测试 → 确认通过（绿灯）                                       │
│  6. 重构代码（可选）                                                 │
│  7. 运行测试 → 确认仍通过                                             │
│  8. 提交代码                                                         │
└─────────────────────────────────────────────────────────────────────┘
```

### 2.2 测试覆盖要求

#### 前端测试矩阵

| 页面类型 | 单元测试 | 组件测试 | E2E 测试 |
| -------- | -------- | -------- | -------- |
| 列表页   | 可选     | 推荐     | ✅ 必须  |
| 创建页   | 可选     | 推荐     | ✅ 必须  |
| 编辑页   | 可选     | 推荐     | ✅ 必须  |
| 表单组件 | ✅ 必须  | ✅ 必须  | -        |
| 工具函数 | ✅ 必须  | -        | -        |

#### 后端测试矩阵

| 层级              | 单元测试 | 集成测试 |
| ----------------- | -------- | -------- |
| Service           | ✅ 必须  | 推荐     |
| Controller        | 推荐     | ✅ 必须  |
| Guard/Interceptor | ✅ 必须  | -        |
| DTO               | ✅ 必须  | -        |

### 2.3 E2E 测试必须覆盖的场景

```typescript
// 每个功能模块必须测试以下场景：
describe('Feature Module', () => {
  // 1. 列表页
  test('列表页加载正常')
  test('搜索功能')
  test('分页功能')
  test('导出功能')

  // 2. 创建页
  test('创建页加载正常')
  test('表单验证')
  test('表单提交成功')
  test('表单提交失败')

  // 3. 编辑页
  test('编辑页加载正常')
  test('数据回显正确')
  test('修改保存成功')

  // 4. 操作按钮
  test('删除按钮（确认/取消）')
  test('状态切换按钮')
})
```

### 2.4 CI/CD 强制检查

```yaml
# .github/workflows/ci.yml 新增检查项
jobs:
  test:
    steps:
      # 1. 后端单元测试
      - run: pnpm --filter @dream-crm/server test:cov
      # 覆盖率检查: Service ≥80%, Controller ≥70%

      # 2. 前端类型检查
      - run: pnpm --filter @dream-crm/web typecheck

      # 3. 前端构建
      - run: pnpm --filter @dream-crm/web build

      # 4. E2E 测试（核心流程）
      - run: pnpm --filter @dream-crm/web test:e2e
      # 必须覆盖: 登录、商品CRUD、单据CRUD、收付款CRUD

      # 5. 覆盖率报告
      - uses: codecov/codecov-action@v3
```

---

## 三、具体改进项

### 3.1 已完成

- [x] 修复 BillForm.vue 变量声明顺序问题
- [x] 添加 BillForm E2E 测试用例
- [x] 更新 DEVELOPMENT_GUIDELINES.md 强制 TDD
- [x] 更新 CLAUDE.md 添加 TDD 强制要求

### 3.2 待实施

- [ ] 添加前端组件测试框架（Vitest + Vue Test Utils）
- [ ] 为核心组件添加单元测试
- [ ] 配置 CI 覆盖率检查
- [ ] 添加 pre-commit hook 检查测试覆盖率

---

## 四、测试命令速查

```bash
# 后端测试
pnpm --filter @dream-crm/server test           # 运行测试
pnpm --filter @dream-crm/server test:cov       # 覆盖率报告
pnpm --filter @dream-crm/server test:watch     # 监听模式

# 前端测试
pnpm --filter @dream-crm/web test:unit         # 单元测试
pnpm --filter @dream-crm/web test:e2e          # E2E 测试
pnpm --filter @dream-crm/web test:e2e:ui       # E2E 可视化

# 全量测试
pnpm test                                      # 所有测试
pnpm test:cov                                  # 覆盖率报告
```

---

## 五、参考资料

- [Vue Test Utils 文档](https://test-utils.vuejs.org/)
- [Vitest 文档](https://vitest.dev/)
- [Playwright 文档](https://playwright.dev/)
- [NestJS 测试文档](https://docs.nestjs.com/fundamentals/testing)

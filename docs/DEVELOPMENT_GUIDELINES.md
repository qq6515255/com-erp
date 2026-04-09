# Dream-CRM 开发规范

## 一、TDD 测试驱动开发准则

### 1.1 核心原则

**Red → Green → Refactor**

1. **Red（红灯）**: 先写失败的测试用例
2. **Green（绿灯）**: 写最少代码使测试通过
3. **Refactor（重构）**: 在测试保护下优化代码

### 1.2 开发流程

```
┌─────────────────────────────────────────────────────────┐
│  1. 理解需求 → 2. 写测试用例 → 3. 运行测试（失败）       │
│       ↓                                                │
│  4. 写实现代码 → 5. 运行测试（通过）→ 6. 重构代码        │
│       ↓                                                │
│  7. 运行测试（通过）→ 8. 提交代码                       │
└─────────────────────────────────────────────────────────┘
```

### 1.3 测试分层

| 层级     | 位置                    | 覆盖范围         | 命令                    |
| -------- | ----------------------- | ---------------- | ----------------------- |
| 单元测试 | `*.spec.ts`             | 单个函数/类/方法 | `pnpm test:unit`        |
| 集成测试 | `*.integration.spec.ts` | 模块间交互、API  | `pnpm test:integration` |
| E2E 测试 | `test/*.e2e-spec.ts`    | 完整业务流程     | `pnpm test:e2e`         |

### 1.4 测试命名规范

```typescript
// 格式：should_xxx_when_xxx
describe('UserService', () => {
  describe('createUser', () => {
    it('should_create_user_successfully_when_valid_data_provided', async () => {
      // arrange
      const dto = { username: 'test', password: '123456' }

      // act
      const result = await service.createUser(dto)

      // assert
      expect(result).toBeDefined()
      expect(result.username).toBe('test')
    })

    it('should_throw_conflict_exception_when_username_already_exists', async () => {
      // ...
    })
  })
})
```

### 1.5 测试覆盖率要求

| 类型                   | 最低覆盖率 | 目标覆盖率 |
| ---------------------- | ---------- | ---------- |
| 业务逻辑层（Service）  | 80%        | 90%        |
| 控制器层（Controller） | 70%        | 80%        |
| 工具函数               | 90%        | 95%        |
| 数据库实体             | 不强制     | -          |

```bash
# 运行覆盖率检查
pnpm test:cov

# 覆盖率不达标时 CI 构建失败
```

### 1.6 Mock 规范

```typescript
// 使用 jest.mock 或手动 mock
// 数据库操作统一 mock PrismaClient
const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}

// 外部服务调用必须 mock
jest.mock('@nestjs/axios')
```

---

## 二、Git 分支管理规范

### 2.1 分支策略（Git Flow 简化版）

```
main (生产环境)
  │
  ├── develop (开发主分支)
  │     │
  │     ├── feature/user-profile    (功能分支)
  │     ├── feature/inventory-alert (功能分支)
  │     │
  │     ├── bugfix/login-error      (修复分支)
  │     │
  │     └── release/v1.0.0          (发布分支)
  │
  └── hotfix/critical-security      (紧急修复)
```

### 2.2 分支命名规范

| 分支类型 | 命名格式                   | 示例                       | 生命周期   |
| -------- | -------------------------- | -------------------------- | ---------- |
| 功能开发 | `feature/<模块>-<功能>`    | `feature/bill-export`      | 合并后删除 |
| Bug 修复 | `bugfix/<模块>-<问题描述>` | `bugfix/auth-token-expire` | 合并后删除 |
| 紧急修复 | `hotfix/<问题描述>`        | `hotfix/security-patch`    | 合并后删除 |
| 发布准备 | `release/v<版本号>`        | `release/v1.0.0`           | 发布后删除 |
| 重构优化 | `refactor/<重构内容>`      | `refactor/service-layer`   | 合并后删除 |
| 文档更新 | `docs/<文档内容>`          | `docs/api-readme`          | 合并后删除 |

### 2.3 Commit Message 规范（Conventional Commits）

```
<type>(<scope>): <subject>

<body>

<footer>
```

#### Type（必填）

| Type       | 说明                     | 示例                                     |
| ---------- | ------------------------ | ---------------------------------------- |
| `feat`     | 新功能                   | `feat(bill): 添加销售单导出功能`         |
| `fix`      | Bug 修复                 | `fix(auth): 修复 token 过期时间计算错误` |
| `docs`     | 文档更新                 | `docs: 更新部署文档`                     |
| `style`    | 代码格式（不影响逻辑）   | `style: 统一缩进风格`                    |
| `refactor` | 重构（非新功能、非修复） | `refactor(inventory): 优化库存计算逻辑`  |
| `test`     | 测试相关                 | `test(bill): 添加单据审核单元测试`       |
| `chore`    | 构建/工具/依赖           | `chore: 升级 prisma 到 7.7.0`            |
| `perf`     | 性能优化                 | `perf(report): 优化报表查询性能`         |

#### Scope（可选）

模块名称：`auth` | `user` | `bill` | `inventory` | `payment` | `report` | `dashboard` | `api` | `ui`

#### Subject（必填）

- 使用中文或英文（项目统一中文）
- 不超过 50 字符
- 不以句号结尾
- 动词开头：添加、修复、优化、移除、更新

#### 示例

```bash
# 功能开发
feat(bill): 添加销售退货单审核功能

# Bug 修复（关联 issue）
fix(auth): 修复 JWT 刷新令牌验证失败

Closes #123

# Breaking Change
feat(api)!: 重构 API 响应格式

BREAKING CHANGE: 所有 API 响应改为 { code, message, data } 格式

# 多行描述
refactor(inventory): 优化移动加权平均成本计算

- 添加批次成本记录
- 支持成本回滚
- 提升计算精度到小数点后 4 位
```

### 2.4 PR（Pull Request）规范

#### PR 标题格式

```
[<类型>] <简短描述>
```

示例：`[feat] 销售单导出 Excel 功能`

#### PR 模板

```markdown
## 变更类型

- [ ] 新功能 (feat)
- [ ] Bug 修复 (fix)
- [ ] 重构 (refactor)
- [ ] 文档 (docs)
- [ ] 其他: \_\_\_

## 变更说明

<!-- 描述本次变更的内容和原因 -->

## 关联 Issue

<!-- Closes #xxx 或 Related to #xxx -->

## 测试情况

- [ ] 已添加单元测试
- [ ] 已添加集成测试
- [ ] 手动测试通过

## Checklist

- [ ] 代码符合项目规范
- [ ] 测试覆盖率达标
- [ ] 无 TypeScript 编译错误
- [ ] 已更新相关文档
```

### 2.5 代码审查清单

```markdown
## 必查项

- [ ] 测试用例是否覆盖核心逻辑
- [ ] 是否有 TypeScript 类型错误
- [ ] 是否有 console.log 调试代码残留
- [ ] 是否有敏感信息硬编码
- [ ] 是否有 SQL 注入风险
- [ ] 是否有未处理的 Promise

## 推荐项

- [ ] 代码是否易读
- [ ] 是否有重复代码可抽取
- [ ] 注释是否清晰
- [ ] 变量命名是否语义化
```

---

## 三、开发工作流

### 3.1 功能开发流程

```bash
# 1. 从 develop 创建功能分支
git checkout develop
git pull origin develop
git checkout -b feature/bill-export

# 2. 开发（TDD）
# - 先写测试
pnpm test:watch

# - 写实现
pnpm dev

# - 确保测试通过
pnpm test
pnpm test:cov

# 3. 提交代码
git add .
git commit -m "feat(bill): 添加销售单导出功能"

# 4. 推送并创建 PR
git push origin feature/bill-export
# 在 GitHub/GitLab 创建 PR → develop

# 5. 代码审查通过后合并
# Squash merge 保持历史整洁
```

### 3.2 Bug 修复流程

```bash
# 1. 从 develop 创建修复分支
git checkout develop
git checkout -b bugfix/auth-token-expire

# 2. 先写失败测试
# 3. 修复代码使测试通过
# 4. 提交
git commit -m "fix(auth): 修复 token 过期时间计算错误"

# 5. 创建 PR
```

### 3.3 紧急修复流程

```bash
# 1. 从 main 创建 hotfix 分支
git checkout main
git checkout -b hotfix/security-patch

# 2. 修复 + 测试
# 3. 合并到 main 和 develop
git checkout main
git merge --no-ff hotfix/security-patch
git tag -a v1.0.1 -m "紧急修复安全漏洞"

git checkout develop
git merge --no-ff hotfix/security-patch

# 4. 推送
git push origin main develop --tags
```

### 3.4 版本发布流程

```bash
# 1. 从 develop 创建 release 分支
git checkout develop
git checkout -b release/v1.1.0

# 2. 版本号更新、文档更新
# 3. 测试验证
pnpm test
pnpm build

# 4. 合并到 main
git checkout main
git merge --no-ff release/v1.1.0
git tag -a v1.1.0 -m "Release v1.1.0"

# 5. 合并回 develop
git checkout develop
git merge --no-ff release/v1.1.0

# 6. 推送
git push origin main develop --tags
```

---

## 四、CI/CD 配置

### 4.1 CI 检查项

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [develop, main]
  pull_request:
    branches: [develop]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'pnpm'

      - run: pnpm install
      - run: pnpm lint
      - run: pnpm test:cov
      - run: pnpm build
```

### 4.2 Pre-commit Hook

```bash
# 安装 husky
pnpm add -D husky lint-staged

# .husky/pre-commit
pnpm lint-staged

# package.json
{
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md}": ["prettier --write"]
  }
}
```

---

## 五、检查命令速查

```bash
# 代码检查
pnpm lint              # ESLint 检查
pnpm lint:fix          # ESLint 自动修复

# 测试
pnpm test              # 运行所有测试
pnpm test:watch        # 监听模式
pnpm test:cov          # 覆盖率报告
pnpm test:unit         # 仅单元测试
pnpm test:integration  # 仅集成测试
pnpm test:e2e          # E2E 测试

# 构建
pnpm build             # 构建所有包
pnpm build:server      # 仅构建后端
pnpm build:web         # 仅构建前端

# 类型检查
pnpm typecheck         # TypeScript 类型检查
```

---

## 六、参考资料

- [Jest 测试最佳实践](https://jestjs.io/docs/tutorial-react)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Git Flow 工作流](https://www.atlassian.com/git/tutorials/comparing-workflows/gitflow-workflow)
- [NestJS 测试文档](https://docs.nestjs.com/fundamentals/testing)

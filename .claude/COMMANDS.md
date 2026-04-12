# 开发命令速查

> 常用开发命令快速参考

---

## 启动命令

```bash
# 同时启动后端 + 前端
pnpm dev

# 单独启动
pnpm dev:server    # 后端 http://localhost:3000
pnpm dev:web       # 前端 http://localhost:5173
```

---

## 数据库命令

```bash
# 生成 Prisma Client
pnpm db:generate

# 运行迁移
pnpm db:migrate

# 种子数据
pnpm db:seed

# 打开 Prisma Studio
cd packages/database && npx prisma studio
```

---

## 构建命令

```bash
# 构建所有包
pnpm build

# 单独构建
pnpm build:server
pnpm build:web

# 类型检查
pnpm typecheck

# ESLint 检查
pnpm lint
pnpm lint:fix
```

---

## 测试命令

```bash
# 运行所有测试
pnpm test

# 分类测试
pnpm test:unit        # 单元测试
pnpm test:integration # 集成测试
pnpm test:e2e         # E2E 测试

# 覆盖率
pnpm test:cov

# 监听模式
pnpm test:watch
```

---

## Docker 命令

```bash
# 启动开发环境
cd docker && docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止
docker-compose down
```

---

## 常用路径

| 路径                                     | 说明                |
| ---------------------------------------- | ------------------- |
| `apps/server/src/`                       | 后端源码            |
| `apps/web/src/`                          | 前端源码            |
| `packages/database/prisma/schema.prisma` | 数据库 Schema       |
| `packages/shared/src/`                   | 共享类型/工具       |
| `docker/`                                | Docker Compose 配置 |
| `docs/`                                  | 技术文档            |

---

## 种子数据

- **管理员**：`admin` / `admin123`（全部 47 条权限）
- **业务员**：基本查看 + 开单权限
- **默认数据**：默认仓库、5 个计量单位、14 条编号规则、5 个商品分类

---

## API 端点

| 服务          | 地址                  |
| ------------- | --------------------- |
| 后端 API      | http://localhost:3000 |
| 前端 Dev      | http://localhost:5173 |
| Prisma Studio | http://localhost:5555 |
| pgAdmin       | http://localhost:5050 |

---

## 快速定位

```bash
# 查找 API 路由
grep -r "@Controller" apps/server/src/

# 查找前端页面
ls apps/web/src/views/

# 查找共享类型
ls packages/shared/src/types/

# 查找数据库模型
cat packages/database/prisma/schema.prisma
```

import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'
import * as bcrypt from 'bcryptjs'
import { readFileSync } from 'node:fs'
import path from 'node:path'

// 手动加载 .env 文件（兼容 UTF-8 和 UTF-16 LE 编码）
function loadEnv() {
  const envPath = path.resolve(__dirname, '../../.env')
  try {
    let content = readFileSync(envPath, 'utf-8')
    if (content.charCodeAt(0) === 0xfeff) {
      content = content.slice(1)
    }
    for (const line of content.split('\n')) {
      const trimmed = line.trim()
      if (trimmed && !trimmed.startsWith('#')) {
        const eqIndex = trimmed.indexOf('=')
        if (eqIndex > 0) {
          const key = trimmed.slice(0, eqIndex).trim()
          const value = trimmed.slice(eqIndex + 1).trim()
          if (!process.env[key]) {
            process.env[key] = value
          }
        }
      }
    }
  } catch {
    // .env 文件不存在则忽略
  }
}

loadEnv()

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('🌱 开始种子数据...')

  // 公司信息
  await prisma.company.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: '珠海市顺泰包装材料有限公司',
      shortName: '顺泰包装',
      taxNo: '91440400663332022C',
      address: '珠海市金湾区联港工业区创业北路20号',
      bankName: '珠海市农村商业银行股份有限公司南湾支行',
      bankAccount: '80020000005785063',
    },
  })

  // 权限
  const permissions = [
    { code: 'product:view', name: '查看商品', module: 'product' },
    { code: 'product:create', name: '创建商品', module: 'product' },
    { code: 'product:update', name: '编辑商品', module: 'product' },
    { code: 'product:delete', name: '删除商品', module: 'product' },
    { code: 'customer:view', name: '查看客户', module: 'customer' },
    { code: 'customer:view-all', name: '查看全部客户', module: 'customer' },
    { code: 'customer:create', name: '创建客户', module: 'customer' },
    { code: 'supplier:view', name: '查看供应商', module: 'supplier' },
    { code: 'supplier:create', name: '创建供应商', module: 'supplier' },
    { code: 'warehouse:view', name: '查看仓库', module: 'warehouse' },
    { code: 'inventory:view', name: '查看库存', module: 'inventory' },
    { code: 'inventory:adjust', name: '库存调整', module: 'inventory' },
    { code: 'delivery:view', name: '查看送货单', module: 'bill' },
    { code: 'delivery:create', name: '创建送货单', module: 'bill' },
    { code: 'delivery:edit', name: '编辑送货单', module: 'bill' },
    { code: 'delivery:view-all', name: '查看全部送货单', module: 'bill' },
    { code: 'purchase-order:view', name: '查看采购订单', module: 'bill' },
    { code: 'purchase-order:create', name: '创建采购订单', module: 'bill' },
    { code: 'purchase-in:view', name: '查看采购入仓', module: 'bill' },
    { code: 'purchase-in:create', name: '创建采购入仓', module: 'bill' },
    { code: 'purchase-return:view', name: '查看采购退货', module: 'bill' },
    { code: 'purchase-return:create', name: '创建采购退货', module: 'bill' },
    { code: 'sales-order:view', name: '查看销售订单', module: 'bill' },
    { code: 'sales-order:create', name: '创建销售订单', module: 'bill' },
    { code: 'sales-return:view', name: '查看销售退货', module: 'bill' },
    { code: 'sales-return:create', name: '创建销售退货', module: 'bill' },
    { code: 'quotation:view', name: '查看报价单', module: 'bill' },
    { code: 'quotation:create', name: '创建报价单', module: 'bill' },
    { code: 'stock-in:view', name: '查看出仓单', module: 'bill' },
    { code: 'stock-in:create', name: '创建入仓单', module: 'bill' },
    { code: 'stock-out:view', name: '查看出仓单', module: 'bill' },
    { code: 'stock-out:create', name: '创建出仓单', module: 'bill' },
    { code: 'stock-surplus:view', name: '查看报溢单', module: 'bill' },
    { code: 'stock-surplus:create', name: '创建报溢单', module: 'bill' },
    { code: 'stock-loss:view', name: '查看报损单', module: 'bill' },
    { code: 'stock-loss:create', name: '创建报损单', module: 'bill' },
    { code: 'assembly:view', name: '查看组装单', module: 'bill' },
    { code: 'assembly:create', name: '创建组装单', module: 'bill' },
    { code: 'payment:view', name: '查看收付款', module: 'finance' },
    { code: 'payment:create', name: '创建收付款', module: 'finance' },
    { code: 'payment:view-all', name: '查看全部收付款', module: 'finance' },
    { code: 'report:sales', name: '查看销售报表', module: 'report' },
    { code: 'report:purchase', name: '查看采购报表', module: 'report' },
    { code: 'report:inventory', name: '查看库存报表', module: 'report' },
    { code: 'report:finance', name: '查看财务报表', module: 'report' },
    { code: 'report:view', name: '查看报表', module: 'report' },
    { code: 'report:export', name: '导出报表', module: 'report' },
    { code: 'system:user-manage', name: '用户管理', module: 'system' },
    { code: 'system:role-manage', name: '角色管理', module: 'system' },
    { code: 'system:audit-log', name: '操作日志', module: 'system' },
    { code: 'system:config', name: '系统配置', module: 'system' },
  ]

  for (const p of permissions) {
    await prisma.permission.upsert({
      where: { code: p.code },
      update: {},
      create: p,
    })
  }

  // 角色
  await prisma.role.upsert({
    where: { code: 'admin' },
    update: {},
    create: {
      code: 'admin',
      name: '管理员',
      description: '系统管理员，拥有全部权限',
      sortOrder: 0,
    },
  })

  await prisma.role.upsert({
    where: { code: 'sales' },
    update: {},
    create: {
      code: 'sales',
      name: '业务员',
      description: '只能查看自己相关的数据',
      sortOrder: 1,
    },
  })

  // 管理员角色绑定全部权限
  const adminRole = await prisma.role.findUnique({ where: { code: 'admin' } })
  const allPermissions = await prisma.permission.findMany()
  if (adminRole) {
    for (const p of allPermissions) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: adminRole.id, permissionId: p.id } },
        update: {},
        create: { roleId: adminRole.id, permissionId: p.id },
      })
    }
  }

  // 默认仓库
  await prisma.warehouse.upsert({
    where: { code: 'MAIN' },
    update: {},
    create: {
      code: 'MAIN',
      name: '主仓库',
      status: true,
    },
  })

  // 默认计量单位
  await prisma.unit.upsert({
    where: { id: 1 },
    update: {},
    create: { name: '个', shortName: '个', sortOrder: 0 },
  })
  await prisma.unit.upsert({
    where: { id: 2 },
    update: {},
    create: { name: '米', shortName: 'm', sortOrder: 1 },
  })
  await prisma.unit.upsert({
    where: { id: 3 },
    update: {},
    create: { name: '卷', shortName: '卷', sortOrder: 2 },
  })
  await prisma.unit.upsert({
    where: { id: 4 },
    update: {},
    create: { name: '箱', shortName: '箱', sortOrder: 3 },
  })
  await prisma.unit.upsert({
    where: { id: 5 },
    update: {},
    create: { name: '公斤', shortName: 'kg', sortOrder: 4 },
  })

  // 单据编号规则
  const billNoRules = [
    {
      billType: 'DELIVERY',
      prefix: 'SH',
      dateFormat: 'YYYYMMDD',
      seqLength: 3,
      resetRule: 'DAILY',
    },
    {
      billType: 'PURCHASE_IN',
      prefix: 'CG',
      dateFormat: 'YYYYMM',
      seqLength: 3,
      resetRule: 'MONTHLY',
    },
    {
      billType: 'PURCHASE_ORDER',
      prefix: 'CD',
      dateFormat: 'YYMMDD',
      seqLength: 3,
      resetRule: 'DAILY',
    },
    {
      billType: 'PURCHASE_RETURN',
      prefix: 'CT',
      dateFormat: 'YYMMDD',
      seqLength: 3,
      resetRule: 'DAILY',
    },
    {
      billType: 'SALES_ORDER',
      prefix: 'XD',
      dateFormat: 'YYMMDD',
      seqLength: 3,
      resetRule: 'DAILY',
    },
    {
      billType: 'SALES_RETURN',
      prefix: 'XT',
      dateFormat: 'YYMMDD',
      seqLength: 3,
      resetRule: 'DAILY',
    },
    { billType: 'QUOTATION', prefix: 'XB', dateFormat: 'YYMMDD', seqLength: 3, resetRule: 'DAILY' },
    { billType: 'STOCK_IN', prefix: 'RK', dateFormat: 'YYMMDD', seqLength: 3, resetRule: 'DAILY' },
    { billType: 'STOCK_OUT', prefix: 'CK', dateFormat: 'YYMMDD', seqLength: 3, resetRule: 'DAILY' },
    {
      billType: 'STOCK_SURPLUS',
      prefix: 'BY',
      dateFormat: 'YYYYMM',
      seqLength: 3,
      resetRule: 'MONTHLY',
    },
    {
      billType: 'STOCK_LOSS',
      prefix: 'BS',
      dateFormat: 'YYYYMM',
      seqLength: 3,
      resetRule: 'MONTHLY',
    },
    { billType: 'ASSEMBLY', prefix: 'ZZ', dateFormat: 'YYMMDD', seqLength: 3, resetRule: 'DAILY' },
    {
      billType: 'PAYMENT_IN',
      prefix: 'SK',
      dateFormat: 'YYYYMM',
      seqLength: 3,
      resetRule: 'MONTHLY',
    },
    {
      billType: 'PAYMENT_OUT',
      prefix: 'FK',
      dateFormat: 'YYYYMM',
      seqLength: 3,
      resetRule: 'MONTHLY',
    },
  ]

  for (const rule of billNoRules) {
    await prisma.billNoRule.upsert({
      where: { billType: rule.billType },
      update: {},
      create: rule,
    })
  }

  // 默认管理员用户
  const adminExists = await prisma.user.findUnique({ where: { username: 'admin' } })
  if (!adminExists) {
    const passwordHash = await bcrypt.hash('admin123', 10)
    const adminUser = await prisma.user.create({
      data: {
        username: 'admin',
        passwordHash,
        realName: '系统管理员',
        status: true,
        roles: {
          create: { roleId: adminRole!.id },
        },
      },
    })
    console.log(`  👤 默认管理员已创建: admin / admin123 (ID: ${adminUser.id})`)
  }

  // 业务员角色绑定基本权限
  const salesRole = await prisma.role.findUnique({ where: { code: 'sales' } })
  if (salesRole) {
    const salesPermissionCodes = [
      'product:view',
      'customer:view',
      'supplier:view',
      'delivery:view',
      'delivery:create',
      'purchase-order:view',
      'sales-order:view',
      'sales-order:create',
      'payment:view',
      'payment:create',
      'report:sales',
      'report:purchase',
      'report:inventory',
      'report:finance',
      'report:view',
    ]
    const salesPermissions = await prisma.permission.findMany({
      where: { code: { in: salesPermissionCodes } },
    })
    for (const p of salesPermissions) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: salesRole.id, permissionId: p.id } },
        update: {},
        create: { roleId: salesRole.id, permissionId: p.id },
      })
    }
  }

  // 示例商品分类
  const categories = [
    { code: 'BZZ', name: '包装纸', sortOrder: 0 },
    { code: 'JD', name: '胶带', sortOrder: 1 },
    { code: 'PPM', name: '泡泡膜', sortOrder: 2 },
    { code: 'ZX', name: '纸箱', sortOrder: 3 },
    { code: 'QT', name: '其他', sortOrder: 4 },
  ]
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { code: cat.code },
      update: {},
      create: cat,
    })
  }

  console.log('✅ 种子数据完成')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

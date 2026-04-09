import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'
import { readFileSync } from 'node:fs'
import path from 'node:path'

// 手动加载 .env 文件（兼容 UTF-8 和 UTF-16 LE 编码）
function loadEnv() {
  // 优先使用已有的环境变量
  if (process.env.DATABASE_URL) return

  const envPaths = [path.resolve(process.cwd(), '.env'), path.resolve(process.cwd(), '../../.env')]

  for (const envPath of envPaths) {
    try {
      let content = readFileSync(envPath, 'utf-8')
      // 处理 UTF-8 BOM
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
      return
    } catch {
      // .env 文件不存在则继续尝试下一个路径
    }
  }
}

loadEnv()

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not set')
  }

  const pool = new pg.Pool({ connectionString })
  const adapter = new PrismaPg(pool)

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export default prisma

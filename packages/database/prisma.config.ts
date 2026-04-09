import { readFileSync } from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'prisma/config'

// 手动加载 .env 文件（兼容 UTF-8 和 UTF-16 LE 编码）
function loadEnv() {
  const envPath = path.resolve(__dirname, '../../.env')
  try {
    let content = readFileSync(envPath, 'utf-8')
    // 去除 BOM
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

export default defineConfig({
  earlyAccess: true,
  schema: path.resolve(__dirname, 'prisma/schema.prisma'),
  datasource: {
    url: process.env.DATABASE_URL!,
  },
  migrations: {
    path: path.resolve(__dirname, 'prisma/migrations'),
    seed: 'tsx prisma/seed.ts',
  },
})

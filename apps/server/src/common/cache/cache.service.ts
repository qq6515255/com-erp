import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import Redis from 'ioredis'

// 缓存键前缀
export const CACHE_KEYS = {
  PRODUCT_LIST: 'product:list',
  PRODUCT_DETAIL: 'product:detail',
  USER_PERMISSIONS: 'user:permissions',
  ROLE_PERMISSIONS: 'role:permissions',
  CUSTOMER_LIST: 'customer:list',
  SUPPLIER_LIST: 'supplier:list',
  TAG_PERMISSIONS: 'tag:permissions',
  TAG_PRODUCTS: 'tag:products',
} as const

// 缓存过期时间（秒）
export const CACHE_TTL = {
  SHORT: 60, // 1分钟
  MEDIUM: 300, // 5分钟
  LONG: 3600, // 1小时
  DAY: 86400, // 1天
} as const

@Injectable()
export class CacheService implements OnModuleInit, OnModuleDestroy {
  private client: Redis | null = null
  private enabled = false

  constructor(private config: ConfigService) {}

  async onModuleInit() {
    const redisUrl = this.config.get('REDIS_URL')
    if (redisUrl) {
      try {
        this.client = new Redis(redisUrl)
        this.enabled = true
        console.log('Redis cache connected')
      } catch (error) {
        console.warn('Redis connection failed, cache disabled:', error)
      }
    } else {
      console.log('Redis URL not configured, cache disabled')
    }
  }

  async onModuleDestroy() {
    if (this.client) {
      await this.client.quit()
    }
  }

  /**
   * 生成缓存键
   */
  static generateKey(...parts: (string | number)[]): string {
    return parts.join(':')
  }

  /**
   * 获取缓存
   */
  async get<T>(key: string): Promise<T | null> {
    if (!this.enabled || !this.client) return null

    try {
      const data = await this.client.get(key)
      if (data) {
        return JSON.parse(data) as T
      }
    } catch (error) {
      console.warn(`Cache get error for key ${key}:`, error)
    }
    return null
  }

  /**
   * 设置缓存
   */
  async set(
    key: string,
    value: any,
    ttl: number = CACHE_TTL.MEDIUM,
    _tags?: string[]
  ): Promise<void> {
    if (!this.enabled || !this.client) return

    try {
      await this.client.setex(key, ttl, JSON.stringify(value))
    } catch (error) {
      console.warn(`Cache set error for key ${key}:`, error)
    }
  }

  /**
   * 删除缓存
   */
  async del(key: string): Promise<void> {
    if (!this.enabled || !this.client) return

    try {
      await this.client.del(key)
    } catch (error) {
      console.warn(`Cache del error for key ${key}:`, error)
    }
  }

  /**
   * 删除匹配模式的所有缓存
   */
  async delPattern(pattern: string): Promise<void> {
    if (!this.enabled || !this.client) return

    try {
      const keys = await this.client.keys(pattern)
      if (keys.length > 0) {
        await this.client.del(...keys)
      }
    } catch (error) {
      console.warn(`Cache delPattern error for pattern ${pattern}:`, error)
    }
  }

  /**
   * 按标签删除缓存
   */
  async delByTag(tag: string): Promise<void> {
    // 根据标签删除相关缓存
    if (tag === CACHE_KEYS.TAG_PERMISSIONS) {
      await this.delPattern('user:permissions:*')
    } else if (tag === CACHE_KEYS.TAG_PRODUCTS) {
      await this.delPattern('product:*')
    }
  }

  /**
   * 获取或设置缓存（自动回源）
   */
  async getOrSet<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = CACHE_TTL.MEDIUM,
    _tags?: string[]
  ): Promise<T> {
    const cached = await this.get<T>(key)
    if (cached !== null) {
      return cached
    }

    const value = await fetcher()
    await this.set(key, value, ttl)
    return value
  }
}

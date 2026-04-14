import { Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { ConfigService } from '@nestjs/config'
import { prisma } from '@dream-crm/database'
import * as bcrypt from 'bcryptjs'
import { CacheService, CACHE_KEYS, CACHE_TTL } from '../../common/cache'

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private config: ConfigService,
    private cache: CacheService
  ) {}

  /**
   * 获取用户权限列表（带缓存）
   */
  private async getUserPermissions(userId: number): Promise<string[]> {
    const cacheKey = CacheService.generateKey(CACHE_KEYS.USER_PERMISSIONS, userId)

    return this.cache.getOrSet(
      cacheKey,
      async () => {
        const user = await prisma.user.findUnique({
          where: { id: userId },
          include: {
            roles: {
              include: {
                role: {
                  include: {
                    permissions: {
                      include: { permission: true },
                    },
                  },
                },
              },
            },
          },
        })

        if (!user) return []

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const permissions = user.roles.flatMap((ur: any) =>
          ur.role.permissions.map((rp: any) => rp.permission.code)
        )

        return [...new Set(permissions)]
      },
      CACHE_TTL.LONG,
      [CACHE_KEYS.TAG_PERMISSIONS]
    )
  }

  /**
   * 失效用户权限缓存
   */
  async invalidateUserPermissions(userId: number): Promise<void> {
    await this.cache.del(CacheService.generateKey(CACHE_KEYS.USER_PERMISSIONS, userId))
  }

  /**
   * 失效所有权限缓存
   */
  async invalidateAllPermissions(): Promise<void> {
    await this.cache.delByTag(CACHE_KEYS.TAG_PERMISSIONS)
  }

  async validateUser(username: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { username },
      include: {
        roles: {
          include: {
            role: {
              include: {
                permissions: {
                  include: { permission: true },
                },
              },
            },
          },
        },
      },
    })

    if (!user || !user.status) {
      throw new UnauthorizedException('用户名或密码错误')
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash)
    if (!isPasswordValid) {
      throw new UnauthorizedException('用户名或密码错误')
    }

    // 更新登录信息
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    })

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const permissions = user.roles.flatMap((ur: any) =>
      ur.role.permissions.map((rp: any) => rp.permission.code)
    )

    // 缓存用户权限
    const uniquePermissions = [...new Set(permissions)]
    await this.cache.set(
      CacheService.generateKey(CACHE_KEYS.USER_PERMISSIONS, user.id),
      uniquePermissions,
      CACHE_TTL.LONG,
      [CACHE_KEYS.TAG_PERMISSIONS]
    )

    return {
      id: user.id,
      username: user.username,
      realName: user.realName,
      avatar: user.avatar,
      permissions: uniquePermissions,
    }
  }

  async login(username: string, password: string) {
    const user = await this.validateUser(username, password)

    const payload = { sub: user.id, username: user.username }
    const accessToken = this.jwtService.sign(payload)
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.config.get('JWT_REFRESH_SECRET', 'dev-refresh-secret'),
      expiresIn: this.config.get('JWT_REFRESH_EXPIRES_IN', '7d'),
    })

    // 存储 refresh token
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    })

    return {
      accessToken,
      refreshToken,
      expiresIn: 15 * 60,
      user,
    }
  }

  async refreshToken(token: string) {
    const stored = await prisma.refreshToken.findFirst({
      where: { token, isRevoked: false, expiresAt: { gt: new Date() } },
    })
    if (!stored) {
      throw new UnauthorizedException('Refresh token 无效或已过期')
    }

    // 作废旧 token
    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { isRevoked: true },
    })

    // 签发新 token
    const payload = { sub: stored.userId }
    const accessToken = this.jwtService.sign(payload)
    const newRefreshToken = this.jwtService.sign(payload, {
      secret: this.config.get('JWT_REFRESH_SECRET', 'dev-refresh-secret'),
      expiresIn: this.config.get('JWT_REFRESH_EXPIRES_IN', '7d'),
    })

    await prisma.refreshToken.create({
      data: {
        userId: stored.userId,
        token: newRefreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    })

    return { accessToken, refreshToken: newRefreshToken, expiresIn: 15 * 60 }
  }

  async logout(userId: number) {
    await prisma.refreshToken.updateMany({
      where: { userId, isRevoked: false },
      data: { isRevoked: true },
    })

    // 失效用户权限缓存
    await this.invalidateUserPermissions(userId)
  }

  async getMe(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        roles: {
          include: {
            role: {
              include: {
                permissions: {
                  include: { permission: true },
                },
              },
            },
          },
        },
      },
    })

    if (!user || !user.status) {
      throw new UnauthorizedException('用户不存在或已禁用')
    }

    // 使用缓存获取权限
    const permissions = await this.getUserPermissions(userId)

    return {
      id: user.id,
      username: user.username,
      realName: user.realName,
      avatar: user.avatar,
      permissions,
    }
  }
}

import { Test, TestingModule } from '@nestjs/testing'
import { JwtService } from '@nestjs/jwt'
import { ConfigService } from '@nestjs/config'
import { UnauthorizedException } from '@nestjs/common'
import { AuthService } from './auth.service'
import { CacheService } from '../../common/cache'
import * as bcrypt from 'bcryptjs'

// Mock bcrypt
jest.mock('bcryptjs', () => ({
  compare: jest.fn(),
}))

// Mock prisma - 使用工厂函数避免初始化顺序问题
jest.mock('@dream-crm/database', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    refreshToken: {
      create: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
  },
}))

// Import after mock
import { prisma } from '@dream-crm/database'

describe('AuthService', () => {
  let service: AuthService

  const mockUser = {
    id: 1,
    username: 'admin',
    passwordHash: '$2a$10$hashedpassword',
    realName: '管理员',
    avatar: null,
    status: true,
    roles: [
      {
        role: {
          permissions: [
            { permission: { code: 'user:view' } },
            { permission: { code: 'user:create' } },
          ],
        },
      },
    ],
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('mock-token'),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockImplementation((key: string, defaultValue: string) => {
              if (key === 'JWT_REFRESH_SECRET') return 'test-refresh-secret'
              if (key === 'JWT_REFRESH_EXPIRES_IN') return '7d'
              return defaultValue
            }),
          },
        },
        {
          provide: CacheService,
          useValue: {
            get: jest.fn().mockResolvedValue(null),
            set: jest.fn().mockResolvedValue(undefined),
            del: jest.fn().mockResolvedValue(undefined),
            delByTag: jest.fn().mockResolvedValue(undefined),
            getOrSet: jest
              .fn()
              .mockImplementation(async (_key: string, fetcher: () => Promise<unknown>) =>
                fetcher()
              ),
          },
        },
      ],
    }).compile()

    service = module.get<AuthService>(AuthService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('validateUser', () => {
    it('应该成功验证有效用户', async () => {
      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser)
      ;(prisma.user.update as jest.Mock).mockResolvedValue(mockUser)
      ;(bcrypt.compare as jest.Mock).mockResolvedValue(true)

      const result = await service.validateUser('admin', 'password')

      expect(result).toEqual({
        id: 1,
        username: 'admin',
        realName: '管理员',
        avatar: null,
        permissions: ['user:view', 'user:create'],
      })
    })

    it('用户不存在时应该抛出 UnauthorizedException', async () => {
      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(null)

      await expect(service.validateUser('nonexistent', 'password')).rejects.toThrow(
        UnauthorizedException
      )
    })

    it('密码错误时应该抛出 UnauthorizedException', async () => {
      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser)
      ;(bcrypt.compare as jest.Mock).mockResolvedValue(false)

      await expect(service.validateUser('admin', 'wrongpassword')).rejects.toThrow(
        UnauthorizedException
      )
    })

    it('用户被禁用时应该抛出 UnauthorizedException', async () => {
      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue({ ...mockUser, status: false })

      await expect(service.validateUser('admin', 'password')).rejects.toThrow(UnauthorizedException)
    })
  })

  describe('login', () => {
    it('应该成功登录并返回 tokens', async () => {
      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser)
      ;(prisma.user.update as jest.Mock).mockResolvedValue(mockUser)
      ;(prisma.refreshToken.create as jest.Mock).mockResolvedValue({ id: 1 })
      ;(bcrypt.compare as jest.Mock).mockResolvedValue(true)

      const result = await service.login('admin', 'password')

      expect(result).toHaveProperty('accessToken')
      expect(result).toHaveProperty('refreshToken')
      expect(result).toHaveProperty('user')
      expect(result.user.username).toBe('admin')
    })
  })

  describe('refreshToken', () => {
    it('应该成功刷新 token', async () => {
      const mockStoredToken = {
        id: 1,
        userId: 1,
        token: 'old-refresh-token',
        expiresAt: new Date(Date.now() + 100000),
      }
      ;(prisma.refreshToken.findFirst as jest.Mock).mockResolvedValue(mockStoredToken)
      ;(prisma.refreshToken.update as jest.Mock).mockResolvedValue(mockStoredToken)
      ;(prisma.refreshToken.create as jest.Mock).mockResolvedValue({ id: 2 })

      const result = await service.refreshToken('old-refresh-token')

      expect(result).toHaveProperty('accessToken')
      expect(result).toHaveProperty('refreshToken')
    })

    it('无效 refresh token 应该抛出 UnauthorizedException', async () => {
      ;(prisma.refreshToken.findFirst as jest.Mock).mockResolvedValue(null)

      await expect(service.refreshToken('invalid-token')).rejects.toThrow(UnauthorizedException)
    })
  })

  describe('logout', () => {
    it('应该成功登出并作废所有 refresh tokens', async () => {
      ;(prisma.refreshToken.updateMany as jest.Mock).mockResolvedValue({ count: 2 })

      await service.logout(1)

      expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
        where: { userId: 1, isRevoked: false },
        data: { isRevoked: true },
      })
    })
  })

  describe('getMe', () => {
    it('应该返回当前用户信息', async () => {
      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser)

      const result = await service.getMe(1)

      expect(result).toEqual({
        id: 1,
        username: 'admin',
        realName: '管理员',
        avatar: null,
        permissions: ['user:view', 'user:create'],
      })
    })

    it('用户不存在时应该抛出 UnauthorizedException', async () => {
      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(null)

      await expect(service.getMe(999)).rejects.toThrow(UnauthorizedException)
    })
  })
})

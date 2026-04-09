/** 用户 */
export interface User {
  id: number
  username: string
  realName?: string
  phone?: string
  email?: string
  avatar?: string
  status: boolean
  lastLoginAt?: string
  lastLoginIp?: string
  createdAt: string
  updatedAt: string
  roles?: Role[]
}

/** 角色 */
export interface Role {
  id: number
  code: string
  name: string
  description?: string
  sortOrder: number
  status: boolean
  createdAt: string
  permissions?: Permission[]
}

/** 权限 */
export interface Permission {
  id: number
  code: string
  name: string
  module: string
  sortOrder: number
  createdAt: string
}

/** 登录请求 */
export interface LoginDTO {
  username: string
  password: string
}

/** 登录响应 */
export interface LoginVO {
  accessToken: string
  refreshToken: string
  expiresIn: number
  user: Pick<User, 'id' | 'username' | 'realName' | 'avatar'> & {
    permissions: string[]
  }
}

/** 刷新 Token 请求 */
export interface RefreshTokenDTO {
  refreshToken: string
}

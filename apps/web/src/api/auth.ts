import request from './request'
import type { LoginDTO, LoginVO, RefreshTokenDTO } from '@dream-crm/shared'

export const authApi = {
  login: (data: LoginDTO) => request.post<any, LoginVO>('/auth/login', data),
  refresh: (data: RefreshTokenDTO) => request.post<any, LoginVO>('/auth/refresh', data),
  logout: () => request.post('/auth/logout'),
  me: () => request.get<any, any>('/auth/me'),
}

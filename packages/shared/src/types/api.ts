/** API 统一响应格式 */
export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}

/** 分页响应 */
export interface PaginatedResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

/** 分页请求参数 */
export interface PaginationDTO {
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

/** 通用 ID 参数 */
export interface IdParam {
  id: number
}

/** 通用批量操作 */
export interface BatchDTO {
  ids: number[]
}

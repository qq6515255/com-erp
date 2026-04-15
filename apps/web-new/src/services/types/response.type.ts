/**
 * API 响应类型定义
 * 与后端 TransformInterceptor 返回的 ApiResponse 结构保持一致
 * 后端定义: { code: number, message: string, data: T }
 */
export interface IResponse<T> {
  code: number
  message: string
  data: T
}

export interface IPaginationRequestQuery {
  page?: number
  pageSize?: number
}

export type IRequestQuery<T extends Record<string, any>> = {
  page?: number
  pageSize?: number
} & {
  [K in keyof T]?: T[K]
}

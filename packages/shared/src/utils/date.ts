/**
 * 日期工具
 */

/** 格式化日期为 YYYY-MM-DD */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** 格式化日期时间为 YYYY-MM-DD HH:mm:ss */
export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const h = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  const sec = String(d.getSeconds()).padStart(2, '0')
  return `${formatDate(d)} ${h}:${min}:${sec}`
}

/** 获取今天的日期字符串 */
export function today(): string {
  return formatDate(new Date())
}

/** 获取本月第一天 */
export function monthStart(): string {
  const d = new Date()
  return formatDate(new Date(d.getFullYear(), d.getMonth(), 1))
}

/** 获取本月最后一天 */
export function monthEnd(): string {
  const d = new Date()
  return formatDate(new Date(d.getFullYear(), d.getMonth() + 1, 0))
}

/** 计算两个日期之间的天数 */
export function daysBetween(start: string, end: string): number {
  const s = new Date(start)
  const e = new Date(end)
  return Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24))
}

/** 判断是否过期 */
export function isExpired(date: string): boolean {
  return new Date(date) < new Date()
}

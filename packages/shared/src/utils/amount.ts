/**
 * 金额计算工具 - 避免浮点精度问题
 * 所有金额计算都转为整数（分）运算，最后再转回元
 */

/** 元转分 */
export function yuanToFen(yuan: number): number {
  return Math.round(yuan * 10000) / 100
}

/** 分转元 */
export function fenToYuan(fen: number): number {
  return Math.round(fen * 100) / 100
}

/** 精确加法 */
export function add(...nums: number[]): number {
  const maxDecimals = Math.max(...nums.map(getDecimals))
  const factor = Math.pow(10, maxDecimals)
  const sum = nums.reduce((acc, n) => acc + Math.round(n * factor), 0)
  return sum / factor
}

/** 精确减法 */
export function subtract(a: number, b: number): number {
  return add(a, -b)
}

/** 精确乘法 */
export function multiply(a: number, b: number): number {
  const decimals = getDecimals(a) + getDecimals(b)
  const factor = Math.pow(10, decimals)
  return (
    (Math.round(a * Math.pow(10, getDecimals(a))) * Math.round(b * Math.pow(10, getDecimals(b)))) /
    factor
  )
}

/** 精确除法 */
export function divide(a: number, b: number, precision = 4): number {
  if (b === 0) return 0
  return Math.round((a / b) * Math.pow(10, precision)) / Math.pow(10, precision)
}

/** 获取小数位数 */
function getDecimals(n: number): number {
  const s = String(n)
  const d = s.indexOf('.')
  return d === -1 ? 0 : s.length - d - 1
}

/** 格式化金额显示（千分位） */
export function formatAmount(amount: number, decimals = 2): string {
  return amount.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

/** 格式化金额显示（带 ¥ 符号） */
export function formatCurrency(amount: number, decimals = 2): string {
  return `¥${formatAmount(amount, decimals)}`
}

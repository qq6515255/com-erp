/**
 * 拼音工具 - 前端轻量版（小程序离线可用）
 * 后端使用 pg_trgm 做模糊搜索，前端用此做即时匹配
 */

/** 简易拼音首字母提取（仅支持常见汉字） */
export function getPinyinInitials(text: string): string {
  if (!text) return ''
  // 先尝试取已有的拼音字段
  const chars = text.split('')
  return chars
    .map((char) => {
      // ASCII 字符直接返回大写
      if (/[a-zA-Z0-9]/.test(char)) return char.toUpperCase()
      // 非汉字返回空
      if (!/[\u4e00-\u9fff]/.test(char)) return ''
      // 简易拼音映射（首字母）
      return getInitial(char)
    })
    .join('')
}

/** 拼音首字母映射表（GB2312 按拼音排序的区间） */
const PINYIN_MAP: [number, string][] = [
  [0x5dbb, 'A'],
  [0x7d53, 'B'],
  [0x6ed7, 'C'],
  [0x5e51, 'D'],
  [0x8561, 'E'],
  [0x91c6, 'F'],
  [0x5d14, 'G'],
  [0x6052, 'H'],
  [0x38ab, 'J'],
  [0x7a20, 'K'],
  [0x5170, 'L'],
  [0x9b10, 'M'],
  [0x631a, 'N'],
  [0x6eaa, 'O'],
  [0x7b80, 'P'],
  [0x5c45, 'Q'],
  [0x7c18, 'R'],
  [0x8a12, 'S'],
  [0x8301, 'T'],
  [0x5349, 'W'],
  [0x5e0c, 'X'],
  [0x6092, 'Y'],
  [0x5d58, 'Z'],
]

function getInitial(char: string): string {
  const code = char.charCodeAt(0)
  for (let i = PINYIN_MAP.length - 1; i >= 0; i--) {
    if (code >= PINYIN_MAP[i][0]) {
      return PINYIN_MAP[i][1]
    }
  }
  return ''
}

/** 拼音模糊匹配（前端用） */
export function pinyinMatch(text: string, query: string): boolean {
  if (!query) return true
  const q = query.toLowerCase()
  // 直接包含
  if (text.toLowerCase().includes(q)) return true
  // 拼音首字母匹配
  const initials = getPinyinInitials(text).toLowerCase()
  if (initials.includes(q)) return true
  // 拼音首字母前缀匹配
  if (initials.startsWith(q)) return true
  return false
}

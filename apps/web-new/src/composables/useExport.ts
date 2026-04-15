import { toast } from 'vue-sonner'

// 静态正则表达式，避免每次调用时重新编译
const CSV_ESCAPE_REGEX = /"/g

interface ExportColumn {
  key: string
  header: string
  formatter?: (value: any, row: any) => string | number
}

interface ExportOptions {
  filename: string
  columns: ExportColumn[]
  data: any[]
  format?: 'xlsx' | 'csv'
}

/**
 * 导出数据到文件
 */
export function useExport() {
  /**
   * 导出数据到 Excel/CSV
   */
  async function exportToFile(options: ExportOptions): Promise<void> {
    const { filename, columns, data, format = 'xlsx' } = options

    if (!data || data.length === 0) {
      toast.error('没有数据可导出')
      return
    }

    try {
      // 构建导出数据
      const headers = columns.map(col => col.header)
      const rows = data.map(row =>
        columns.map(col => {
          const value = row[col.key]
          if (col.formatter) {
            return col.formatter(value, row)
          }
          return value ?? ''
        })
      )

      // 创建 CSV 内容
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => {
          // 处理包含逗号或换行的内容
          const str = String(cell)
          if (str.includes(',') || str.includes('\n') || str.includes('"')) {
            return `"${str.replace(CSV_ESCAPE_REGEX, '""')}"`
          }
          return str
        }).join(','))
      ].join('\n')

      // 添加 BOM 以支持中文
      const bom = '\uFEFF'
      const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8' })

      // 下载文件
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${filename}.${format === 'xlsx' ? 'csv' : 'csv'}`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      toast.success('导出成功')
    } catch (error) {
      console.error('导出失败:', error)
      toast.error('导出失败')
    }
  }

  /**
   * 预定义的导出列配置
   */
  const exportColumns = {
    product: [
      { key: 'code', header: '商品编码' },
      { key: 'name', header: '商品名称' },
      { key: 'spec', header: '规格' },
      { key: 'category.name', header: '分类' },
      { key: 'defaultUnit.shortName', header: '单位' },
      { key: 'status', header: '状态', formatter: (v: boolean) => v ? '启用' : '停用' },
    ] as ExportColumn[],
    customer: [
      { key: 'code', header: '客户编码' },
      { key: 'name', header: '客户名称' },
      { key: 'contact', header: '联系人' },
      { key: 'phone', header: '电话' },
      { key: 'address', header: '地址' },
    ] as ExportColumn[],
    supplier: [
      { key: 'code', header: '供应商编码' },
      { key: 'name', header: '供应商名称' },
      { key: 'contact', header: '联系人' },
      { key: 'phone', header: '电话' },
      { key: 'address', header: '地址' },
    ] as ExportColumn[],
    inventory: [
      { key: 'product.code', header: '商品编码' },
      { key: 'product.name', header: '商品名称' },
      { key: 'warehouse.name', header: '仓库' },
      { key: 'quantity', header: '库存数量' },
    ] as ExportColumn[],
  }

  return {
    exportToFile,
    exportColumns,
  }
}

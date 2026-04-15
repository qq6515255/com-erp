import { ref } from 'vue'
import { toast } from 'vue-sonner'

// 静态正则表达式，避免每次调用时重新编译
const TEMPLATE_VAR_REGEX = /\{\{(\w+)\}\}/g

interface PrintOptions {
  title?: string
  content: string | HTMLElement
  orientation?: 'portrait' | 'landscape'
  pageSize?: 'A4' | 'A5' | 'Letter'
}

/**
 * 打印功能
 */
export function usePrint() {
  const isPrinting = ref(false)

  /**
   * 打印内容
   */
  async function print(options: PrintOptions): Promise<void> {
    const { title = '打印', content, orientation = 'portrait', pageSize = 'A4' } = options

    isPrinting.value = true

    try {
      // 创建打印窗口
      const printWindow = window.open('', '_blank', 'width=800,height=600')
      if (!printWindow) {
        toast.error('无法打开打印窗口，请检查浏览器弹窗设置')
        return
      }

      // 获取打印内容
      let htmlContent = ''
      if (typeof content === 'string') {
        htmlContent = content
      } else {
        htmlContent = content.outerHTML
      }

      // 构建打印页面
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>${title}</title>
          <style>
            @page {
              size: ${pageSize} ${orientation};
              margin: 10mm;
            }
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: "Microsoft YaHei", "SimHei", sans-serif;
              font-size: 12px;
              line-height: 1.5;
              color: #000;
            }
            table {
              width: 100%;
              border-collapse: collapse;
            }
            th, td {
              border: 1px solid #000;
              padding: 4px 8px;
              text-align: left;
            }
            th {
              background: #f0f0f0;
              font-weight: bold;
            }
            .text-center { text-align: center; }
            .text-right { text-align: right; }
            .font-bold { font-weight: bold; }
            .mb-2 { margin-bottom: 8px; }
            .mb-4 { margin-bottom: 16px; }
            .p-4 { padding: 16px; }
          </style>
        </head>
        <body>
          ${htmlContent}
        </body>
        </html>
      `)
      printWindow.document.close()

      // 等待内容加载完成后打印
      printWindow.onload = () => {
        printWindow.focus()
        printWindow.print()
        printWindow.close()
      }

      // 备用：直接打印
      setTimeout(() => {
        if (!printWindow.closed) {
          printWindow.focus()
          printWindow.print()
        }
      }, 500)

      toast.success('打印任务已发送')
    } catch (error) {
      console.error('打印失败:', error)
      toast.error('打印失败')
    } finally {
      isPrinting.value = false
    }
  }

  /**
   * 打印单据
   */
  async function printBill(bill: any, template?: string): Promise<void> {
    // 构建单据打印内容
    const content = generateBillContent(bill, template)
    await print({
      title: `单据-${bill.billNo || '打印'}`,
      content,
    })
  }

  /**
   * 生成单据打印内容
   */
  function generateBillContent(bill: any, template?: string): string {
    if (template) {
      // 使用自定义模板
      return template.replace(TEMPLATE_VAR_REGEX, (_, key) => bill[key] || '')
    }

    // 默认模板
    const items = bill.items || []
    const itemsHtml = items.map((item: any, index: number) => `
      <tr>
        <td class="text-center">${index + 1}</td>
        <td>${item.product?.code || ''}</td>
        <td>${item.product?.name || ''}</td>
        <td>${item.product?.spec || '-'}</td>
        <td class="text-right">${item.quantity}</td>
        <td>${item.product?.defaultUnit?.shortName || ''}</td>
        <td class="text-right">${item.price?.toFixed(2) || '0.00'}</td>
        <td class="text-right">${(item.quantity * (item.price || 0)).toFixed(2)}</td>
      </tr>
    `).join('')

    return `
      <div class="p-4">
        <h1 style="text-align: center; font-size: 18px; margin-bottom: 16px;">
          ${bill.billType || '单据'}
        </h1>
        <div class="mb-4" style="display: flex; justify-content: space-between;">
          <div>单据编号: ${bill.billNo || ''}</div>
          <div>日期: ${bill.billDate || ''}</div>
        </div>
        <div class="mb-4" style="display: flex; justify-content: space-between;">
          <div>客户: ${bill.customer?.name || '-'}</div>
          <div>仓库: ${bill.warehouse?.name || '-'}</div>
        </div>
        <table class="mb-4">
          <thead>
            <tr>
              <th style="width: 40px;">序号</th>
              <th>商品编码</th>
              <th>商品名称</th>
              <th>规格</th>
              <th style="width: 60px;">数量</th>
              <th style="width: 40px;">单位</th>
              <th style="width: 80px;">单价</th>
              <th style="width: 80px;">金额</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="7" class="text-right font-bold">合计:</td>
              <td class="text-right font-bold">${bill.totalAmount?.toFixed(2) || '0.00'}</td>
            </tr>
          </tfoot>
        </table>
        <div class="mb-2">备注: ${bill.remark || '-'}</div>
        <div style="margin-top: 40px; display: flex; justify-content: space-around;">
          <div>制单人: ${bill.createdBy?.realName || ''}</div>
          <div>审核人: ${bill.approvedBy?.realName || ''}</div>
        </div>
      </div>
    `
  }

  return {
    isPrinting,
    print,
    printBill,
  }
}

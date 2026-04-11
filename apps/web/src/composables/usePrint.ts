/**
 * 打印工具函数
 * 使用浏览器原生 window.print() + CSS @media print
 */

/**
 * 打印指定元素内容
 * 通过创建新窗口实现精确打印控制
 */
export function printElement(elementId: string, title?: string) {
  const element = document.getElementById(elementId)
  if (!element) {
    console.error(`打印元素 #${elementId} 不存在`)
    return
  }

  const printWindow = window.open('', '_blank', 'width=800,height=600')
  if (!printWindow) {
    console.error('无法打开打印窗口，请检查是否被浏览器拦截')
    return
  }

  // 收集当前页面所有样式表
  const styles = Array.from(document.styleSheets)
    .map((sheet) => {
      try {
        return Array.from(sheet.cssRules)
          .map((rule) => rule.cssText)
          .join('\n')
      } catch {
        // 跨域样式表无法访问
        return ''
      }
    })
    .join('\n')

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>${title || '打印'}</title>
      <style>
        ${styles}
        
        /* 打印专用样式 */
        @media print {
          body {
            margin: 0;
            padding: 0;
          }
          @page {
            size: A4;
            margin: 15mm 12mm;
          }
        }

        /* 屏幕预览样式 */
        body {
          background: #f5f5f5;
          display: flex;
          justify-content: center;
          padding: 20px;
        }
        #print-content {
          background: white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
          padding: 40px;
          width: 210mm;
          min-height: 297mm;
        }

        /* 打印按钮 */
        .print-toolbar {
          position: fixed;
          top: 20px;
          right: 20px;
          display: flex;
          gap: 8px;
          z-index: 9999;
        }
        @media print {
          .print-toolbar { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="print-toolbar">
        <button onclick="window.print()" style="padding: 8px 24px; background: #0f172a; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 14px;">
          打印
        </button>
        <button onclick="window.close()" style="padding: 8px 24px; background: #64748b; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 14px;">
          关闭
        </button>
      </div>
      <div id="print-content">
        ${element.innerHTML}
      </div>
    </body>
    </html>
  `)

  printWindow.document.close()
}

/**
 * 直接打印当前页面（使用 @media print CSS）
 */
export function printPage() {
  window.print()
}

/**
 * 格式化金额（千分位 + 2位小数）
 */
export function formatAmount(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined) return '0.00'
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  if (isNaN(num)) return '0.00'
  return num.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

/**
 * 格式化日期
 */
export function formatPrintDate(date: string | null | undefined): string {
  if (!date) return ''
  const d = new Date(date)
  if (isNaN(d.getTime())) return date
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

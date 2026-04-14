import {
  Controller,
  Get,
  Post,
  Query,
  Body,
  UseGuards,
  Res,
  HttpStatus,
  HttpCode,
} from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger'
import { Response } from 'express'
import { ReportService } from './report.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { RequirePermission } from '../../common/decorators/permission.decorator'
import {
  SalesReportQueryDto,
  PurchaseReportQueryDto,
  InventoryReportQueryDto,
  ReportDrillDownDto,
  ComparisonQueryDto,
  PdfExportQueryDto,
} from './dto/report.dto'

@ApiTags('报表')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportController {
  constructor(private service: ReportService) {}

  // ==================== 基础报表查询 ====================

  @Get('sales')
  @RequirePermission('report:sales')
  @ApiOperation({ summary: '销售报表' })
  @ApiResponse({ status: 200, description: '返回销售报表数据' })
  salesReport(@Query() query: SalesReportQueryDto) {
    return this.service.salesReport({
      startDate: query.startDate || '',
      endDate: query.endDate || '',
      groupBy: query.groupBy,
      customerId: query.customerId,
    })
  }

  @Get('purchase')
  @RequirePermission('report:purchase')
  @ApiOperation({ summary: '采购报表' })
  @ApiResponse({ status: 200, description: '返回采购报表数据' })
  purchaseReport(@Query() query: PurchaseReportQueryDto) {
    return this.service.purchaseReport({
      startDate: query.startDate || '',
      endDate: query.endDate || '',
      supplierId: query.supplierId,
    })
  }

  @Get('inventory')
  @RequirePermission('report:inventory')
  @ApiOperation({ summary: '库存报表' })
  @ApiResponse({ status: 200, description: '返回库存报表数据' })
  inventoryReport(@Query() query: InventoryReportQueryDto) {
    return this.service.inventoryReport({
      warehouseId: query.warehouseId,
      category: query.category,
    })
  }

  @Get('finance')
  @RequirePermission('report:finance')
  @ApiOperation({ summary: '财务报表' })
  @ApiResponse({ status: 200, description: '返回财务报表数据' })
  financeReport(@Query() query: ComparisonQueryDto) {
    return this.service.financeReport({
      startDate: query.startDate || '',
      endDate: query.endDate || '',
    })
  }

  // ==================== 报表钻取功能 ====================

  @Get('drill-down/detail')
  @RequirePermission('report:view')
  @ApiOperation({ summary: '报表钻取 - 获取明细数据' })
  @ApiResponse({ status: 200, description: '返回明细数据列表' })
  getReportDetail(@Query() query: ReportDrillDownDto) {
    return this.service.getReportDetail(query.reportType as any, {
      productId: query.productId,
      customerId: query.customerId,
      supplierId: query.supplierId,
      startDate: query.startDate || '',
      endDate: query.endDate || '',
    })
  }

  @Get('drill-down/bills')
  @RequirePermission('report:view')
  @ApiOperation({ summary: '报表钻取 - 获取关联单据' })
  @ApiResponse({ status: 200, description: '返回关联单据列表' })
  getRelatedBills(@Query() query: ReportDrillDownDto) {
    return this.service.getRelatedBills(query.reportType as any, {
      productId: query.productId,
      customerId: query.customerId,
      supplierId: query.supplierId,
      startDate: query.startDate,
      endDate: query.endDate,
    })
  }

  // ==================== 同比环比分析 ====================

  @Get('comparison/year-over-year')
  @RequirePermission('report:view')
  @ApiOperation({ summary: '同比分析' })
  @ApiResponse({ status: 200, description: '返回同比分析结果' })
  getYearOverYear(@Query() query: ComparisonQueryDto) {
    return this.service.getYearOverYear(query.reportType as any, {
      startDate: query.startDate || '',
      endDate: query.endDate || '',
      customerId: query.customerId,
      supplierId: query.supplierId,
    })
  }

  @Get('comparison/month-over-month')
  @RequirePermission('report:view')
  @ApiOperation({ summary: '环比分析' })
  @ApiResponse({ status: 200, description: '返回环比分析结果' })
  getMonthOverMonth(@Query() query: ComparisonQueryDto) {
    return this.service.getMonthOverMonth(query.reportType as any, {
      startDate: query.startDate || '',
      endDate: query.endDate || '',
      customerId: query.customerId,
      supplierId: query.supplierId,
    })
  }

  // ==================== PDF 导出 ====================

  @Post('export/pdf')
  @RequirePermission('report:export')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '导出报表为 PDF' })
  @ApiResponse({ status: 200, description: '返回 PDF 文件', content: { 'application/pdf': {} } })
  async exportPdf(@Body() body: PdfExportQueryDto, @Res() res: Response) {
    const data = await this.service.getPdfExportData(body.reportType as any, {
      startDate: body.startDate,
      endDate: body.endDate,
      groupBy: body.groupBy,
      customerId: body.customerId,
      supplierId: body.supplierId,
      warehouseId: body.warehouseId,
    })

    // 生成简单的 HTML 报表（前端负责 PDF 生成）
    const html = this.generateReportHtml(body.reportType, data, body)

    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.send(html)
  }

  // ==================== 缓存管理 ====================

  @Post('cache/clear')
  @RequirePermission('system:config')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '清除报表缓存' })
  @ApiResponse({ status: 200, description: '缓存已清除' })
  async clearCache(@Query('reportType') reportType?: string) {
    await this.service.clearReportCache(reportType as any)
    return { message: '缓存已清除' }
  }

  // ==================== 私有方法 ====================

  private generateReportHtml(reportType: string, data: any, params: PdfExportQueryDto): string {
    const titleMap: Record<string, string> = {
      sales: '销售报表',
      purchase: '采购报表',
      inventory: '库存报表',
      finance: '财务报表',
    }

    const title = titleMap[reportType] || '报表'
    const period =
      params.startDate && params.endDate ? `${params.startDate} ~ ${params.endDate}` : '全部'

    return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <style>
    body { font-family: 'Microsoft YaHei', sans-serif; padding: 20px; }
    h1 { text-align: center; }
    .period { text-align: center; color: #666; margin-bottom: 20px; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background-color: #f5f5f5; }
    .number { text-align: right; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <h1>${title}</h1>
  <div class="period">${period}</div>
  <script>
    // 数据将由前端渲染
    window.reportData = ${JSON.stringify(data)};
    window.reportType = '${reportType}';
  </script>
</body>
</html>
    `
  }
}

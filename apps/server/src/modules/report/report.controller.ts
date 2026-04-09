import { Controller, Get, Query, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { ReportService } from './report.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
@ApiTags('报表')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportController {
  constructor(private service: ReportService) {}
  @Get('sales') salesReport(@Query() query: any) {
    return this.service.salesReport(query)
  }
  @Get('purchase') purchaseReport(@Query() query: any) {
    return this.service.purchaseReport(query)
  }
  @Get('inventory') inventoryReport(@Query() query: any) {
    return this.service.inventoryReport(query)
  }
  @Get('finance') financeReport(@Query() query: any) {
    return this.service.financeReport(query)
  }
}

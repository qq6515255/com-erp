import { Controller, Get, Query, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { ReconciliationService } from './reconciliation.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { ReconciliationQueryDto, ReconciliationDetailDto } from './dto/reconciliation.dto'

@ApiTags('对账')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reconciliation')
export class ReconciliationController {
  constructor(private service: ReconciliationService) {}

  @Get('customer-summary')
  @ApiOperation({ summary: '客户对账汇总' })
  getCustomerSummary(@Query() query: ReconciliationQueryDto) {
    return this.service.getCustomerSummary(query)
  }

  @Get('supplier-summary')
  @ApiOperation({ summary: '供应商对账汇总' })
  getSupplierSummary(@Query() query: ReconciliationQueryDto) {
    return this.service.getSupplierSummary(query)
  }

  @Get('detail')
  @ApiOperation({ summary: '对账明细' })
  getDetail(@Query() query: ReconciliationDetailDto) {
    return this.service.getDetail(query)
  }
}

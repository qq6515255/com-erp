import { Controller, Get, Post, Put, Param, Body, Query, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { PaymentService } from './payment.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { AuditLog } from '../../common/decorators/audit-log.decorator'

@ApiTags('收付款')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentController {
  constructor(private service: PaymentService) {}

  @Get()
  @ApiOperation({ summary: '收付款列表' })
  findAll(@Query() query: any) {
    return this.service.findAll(query)
  }

  @Get(':id')
  @ApiOperation({ summary: '收付款详情' })
  findById(@Param('id') id: string) {
    return this.service.findById(Number(id))
  }

  @Post()
  @AuditLog('payment', 'CREATE')
  @ApiOperation({ summary: '创建收付款' })
  create(@Body() body: any) {
    return this.service.create(body)
  }

  @Put(':id/confirm')
  @AuditLog('payment', 'CONFIRM')
  @ApiOperation({ summary: '确认收付款（更新关联单据已付金额）' })
  confirm(@Param('id') id: string, @Body() body: any) {
    return this.service.confirm(Number(id), body.userId)
  }

  @Put(':id/cancel')
  @AuditLog('payment', 'CANCEL')
  @ApiOperation({ summary: '作废收付款（回滚关联单据已付金额）' })
  cancel(@Param('id') id: string) {
    return this.service.cancel(Number(id))
  }
}

import { Controller, Get, Post, Put, Param, Body, Query, UseGuards, Req } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { BillService } from './bill.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { AuditLog } from '../../common/decorators/audit-log.decorator'
import { CreateBillDto } from './dto/bill.dto'
import { UpdateBillDto } from './dto/update-bill.dto'
import { CancelBillDto } from './dto/cancel-bill.dto'

@ApiTags('单据')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('bills')
export class BillController {
  constructor(private service: BillService) {}

  @Get()
  @ApiOperation({ summary: '获取单据列表' })
  findAll(@Query() query: any) {
    return this.service.findAll(query)
  }

  @Get('stats')
  @ApiOperation({ summary: '获取单据统计' })
  getStats(@Query() query: any) {
    return this.service.getStats(query)
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单据详情' })
  findById(@Param('id') id: string) {
    return this.service.findById(Number(id))
  }

  @Post()
  @AuditLog('bill', 'CREATE')
  @ApiOperation({ summary: '创建单据' })
  create(@Body() dto: CreateBillDto, @Req() req: any) {
    return this.service.create(dto, req.user.id)
  }

  @Put(':id')
  @AuditLog('bill', 'UPDATE')
  @ApiOperation({ summary: '更新单据（仅草稿状态）' })
  update(@Param('id') id: string, @Body() dto: UpdateBillDto, @Req() req: any) {
    return this.service.update(Number(id), dto, req.user.id)
  }

  @Put(':id/submit')
  @AuditLog('bill', 'SUBMIT')
  @ApiOperation({ summary: '提交单据' })
  submit(@Param('id') id: string, @Req() req: any) {
    return this.service.submit(Number(id), req.user.id)
  }

  @Put(':id/approve')
  @AuditLog('bill', 'APPROVE')
  @ApiOperation({ summary: '审核单据（触发库存变动和成本核算）' })
  approve(@Param('id') id: string, @Req() req: any) {
    return this.service.approve(Number(id), req.user.id)
  }

  @Put(':id/cancel')
  @AuditLog('bill', 'CANCEL')
  @ApiOperation({ summary: '作废单据' })
  cancel(@Param('id') id: string, @Body() dto: CancelBillDto) {
    return this.service.cancel(Number(id), dto.reason)
  }
}

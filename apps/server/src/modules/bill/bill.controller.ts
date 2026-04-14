import { Controller, Get, Post, Put, Param, Body, Query, UseGuards, Req } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { BillService } from './bill.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { RequirePermission } from '../../common/decorators/permission.decorator'
import { AuditLog } from '../../common/decorators/audit-log.decorator'
import { CreateBillDto } from './dto/bill.dto'
import { UpdateBillDto } from './dto/update-bill.dto'
import { CancelBillDto } from './dto/cancel-bill.dto'
import { BatchOperationDto, BatchCancelDto } from './dto/batch-operation.dto'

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

  // ============================================
  // 批量操作
  // ============================================

  @Post('batch/submit')
  @AuditLog('bill', 'BATCH_SUBMIT')
  @ApiOperation({ summary: '批量提交单据' })
  batchSubmit(@Body() dto: BatchOperationDto, @Req() req: any) {
    return this.service.batchSubmit(dto.ids, req.user.id)
  }

  @Post('batch/approve')
  @AuditLog('bill', 'BATCH_APPROVE')
  @ApiOperation({ summary: '批量审核单据' })
  batchApprove(@Body() dto: BatchOperationDto, @Req() req: any) {
    return this.service.batchApprove(dto.ids, req.user.id)
  }

  @Post('batch/cancel')
  @AuditLog('bill', 'BATCH_CANCEL')
  @ApiOperation({ summary: '批量作废单据' })
  batchCancel(@Body() dto: BatchCancelDto) {
    return this.service.batchCancel(dto.ids, dto.reason)
  }

  @Post('batch/delete')
  @AuditLog('bill', 'BATCH_DELETE')
  @ApiOperation({ summary: '批量删除单据（仅草稿）' })
  batchDelete(@Body() dto: BatchOperationDto) {
    return this.service.batchDelete(dto.ids)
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

  @Post(':id/reverse')
  @RequirePermission('bill:reverse')
  @AuditLog('bill', 'REVERSE')
  @ApiOperation({ summary: '红冲单据（生成冲销单据）' })
  reverse(@Param('id') id: string, @Req() req: any) {
    return this.service.reverse(Number(id), req.user.id)
  }

  @Post(':id/copy')
  @AuditLog('bill', 'COPY')
  @ApiOperation({ summary: '复制单据' })
  copy(@Param('id') id: string, @Body() body: { newBillType?: string }, @Req() req: any) {
    return this.service.copy(Number(id), req.user.id, body?.newBillType)
  }

  // ============================================
  // 单据引用链
  // ============================================

  @Get(':id/references')
  @ApiOperation({ summary: '获取单据引用链（该单据引用了哪些单据）' })
  getReferences(@Param('id') id: string) {
    return this.service.getReferences(Number(id))
  }

  @Get(':id/referenced-by')
  @ApiOperation({ summary: '获取被引用列表（哪些单据引用了该单据）' })
  getReferencedBy(@Param('id') id: string) {
    return this.service.getReferencedBy(Number(id))
  }

  @Post(':id/references')
  @AuditLog('bill', 'ADD_REFERENCE')
  @ApiOperation({ summary: '添加单据引用关联' })
  addReference(
    @Param('id') id: string,
    @Body() body: { sourceBillId: number; referenceType: string }
  ) {
    return this.service.addReference(body.sourceBillId, Number(id), body.referenceType)
  }
}

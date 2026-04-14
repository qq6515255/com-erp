import { Controller, Get, Post, Put, Param, Body, Query, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger'
import { BatchService } from './batch.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { PermissionGuard } from '../../common/guards/permission.guard'
import { RequirePermission } from '../../common/decorators/permission.decorator'
import { CreateBatchDto, UpdateBatchDto, BatchSelectDto } from './dto/batch.dto'
import { BatchStatus } from '@prisma/client'

@ApiTags('批次管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionGuard)
@Controller('batches')
export class BatchController {
  constructor(private service: BatchService) {}

  @Get()
  @ApiOperation({ summary: '批次列表' })
  @ApiQuery({ name: 'keyword', required: false, description: '搜索关键词' })
  @ApiQuery({ name: 'productId', required: false, description: '商品ID' })
  @ApiQuery({ name: 'warehouseId', required: false, description: '仓库ID' })
  @ApiQuery({ name: 'status', required: false, description: '批次状态' })
  findAll(@Query() query: any) {
    return this.service.findAll({
      keyword: query.keyword,
      productId: query.productId,
      warehouseId: query.warehouseId,
      status: query.status as BatchStatus,
      page: query.page,
      pageSize: query.pageSize,
    })
  }

  @Get('expiring')
  @ApiOperation({ summary: '即将过期批次预警' })
  @ApiQuery({ name: 'days', required: false, description: '预警天数（默认30天）' })
  getExpiring(@Query('days') days?: string) {
    return this.service.getExpiringBatches(days ? Number(days) : 30)
  }

  @Get('inventory')
  @ApiOperation({ summary: '批次库存查询' })
  @ApiQuery({ name: 'productId', required: false, description: '商品ID' })
  @ApiQuery({ name: 'warehouseId', required: false, description: '仓库ID' })
  getInventory(@Query() query: any) {
    return this.service.getInventory({
      productId: query.productId,
      warehouseId: query.warehouseId,
    })
  }

  @Post('select')
  @ApiOperation({ summary: '出库批次选择（FIFO/LIFO）' })
  selectForOutbound(@Body() dto: BatchSelectDto) {
    return this.service.selectForOutbound(dto)
  }

  @Post('update-expired')
  @RequirePermission('batch:manage')
  @ApiOperation({ summary: '更新过期批次状态' })
  updateExpiredStatus() {
    return this.service.updateExpiredStatus()
  }

  @Get(':id')
  @ApiOperation({ summary: '批次详情' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(Number(id))
  }

  @Post()
  @RequirePermission('batch:create')
  @ApiOperation({ summary: '创建批次' })
  create(@Body() dto: CreateBatchDto) {
    return this.service.create(dto)
  }

  @Put(':id')
  @RequirePermission('batch:edit')
  @ApiOperation({ summary: '更新批次' })
  update(@Param('id') id: string, @Body() dto: UpdateBatchDto) {
    return this.service.update(Number(id), dto)
  }
}

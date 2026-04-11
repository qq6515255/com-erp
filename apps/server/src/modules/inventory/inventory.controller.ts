import { Controller, Get, Post, Param, Body, Query, UseGuards, Req } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { InventoryService } from './inventory.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { PermissionGuard } from '../../common/guards/permission.guard'
import { RequirePermission } from '../../common/decorators/permission.decorator'
import { InventoryAdjustDto } from './dto/inventory.dto'

@ApiTags('库存')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionGuard)
@Controller('inventory')
export class InventoryController {
  constructor(private service: InventoryService) {}

  @Get()
  @ApiOperation({ summary: '库存列表' })
  findAll(@Query() query: any) {
    return this.service.findAll(query)
  }

  @Get('summary')
  @ApiOperation({ summary: '库存汇总（按商品维度）' })
  getSummary(@Query() query: any) {
    return this.service.getSummary(query)
  }

  @Get('transactions')
  @ApiOperation({ summary: '库存流水' })
  getTransactions(@Query() query: any) {
    return this.service.getTransactions(query)
  }

  @Get('alerts')
  @ApiOperation({ summary: '库存预警' })
  getAlerts(@Query() query: any) {
    return this.service.getAlerts(query)
  }

  @Get('product/:productId')
  @ApiOperation({ summary: '按商品查库存' })
  findByProduct(@Param('productId') productId: string) {
    return this.service.findByProduct(Number(productId))
  }

  @Post('adjust')
  @RequirePermission('inventory:adjust')
  @ApiOperation({ summary: '库存调整（盘点）' })
  adjust(@Body() dto: InventoryAdjustDto, @Req() req: any) {
    return this.service.adjust(dto, req.user.id)
  }

  @Post('check-alerts')
  @ApiOperation({ summary: '手动触发库存预警检查' })
  checkAlerts() {
    return this.service.checkAndCreateAlerts()
  }
}

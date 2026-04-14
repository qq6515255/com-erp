import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { WarehouseService } from './warehouse.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { CreateWarehouseDto, UpdateWarehouseDto } from './dto/warehouse.dto'
@ApiTags('仓库')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('warehouses')
export class WarehouseController {
  constructor(private service: WarehouseService) {}
  @Get() findAll(@Query() query: any) {
    return this.service.findAll(query)
  }
  @Get(':id') findById(@Param('id') id: string) {
    return this.service.findById(Number(id))
  }
  @Post() create(@Body() dto: CreateWarehouseDto) {
    return this.service.create(dto)
  }
  @Put(':id') update(@Param('id') id: string, @Body() dto: UpdateWarehouseDto) {
    return this.service.update(Number(id), dto)
  }
  @Delete(':id') remove(@Param('id') id: string) {
    return this.service.remove(Number(id))
  }
}

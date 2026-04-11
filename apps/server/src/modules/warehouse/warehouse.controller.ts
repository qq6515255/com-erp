import { Controller, Get, Post, Put, Param, Body, UseGuards } from '@nestjs/common'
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
  @Get() findAll() {
    return this.service.findAll()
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
}

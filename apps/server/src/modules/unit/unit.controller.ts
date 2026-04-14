import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { UnitService } from './unit.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { CreateUnitDto, UpdateUnitDto, QueryUnitDto } from './dto/unit.dto'

@ApiTags('单位')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('units')
export class UnitController {
  constructor(private unitService: UnitService) {}

  @Get()
  @ApiOperation({ summary: '获取单位列表' })
  findAll(@Query() query: QueryUnitDto) {
    return this.unitService.findAll(query)
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单个单位' })
  findById(@Param('id') id: string) {
    return this.unitService.findById(Number(id))
  }

  @Post()
  @ApiOperation({ summary: '创建单位' })
  create(@Body() dto: CreateUnitDto) {
    return this.unitService.create(dto)
  }

  @Put(':id')
  @ApiOperation({ summary: '更新单位' })
  update(@Param('id') id: string, @Body() dto: UpdateUnitDto) {
    return this.unitService.update(Number(id), dto)
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除单位' })
  remove(@Param('id') id: string) {
    return this.unitService.remove(Number(id))
  }
}

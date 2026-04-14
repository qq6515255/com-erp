import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { PrintTemplateService } from './print-template.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { CreatePrintTemplateDto, UpdatePrintTemplateDto, QueryPrintTemplateDto } from './dto'

@ApiTags('打印模板')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('print-templates')
export class PrintTemplateController {
  constructor(private service: PrintTemplateService) {}

  @Get()
  @ApiOperation({ summary: '获取打印模板列表' })
  findAll(@Query() query: QueryPrintTemplateDto) {
    return this.service.findAll(query)
  }

  @Get(':id')
  @ApiOperation({ summary: '获取打印模板详情' })
  findById(@Param('id') id: string) {
    return this.service.findById(Number(id))
  }

  @Post()
  @ApiOperation({ summary: '创建打印模板' })
  create(@Body() dto: CreatePrintTemplateDto) {
    return this.service.create(dto)
  }

  @Put(':id')
  @ApiOperation({ summary: '更新打印模板' })
  update(@Param('id') id: string, @Body() dto: UpdatePrintTemplateDto) {
    return this.service.update(Number(id), dto)
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除打印模板' })
  remove(@Param('id') id: string) {
    return this.service.remove(Number(id))
  }

  @Put(':id/default')
  @ApiOperation({ summary: '设置为默认模板' })
  setDefault(@Param('id') id: string) {
    return this.service.setDefault(Number(id))
  }
}

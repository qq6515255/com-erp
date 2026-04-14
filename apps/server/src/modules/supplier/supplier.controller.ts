import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { SupplierService } from './supplier.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { CreateSupplierDto } from '../customer/dto/customer.dto'
import { ImportSuppliersDto } from './dto/import-supplier.dto'

@ApiTags('供应商')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('suppliers')
export class SupplierController {
  constructor(private service: SupplierService) {}
  @Get() findAll(@Query() query: any) {
    return this.service.findAll(query)
  }
  @Post('import')
  @ApiOperation({ summary: '批量导入供应商' })
  import(@Body() dto: ImportSuppliersDto) {
    return this.service.importSuppliers(dto.items, dto.skipDuplicate)
  }
  @Get(':id') findById(@Param('id') id: string) {
    return this.service.findById(Number(id))
  }
  @Post() create(@Body() dto: CreateSupplierDto) {
    return this.service.create(dto)
  }
  @Put(':id') update(@Param('id') id: string, @Body() dto: CreateSupplierDto) {
    return this.service.update(Number(id), dto)
  }
  @Delete(':id') remove(@Param('id') id: string) {
    return this.service.remove(Number(id))
  }
}

import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { CustomerService } from './customer.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { CreateCustomerDto } from './dto/customer.dto'
import { ImportCustomersDto } from './dto/import-customer.dto'

@ApiTags('客户')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('customers')
export class CustomerController {
  constructor(private service: CustomerService) {}
  @Get() findAll(@Query() query: any) {
    return this.service.findAll(query)
  }
  @Post('import')
  @ApiOperation({ summary: '批量导入客户' })
  import(@Body() dto: ImportCustomersDto) {
    return this.service.importCustomers(dto.items, dto.skipDuplicate)
  }
  @Get(':id') findById(@Param('id') id: string) {
    return this.service.findById(Number(id))
  }
  @Post() create(@Body() dto: CreateCustomerDto) {
    return this.service.create(dto)
  }
  @Put(':id') update(@Param('id') id: string, @Body() dto: CreateCustomerDto) {
    return this.service.update(Number(id), dto)
  }
  @Delete(':id') remove(@Param('id') id: string) {
    return this.service.remove(Number(id))
  }
}

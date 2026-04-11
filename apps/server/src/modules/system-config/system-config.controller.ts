import { Controller, Get, Put, Param, Body, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { SystemConfigService } from './system-config.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { UpsertConfigDto, UpdateCompanyDto, UpdateBillNoRuleDto } from './dto/system-config.dto'
@ApiTags('系统配置')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('system')
export class SystemConfigController {
  constructor(private service: SystemConfigService) {}
  @Get('config') getAll() {
    return this.service.getAll()
  }
  @Put('config/:key') upsert(@Param('key') key: string, @Body() dto: UpsertConfigDto) {
    return this.service.upsert(key, dto.value, dto.description)
  }
  @Get('company') getCompany() {
    return this.service.getCompany()
  }
  @Put('company/:id') updateCompany(@Param('id') id: string, @Body() dto: UpdateCompanyDto) {
    return this.service.updateCompany(Number(id), dto)
  }
  @Get('bill-no-rules') getBillNoRules() {
    return this.service.getBillNoRules()
  }
  @Put('bill-no-rules/:id')
  @ApiOperation({ summary: '更新编号规则' })
  updateBillNoRule(@Param('id') id: string, @Body() dto: UpdateBillNoRuleDto) {
    return this.service.updateBillNoRule(Number(id), dto)
  }
}

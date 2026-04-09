import { Controller, Get, Put, Param, Body, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { SystemConfigService } from './system-config.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
@ApiTags('系统配置')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('system')
export class SystemConfigController {
  constructor(private service: SystemConfigService) {}
  @Get('config') getAll() {
    return this.service.getAll()
  }
  @Put('config/:key') upsert(@Param('key') key: string, @Body() body: any) {
    return this.service.upsert(key, body.value, body.description)
  }
  @Get('company') getCompany() {
    return this.service.getCompany()
  }
  @Put('company/:id') updateCompany(@Param('id') id: string, @Body() body: any) {
    return this.service.updateCompany(Number(id), body)
  }
  @Get('bill-no-rules') getBillNoRules() {
    return this.service.getBillNoRules()
  }
}

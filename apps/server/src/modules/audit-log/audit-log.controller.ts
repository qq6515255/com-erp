import { Controller, Get, Query, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { AuditLogService } from './audit-log.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
@ApiTags('审计日志')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('audit-logs')
export class AuditLogController {
  constructor(private service: AuditLogService) {}
  @Get() findAll(@Query() query: any) {
    return this.service.findAll(query)
  }
}

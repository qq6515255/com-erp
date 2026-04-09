import { Controller, Get, Put, Param, Query, UseGuards, Req } from '@nestjs/common'
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { NotificationService } from './notification.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
@ApiTags('通知')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationController {
  constructor(private service: NotificationService) {}
  @Get() findAll(@Req() req: any, @Query() query: any) {
    return this.service.findByUser(req.user.id, query)
  }
  @Get('unread-count') getUnreadCount(@Req() req: any) {
    return this.service.getUnreadCount(req.user.id)
  }
  @Put(':id/read') markRead(@Param('id') id: string, @Req() req: any) {
    return this.service.markRead(Number(id), req.user.id)
  }
  @Put('read-all') markAllRead(@Req() req: any) {
    return this.service.markAllRead(req.user.id)
  }
}

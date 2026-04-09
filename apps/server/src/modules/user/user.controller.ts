import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { UserService } from './user.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { PermissionGuard } from '../../common/guards/permission.guard'
import { RequirePermission } from '../../common/decorators/permission.decorator'
import { AuditLog } from '../../common/decorators/audit-log.decorator'
import { CreateUserDto, UpdateUserDto, ChangePasswordDto, ResetPasswordDto } from './dto/user.dto'

@ApiTags('用户')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionGuard)
@Controller('users')
export class UserController {
  constructor(private userService: UserService) {}

  @Get()
  @RequirePermission('system:user-manage')
  @ApiOperation({ summary: '获取用户列表' })
  findAll(@Query() query: { keyword?: string; page?: number; pageSize?: number }) {
    return this.userService.findAll(query)
  }

  @Get(':id')
  @ApiOperation({ summary: '获取用户详情' })
  findById(@Param('id') id: string) {
    return this.userService.findById(Number(id))
  }

  @Post()
  @RequirePermission('system:user-manage')
  @AuditLog('user', 'CREATE')
  @ApiOperation({ summary: '创建用户' })
  create(@Body() dto: CreateUserDto) {
    return this.userService.create(dto)
  }

  @Put(':id')
  @RequirePermission('system:user-manage')
  @AuditLog('user', 'UPDATE')
  @ApiOperation({ summary: '更新用户' })
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.userService.update(Number(id), dto)
  }

  @Delete(':id')
  @RequirePermission('system:user-manage')
  @AuditLog('user', 'DELETE')
  @ApiOperation({ summary: '删除用户' })
  remove(@Param('id') id: string) {
    return this.userService.remove(Number(id))
  }

  @Put(':id/password')
  @AuditLog('user', 'CHANGE_PASSWORD')
  @ApiOperation({ summary: '修改密码' })
  changePassword(@Param('id') id: string, @Body() dto: ChangePasswordDto, @Req() req: any) {
    return this.userService.changePassword(Number(id), dto, req.user.id)
  }

  @Post(':id/reset-password')
  @RequirePermission('system:user-manage')
  @AuditLog('user', 'RESET_PASSWORD')
  @ApiOperation({ summary: '重置密码' })
  resetPassword(@Param('id') id: string, @Body() dto: ResetPasswordDto) {
    return this.userService.resetPassword(Number(id), dto.newPassword)
  }
}

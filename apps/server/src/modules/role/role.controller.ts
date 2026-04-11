import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { RoleService } from './role.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { PermissionGuard } from '../../common/guards/permission.guard'
import { RequirePermission } from '../../common/decorators/permission.decorator'
import { AuditLog } from '../../common/decorators/audit-log.decorator'
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto'

@ApiTags('角色')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionGuard)
@Controller('roles')
export class RoleController {
  constructor(private service: RoleService) {}

  @Get()
  @RequirePermission('system:role-manage')
  @ApiOperation({ summary: '获取角色列表' })
  findAll(@Query() query: { keyword?: string; page?: number; pageSize?: number }) {
    return this.service.findAll(query)
  }

  @Get('permissions')
  @RequirePermission('system:role-manage')
  @ApiOperation({ summary: '获取所有权限列表' })
  getAllPermissions() {
    return this.service.getAllPermissions()
  }

  @Get(':id')
  @RequirePermission('system:role-manage')
  @ApiOperation({ summary: '获取角色详情' })
  findById(@Param('id') id: string) {
    return this.service.findById(Number(id))
  }

  @Post()
  @RequirePermission('system:role-manage')
  @AuditLog('role', 'CREATE')
  @ApiOperation({ summary: '创建角色' })
  create(@Body() dto: CreateRoleDto) {
    return this.service.create(dto)
  }

  @Put(':id')
  @RequirePermission('system:role-manage')
  @AuditLog('role', 'UPDATE')
  @ApiOperation({ summary: '更新角色' })
  update(@Param('id') id: string, @Body() dto: UpdateRoleDto) {
    return this.service.update(Number(id), dto)
  }

  @Delete(':id')
  @RequirePermission('system:role-manage')
  @AuditLog('role', 'DELETE')
  @ApiOperation({ summary: '删除角色' })
  remove(@Param('id') id: string) {
    return this.service.remove(Number(id))
  }
}

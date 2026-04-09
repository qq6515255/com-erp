import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { PERMISSION_KEY } from '../decorators/permission.decorator'

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermission = this.reflector.getAllAndOverride<string>(PERMISSION_KEY, [
      context.getHandler(),
      context.getClass(),
    ])

    if (!requiredPermission) {
      return true
    }

    const { user } = context.switchToHttp().getRequest()
    if (!user || !user.permissions) {
      throw new ForbiddenException('没有权限执行此操作')
    }

    const hasPermission = user.permissions.includes(requiredPermission)
    if (!hasPermission) {
      throw new ForbiddenException(`缺少权限: ${requiredPermission}`)
    }

    return true
  }
}

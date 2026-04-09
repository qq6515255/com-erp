import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common'
import { Observable, tap } from 'rxjs'
import { prisma } from '@dream-crm/database'
import { Reflector } from '@nestjs/core'
import { AUDIT_LOG_KEY } from '../decorators/audit-log.decorator'

export interface AuditLogConfig {
  module: string
  action: string
}

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(private reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const config = this.reflector.get<AuditLogConfig>(AUDIT_LOG_KEY, context.getHandler())
    if (!config) {
      return next.handle()
    }

    const request = context.switchToHttp().getRequest()
    const user = request.user
    const userId = user?.id || null
    const ip = request.ip || request.headers['x-forwarded-for'] || null
    const userAgent = request.headers['user-agent'] || null

    // 获取目标 ID（从路由参数）
    const targetId = request.params?.id ? Number(request.params.id) : null
    const targetType = context.getClass().name.replace('Controller', '')

    return next.handle().pipe(
      tap(async (result) => {
        try {
          await prisma.auditLog.create({
            data: {
              userId,
              module: config.module,
              action: config.action,
              targetType,
              targetId,
              afterData: result ? JSON.parse(JSON.stringify(result)) : null,
              ip: typeof ip === 'string' ? ip : String(ip),
              userAgent,
            },
          })
        } catch (e) {
          // 审计日志写入失败不应影响主流程
          console.error('审计日志写入失败:', e)
        }
      })
    )
  }
}

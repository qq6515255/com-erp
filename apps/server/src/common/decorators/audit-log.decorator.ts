import { SetMetadata } from '@nestjs/common'

export const AUDIT_LOG_KEY = 'audit_log'

export interface AuditLogConfig {
  module: string
  action: string
}

export const AuditLog = (module: string, action: string) =>
  SetMetadata(AUDIT_LOG_KEY, { module, action } as AuditLogConfig)

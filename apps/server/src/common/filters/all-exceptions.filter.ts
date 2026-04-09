import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common'
import { Response, Request } from 'express'

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name)

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const request = ctx.getRequest<Request>()

    let status = HttpStatus.INTERNAL_SERVER_ERROR
    let message = '服务器内部错误'
    let code = -1

    if (exception instanceof HttpException) {
      status = exception.getStatus()
      code = status
      const exceptionResponse = exception.getResponse()

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse
      } else if (typeof exceptionResponse === 'object') {
        const resp = exceptionResponse as Record<string, unknown>
        // class-validator 的验证错误格式
        if (Array.isArray(resp.message)) {
          message = resp.message.join('; ')
        } else {
          message = (resp.message as string) || message
        }
      }
    } else if (exception instanceof Error) {
      message = exception.message
      this.logger.error(
        `${request.method} ${request.url} - ${status} - ${message}`,
        exception.stack
      )
    }

    if (status < 500) {
      this.logger.warn(`${request.method} ${request.url} - ${status} - ${message}`)
    }

    response.status(status).json({
      code,
      message,
      data: null,
      timestamp: new Date().toISOString(),
      path: request.url,
    })
  }
}

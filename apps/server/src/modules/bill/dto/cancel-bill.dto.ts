import { IsOptional, IsString } from 'class-validator'
import { ApiPropertyOptional } from '@nestjs/swagger'

export class CancelBillDto {
  @ApiPropertyOptional({ description: '作废原因' })
  @IsOptional()
  @IsString()
  reason?: string
}

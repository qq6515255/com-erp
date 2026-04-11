import { IsNumber } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'
import { Type } from 'class-transformer'

export class ConfirmPaymentDto {
  @ApiProperty({ description: '确认人用户ID' })
  @Type(() => Number)
  @IsNumber()
  userId: number
}

import { IsArray, IsNumber, IsOptional, IsString, ArrayMinSize } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'

export class BatchOperationDto {
  @ApiProperty({ description: '单据ID列表', type: [Number] })
  @IsArray()
  @ArrayMinSize(1, { message: '至少选择一个单据' })
  @IsNumber({}, { each: true, message: '单据ID必须为数字' })
  ids: number[]
}

export class BatchCancelDto extends BatchOperationDto {
  @ApiPropertyOptional({ description: '作废原因' })
  @IsOptional()
  @IsString()
  reason?: string
}

export interface BatchOperationResult {
  success: number
  failed: number
  errors?: Array<{ id: number; reason: string }>
}

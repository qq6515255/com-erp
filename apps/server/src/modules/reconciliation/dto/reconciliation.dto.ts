import { IsString, IsOptional } from 'class-validator'
import { ApiPropertyOptional } from '@nestjs/swagger'

export class ReconciliationQueryDto {
  @ApiPropertyOptional({ description: '搜索关键词' })
  @IsOptional()
  @IsString()
  keyword?: string

  @ApiPropertyOptional({ description: '开始日期' })
  @IsOptional()
  @IsString()
  startDate?: string

  @ApiPropertyOptional({ description: '结束日期' })
  @IsOptional()
  @IsString()
  endDate?: string
}

export class ReconciliationDetailDto extends ReconciliationQueryDto {
  @ApiPropertyOptional({ description: '客户ID' })
  @IsOptional()
  customerId?: number

  @ApiPropertyOptional({ description: '供应商ID' })
  @IsOptional()
  supplierId?: number
}

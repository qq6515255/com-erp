import { IsString, IsNumber, IsOptional, IsEnum, IsDateString, IsPositive } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import { BatchStatus } from '@prisma/client'

// 创建批次 DTO
export class CreateBatchDto {
  @ApiProperty({ description: '批次号' })
  @IsString()
  batchNo: string

  @ApiProperty({ description: '商品ID' })
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  productId: number

  @ApiProperty({ description: '仓库ID' })
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  warehouseId: number

  @ApiPropertyOptional({ description: '生产日期' })
  @IsOptional()
  @IsDateString()
  productionDate?: string

  @ApiPropertyOptional({ description: '过期日期' })
  @IsOptional()
  @IsDateString()
  expiryDate?: string

  @ApiProperty({ description: '数量' })
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  quantity: number
}

// 更新批次 DTO
export class UpdateBatchDto {
  @ApiPropertyOptional({ description: '批次号' })
  @IsOptional()
  @IsString()
  batchNo?: string

  @ApiPropertyOptional({ description: '生产日期' })
  @IsOptional()
  @IsDateString()
  productionDate?: string

  @ApiPropertyOptional({ description: '过期日期' })
  @IsOptional()
  @IsDateString()
  expiryDate?: string

  @ApiPropertyOptional({ description: '数量' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  quantity?: number

  @ApiPropertyOptional({ description: '状态', enum: BatchStatus })
  @IsOptional()
  @IsEnum(BatchStatus)
  status?: BatchStatus
}

// 批次选择 DTO（出库时使用）
export class BatchSelectDto {
  @ApiProperty({ description: '商品ID' })
  @Type(() => Number)
  @IsNumber()
  productId: number

  @ApiProperty({ description: '仓库ID' })
  @Type(() => Number)
  @IsNumber()
  warehouseId: number

  @ApiProperty({ description: '需要出库数量' })
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  requiredQty: number

  @ApiPropertyOptional({ description: '出库策略：FIFO/LIFO', default: 'FIFO' })
  @IsOptional()
  @IsString()
  strategy?: 'FIFO' | 'LIFO'
}

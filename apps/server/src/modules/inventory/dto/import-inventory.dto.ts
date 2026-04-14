import {
  IsArray,
  ValidateNested,
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  Min,
} from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'

/**
 * 单个期初库存导入数据项
 */
export class ImportInitialInventoryItemDto {
  @ApiProperty({ description: '商品编码（必填）' })
  @IsString()
  productCode: string

  @ApiProperty({ description: '仓库编码（必填）' })
  @IsString()
  warehouseCode: string

  @ApiProperty({ description: '数量（必填）' })
  @Type(() => Number)
  @IsNumber()
  quantity: number

  @ApiPropertyOptional({ description: '成本价' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  costPrice?: number

  @ApiPropertyOptional({ description: '单位名称（用于匹配单位）' })
  @IsOptional()
  @IsString()
  unitName?: string

  @ApiPropertyOptional({ description: '批次号' })
  @IsOptional()
  @IsString()
  batchNo?: string
}

/**
 * 期初库存批量导入请求 DTO
 */
export class ImportInitialInventoryDto {
  @ApiProperty({ description: '期初库存数据列表', type: [ImportInitialInventoryItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImportInitialInventoryItemDto)
  items: ImportInitialInventoryItemDto[]

  @ApiPropertyOptional({ description: '是否跳过已存在库存（默认false，遇到则报错）' })
  @IsOptional()
  @IsBoolean()
  skipExisting?: boolean
}

/**
 * 导入结果项
 */
export class ImportInventoryResultItemDto {
  /** Excel 行号（从2开始，1是表头） */
  row: number

  /** 商品编码 */
  productCode: string

  /** 仓库编码 */
  warehouseCode: string

  /** 是否成功 */
  success: boolean

  /** 错误信息 */
  error?: string

  /** 创建的库存ID（成功时） */
  inventoryId?: number
}

/**
 * 期初库存批量导入结果 DTO
 */
export class ImportInitialInventoryResultDto {
  /** 总数 */
  total: number

  /** 成功数 */
  successCount: number

  /** 失败数 */
  failCount: number

  /** 详细结果 */
  results: ImportInventoryResultItemDto[]
}

import {
  IsArray,
  ValidateNested,
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  MaxLength,
  Min,
} from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'

/**
 * 单个商品导入数据项
 */
export class ImportProductItemDto {
  @ApiProperty({ description: '商品编码（必填）' })
  @IsString()
  @MaxLength(50)
  code: string

  @ApiProperty({ description: '商品名称（必填）' })
  @IsString()
  @MaxLength(200)
  name: string

  @ApiPropertyOptional({ description: '简称' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  shortName?: string

  @ApiPropertyOptional({ description: '分类名称（用于匹配分类ID）' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  categoryName?: string

  @ApiPropertyOptional({ description: '规格' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  spec?: string

  @ApiPropertyOptional({ description: '型号' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  model?: string

  @ApiPropertyOptional({ description: '产地' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  origin?: string

  @ApiPropertyOptional({ description: '条码' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  barcode?: string

  @ApiPropertyOptional({ description: '默认单位名称（用于匹配单位ID）' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  unitName?: string

  @ApiPropertyOptional({ description: '最低库存' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minStock?: number

  @ApiPropertyOptional({ description: '最高库存' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxStock?: number

  @ApiPropertyOptional({ description: '状态（默认启用）' })
  @IsOptional()
  @IsBoolean()
  status?: boolean

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  notes?: string
}

/**
 * 商品批量导入请求 DTO
 */
export class ImportProductsDto {
  @ApiProperty({ description: '商品数据列表', type: [ImportProductItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImportProductItemDto)
  items: ImportProductItemDto[]

  @ApiPropertyOptional({ description: '是否跳过重复编码（默认false，遇到重复则报错）' })
  @IsOptional()
  @IsBoolean()
  skipDuplicate?: boolean
}

/**
 * 导入结果项
 */
export class ImportResultItemDto {
  /** Excel 行号（从2开始，1是表头） */
  row: number

  /** 商品编码 */
  code: string

  /** 商品名称 */
  name: string

  /** 是否成功 */
  success: boolean

  /** 错误信息 */
  error?: string

  /** 创建的商品ID（成功时） */
  productId?: number
}

/**
 * 商品批量导入结果 DTO
 */
export class ImportProductsResultDto {
  /** 总数 */
  total: number

  /** 成功数 */
  successCount: number

  /** 失败数 */
  failCount: number

  /** 详细结果 */
  results: ImportResultItemDto[]
}

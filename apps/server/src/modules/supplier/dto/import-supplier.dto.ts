import {
  IsArray,
  ValidateNested,
  IsString,
  IsOptional,
  IsBoolean,
  MaxLength,
} from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'

/**
 * 单个供应商导入数据项
 */
export class ImportSupplierItemDto {
  @ApiProperty({ description: '供应商编码（必填）' })
  @IsString()
  @MaxLength(50)
  code: string

  @ApiProperty({ description: '供应商名称（必填）' })
  @IsString()
  @MaxLength(200)
  name: string

  @ApiPropertyOptional({ description: '简称' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  shortName?: string

  @ApiPropertyOptional({ description: '联系人' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  contactPerson?: string

  @ApiPropertyOptional({ description: '电话' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string

  @ApiPropertyOptional({ description: '手机' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  mobile?: string

  @ApiPropertyOptional({ description: '地址' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  address?: string

  @ApiPropertyOptional({ description: '区域' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  area?: string

  @ApiPropertyOptional({ description: '开户银行' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  bankName?: string

  @ApiPropertyOptional({ description: '银行账号' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  bankAccount?: string

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  notes?: string
}

/**
 * 供应商批量导入请求 DTO
 */
export class ImportSuppliersDto {
  @ApiProperty({ description: '供应商数据列表', type: [ImportSupplierItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImportSupplierItemDto)
  items: ImportSupplierItemDto[]

  @ApiPropertyOptional({ description: '是否跳过重复编码（默认false，遇到重复则报错）' })
  @IsOptional()
  @IsBoolean()
  skipDuplicate?: boolean
}

/**
 * 导入结果项
 */
export class ImportSupplierResultItemDto {
  /** Excel 行号（从2开始，1是表头） */
  row: number

  /** 供应商编码 */
  code: string

  /** 供应商名称 */
  name: string

  /** 是否成功 */
  success: boolean

  /** 错误信息 */
  error?: string

  /** 创建的供应商ID（成功时） */
  supplierId?: number
}

/**
 * 供应商批量导入结果 DTO
 */
export class ImportSuppliersResultDto {
  /** 总数 */
  total: number

  /** 成功数 */
  successCount: number

  /** 失败数 */
  failCount: number

  /** 详细结果 */
  results: ImportSupplierResultItemDto[]
}

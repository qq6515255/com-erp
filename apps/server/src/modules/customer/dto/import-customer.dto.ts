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
 * 单个客户导入数据项
 */
export class ImportCustomerItemDto {
  @ApiProperty({ description: '客户编码（必填）' })
  @IsString()
  @MaxLength(50)
  code: string

  @ApiProperty({ description: '客户名称（必填）' })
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

  @ApiPropertyOptional({ description: '等级' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  level?: string

  @ApiPropertyOptional({ description: '信用额度' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  creditLimit?: number

  @ApiPropertyOptional({ description: '账期(天)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  paymentDays?: number

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  notes?: string
}

/**
 * 客户批量导入请求 DTO
 */
export class ImportCustomersDto {
  @ApiProperty({ description: '客户数据列表', type: [ImportCustomerItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImportCustomerItemDto)
  items: ImportCustomerItemDto[]

  @ApiPropertyOptional({ description: '是否跳过重复编码（默认false，遇到重复则报错）' })
  @IsOptional()
  @IsBoolean()
  skipDuplicate?: boolean
}

/**
 * 导入结果项
 */
export class ImportCustomerResultItemDto {
  /** Excel 行号（从2开始，1是表头） */
  row: number

  /** 客户编码 */
  code: string

  /** 客户名称 */
  name: string

  /** 是否成功 */
  success: boolean

  /** 错误信息 */
  error?: string

  /** 创建的客户ID（成功时） */
  customerId?: number
}

/**
 * 客户批量导入结果 DTO
 */
export class ImportCustomersResultDto {
  /** 总数 */
  total: number

  /** 成功数 */
  successCount: number

  /** 失败数 */
  failCount: number

  /** 详细结果 */
  results: ImportCustomerResultItemDto[]
}

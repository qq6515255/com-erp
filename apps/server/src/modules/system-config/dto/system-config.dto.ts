import { IsString, IsOptional, IsNumber, MaxLength } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'

export class UpsertConfigDto {
  @ApiProperty({ description: '配置值' })
  @IsString()
  value: string

  @ApiPropertyOptional({ description: '配置描述' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  description?: string
}

export class UpdateCompanyDto {
  @ApiProperty({ description: '公司名称' })
  @IsString()
  @MaxLength(200)
  name: string

  @ApiPropertyOptional({ description: '公司简称' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  shortName?: string

  @ApiPropertyOptional({ description: '税号' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  taxNo?: string

  @ApiPropertyOptional({ description: '地址' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  address?: string

  @ApiPropertyOptional({ description: '电话' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string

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

  @ApiPropertyOptional({ description: 'Logo' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  logo?: string
}

export class UpdateBillNoRuleDto {
  @ApiPropertyOptional({ description: '前缀' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  prefix?: string

  @ApiPropertyOptional({ description: '日期格式' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  dateFormat?: string

  @ApiPropertyOptional({ description: '序号长度' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  seqLength?: number

  @ApiPropertyOptional({ description: '重置规则' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  resetRule?: string
}

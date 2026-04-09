import { IsString, IsOptional, IsNumber, MaxLength } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'

export class CreateCustomerDto {
  @ApiProperty({ description: '客户编码' })
  @IsString()
  @MaxLength(50)
  code: string

  @ApiProperty({ description: '客户名称' })
  @IsString()
  @MaxLength(200)
  name: string

  @ApiPropertyOptional({ description: '简称' })
  @IsOptional()
  @IsString()
  shortName?: string

  @ApiPropertyOptional({ description: '分类ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  categoryId?: number

  @ApiPropertyOptional({ description: '联系人' })
  @IsOptional()
  @IsString()
  contactPerson?: string

  @ApiPropertyOptional({ description: '电话' })
  @IsOptional()
  @IsString()
  phone?: string

  @ApiPropertyOptional({ description: '手机' })
  @IsOptional()
  @IsString()
  mobile?: string

  @ApiPropertyOptional({ description: '地址' })
  @IsOptional()
  @IsString()
  address?: string

  @ApiPropertyOptional({ description: '区域' })
  @IsOptional()
  @IsString()
  area?: string

  @ApiPropertyOptional({ description: '等级' })
  @IsOptional()
  @IsString()
  level?: string

  @ApiPropertyOptional({ description: '信用额度' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  creditLimit?: number

  @ApiPropertyOptional({ description: '账期(天)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  paymentDays?: number

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  notes?: string
}

export class CreateSupplierDto {
  @ApiProperty({ description: '供应商编码' })
  @IsString()
  @MaxLength(50)
  code: string

  @ApiProperty({ description: '供应商名称' })
  @IsString()
  @MaxLength(200)
  name: string

  @ApiPropertyOptional({ description: '简称' })
  @IsOptional()
  @IsString()
  shortName?: string

  @ApiPropertyOptional({ description: '联系人' })
  @IsOptional()
  @IsString()
  contactPerson?: string

  @ApiPropertyOptional({ description: '电话' })
  @IsOptional()
  @IsString()
  phone?: string

  @ApiPropertyOptional({ description: '手机' })
  @IsOptional()
  @IsString()
  mobile?: string

  @ApiPropertyOptional({ description: '地址' })
  @IsOptional()
  @IsString()
  address?: string

  @ApiPropertyOptional({ description: '区域' })
  @IsOptional()
  @IsString()
  area?: string

  @ApiPropertyOptional({ description: '开户银行' })
  @IsOptional()
  @IsString()
  bankName?: string

  @ApiPropertyOptional({ description: '银行账号' })
  @IsOptional()
  @IsString()
  bankAccount?: string

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  notes?: string
}

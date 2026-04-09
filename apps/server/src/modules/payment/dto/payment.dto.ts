import { IsString, IsOptional, IsNumber, IsArray, ValidateNested } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'

export class CreatePaymentItemDto {
  @ApiPropertyOptional({ description: '关联单据ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  billId?: number

  @ApiPropertyOptional({ description: '关联单据号' })
  @IsOptional()
  @IsString()
  billNo?: string

  @ApiPropertyOptional({ description: '单据金额' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  billAmount?: number

  @ApiPropertyOptional({ description: '已付金额' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  paidAmount?: number

  @ApiProperty({ description: '本次金额' })
  @Type(() => Number)
  @IsNumber()
  thisAmount: number

  @ApiPropertyOptional({ description: '余额' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  surplus?: number

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  notes?: string
}

export class CreatePaymentDto {
  @ApiProperty({ description: '收付款类型: PAYMENT_IN=收款, PAYMENT_OUT=付款' })
  @IsString()
  paymentType: string

  @ApiPropertyOptional({ description: '付款方式' })
  @IsOptional()
  @IsString()
  paymentMode?: string

  @ApiPropertyOptional({ description: '客户ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  customerId?: number

  @ApiPropertyOptional({ description: '供应商ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  supplierId?: number

  @ApiProperty({ description: '总金额' })
  @Type(() => Number)
  @IsNumber()
  totalAmount: number

  @ApiProperty({ description: '单据日期' })
  @IsString()
  billDate: string

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  notes?: string

  @ApiProperty({ description: '明细列表', type: [CreatePaymentItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePaymentItemDto)
  items: CreatePaymentItemDto[]
}

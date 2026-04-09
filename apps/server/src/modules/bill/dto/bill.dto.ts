import {
  IsString,
  IsOptional,
  IsNumber,
  IsArray,
  ValidateNested,
  IsDateString,
} from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'

export class CreateBillItemDto {
  @ApiProperty({ description: '行号' })
  @Type(() => Number)
  @IsNumber()
  lineNo: number

  @ApiProperty({ description: '商品ID' })
  @Type(() => Number)
  @IsNumber()
  productId: number

  @ApiProperty({ description: '数量' })
  @Type(() => Number)
  @IsNumber()
  qty: number

  @ApiProperty({ description: '单位ID' })
  @Type(() => Number)
  @IsNumber()
  unitId: number

  @ApiPropertyOptional({ description: '基本数量' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  baseQty?: number

  @ApiPropertyOptional({ description: '损耗率' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  lossRate?: number

  @ApiProperty({ description: '单价' })
  @Type(() => Number)
  @IsNumber()
  price: number

  @ApiPropertyOptional({ description: '成本价' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  costPrice?: number

  @ApiProperty({ description: '金额' })
  @Type(() => Number)
  @IsNumber()
  amount: number

  @ApiPropertyOptional({ description: '税率' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  taxRate?: number

  @ApiPropertyOptional({ description: '税额' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  taxAmount?: number

  @ApiPropertyOptional({ description: '仓库ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  warehouseId?: number

  @ApiPropertyOptional({ description: '批号' })
  @IsOptional()
  @IsString()
  batchNo?: string

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  notes?: string
}

export class CreateBillDto {
  @ApiProperty({ description: '单据类型' })
  @IsString()
  billType: string

  @ApiProperty({ description: '单据日期' })
  @IsDateString()
  billDate: string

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

  @ApiPropertyOptional({ description: '仓库ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  warehouseId?: number

  @ApiPropertyOptional({ description: '交货日期' })
  @IsOptional()
  @IsDateString()
  deliveryDate?: string

  @ApiPropertyOptional({ description: '交货方式' })
  @IsOptional()
  @IsString()
  deliveryMethod?: string

  @ApiPropertyOptional({ description: '经手人' })
  @IsOptional()
  @IsString()
  handler?: string

  @ApiPropertyOptional({ description: '部门' })
  @IsOptional()
  @IsString()
  department?: string

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  notes?: string

  @ApiProperty({ description: '明细列表', type: [CreateBillItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateBillItemDto)
  items: CreateBillItemDto[]
}

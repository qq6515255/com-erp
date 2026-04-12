import {
  IsString,
  IsOptional,
  IsNumber,
  IsArray,
  ValidateNested,
  IsDateString,
} from 'class-validator'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'

export class UpdateBillItemDto {
  @ApiPropertyOptional({ description: '行号' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  lineNo?: number

  @ApiPropertyOptional({ description: '商品ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  productId?: number

  @ApiPropertyOptional({ description: '数量' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  qty?: number

  @ApiPropertyOptional({ description: '单位ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  unitId?: number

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

  @ApiPropertyOptional({ description: '单价' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  price?: number

  @ApiPropertyOptional({ description: '成本价' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  costPrice?: number

  @ApiPropertyOptional({ description: '参考价' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  referencePrice?: number

  @ApiPropertyOptional({ description: '金额' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  amount?: number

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

export class UpdateBillDto {
  @ApiPropertyOptional({ description: '单据日期' })
  @IsOptional()
  @IsDateString()
  billDate?: string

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

  @ApiPropertyOptional({ description: '优惠金额' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  discountAmount?: number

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

  @ApiPropertyOptional({ description: '明细列表', type: [UpdateBillItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateBillItemDto)
  items?: UpdateBillItemDto[]
}

import { IsString, IsOptional, IsNumber, IsBoolean, MaxLength } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'

export class CreateProductDto {
  @ApiProperty({ description: '商品编码' })
  @IsString()
  @MaxLength(50)
  code: string

  @ApiProperty({ description: '商品名称' })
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

  @ApiPropertyOptional({ description: '规格' })
  @IsOptional()
  @IsString()
  spec?: string

  @ApiPropertyOptional({ description: '型号' })
  @IsOptional()
  @IsString()
  model?: string

  @ApiPropertyOptional({ description: '产地' })
  @IsOptional()
  @IsString()
  origin?: string

  @ApiPropertyOptional({ description: '条码' })
  @IsOptional()
  @IsString()
  barcode?: string

  @ApiPropertyOptional({ description: '默认单位ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  defaultUnitId?: number

  @ApiPropertyOptional({ description: '采购单位ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  purchaseUnitId?: number

  @ApiPropertyOptional({ description: '最低库存' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minStock?: number

  @ApiPropertyOptional({ description: '最高库存' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxStock?: number

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  notes?: string
}

export class UpdateProductDto {
  @ApiPropertyOptional({ description: '商品名称' })
  @IsOptional()
  @IsString()
  name?: string

  @ApiPropertyOptional({ description: '简称' })
  @IsOptional()
  @IsString()
  shortName?: string

  @ApiPropertyOptional({ description: '分类ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  categoryId?: number

  @ApiPropertyOptional({ description: '规格' })
  @IsOptional()
  @IsString()
  spec?: string

  @ApiPropertyOptional({ description: '型号' })
  @IsOptional()
  @IsString()
  model?: string

  @ApiPropertyOptional({ description: '产地' })
  @IsOptional()
  @IsString()
  origin?: string

  @ApiPropertyOptional({ description: '条码' })
  @IsOptional()
  @IsString()
  barcode?: string

  @ApiPropertyOptional({ description: '默认单位ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  defaultUnitId?: number

  @ApiPropertyOptional({ description: '采购单位ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  purchaseUnitId?: number

  @ApiPropertyOptional({ description: '最低库存' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minStock?: number

  @ApiPropertyOptional({ description: '最高库存' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxStock?: number

  @ApiPropertyOptional({ description: '状态' })
  @IsOptional()
  @IsBoolean()
  status?: boolean

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  notes?: string
}

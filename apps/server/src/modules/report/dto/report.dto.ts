import { IsString, IsOptional, IsNumber, IsDateString, IsIn } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'

/**
 * 报表查询基础 DTO
 */
export class ReportQueryDto {
  @ApiPropertyOptional({ description: '开始日期', example: '2024-01-01' })
  @IsOptional()
  @IsDateString()
  startDate?: string

  @ApiPropertyOptional({ description: '结束日期', example: '2024-12-31' })
  @IsOptional()
  @IsDateString()
  endDate?: string
}

/**
 * 销售报表查询 DTO
 */
export class SalesReportQueryDto extends ReportQueryDto {
  @ApiPropertyOptional({
    description: '分组方式：product(商品) / customer(客户)',
    enum: ['product', 'customer'],
  })
  @IsOptional()
  @IsIn(['product', 'customer'])
  groupBy?: string = 'product'

  @ApiPropertyOptional({ description: '客户ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  customerId?: number
}

/**
 * 采购报表查询 DTO
 */
export class PurchaseReportQueryDto extends ReportQueryDto {
  @ApiPropertyOptional({ description: '供应商ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  supplierId?: number
}

/**
 * 库存报表查询 DTO
 */
export class InventoryReportQueryDto {
  @ApiPropertyOptional({ description: '仓库ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  warehouseId?: number

  @ApiPropertyOptional({ description: '分类' })
  @IsOptional()
  @IsString()
  category?: string
}

/**
 * 报表钻取查询 DTO
 */
export class ReportDrillDownDto {
  @ApiProperty({ description: '报表类型', enum: ['sales', 'purchase', 'inventory', 'finance'] })
  @IsIn(['sales', 'purchase', 'inventory', 'finance'])
  reportType: string

  @ApiProperty({ description: '钻取级别：detail(明细) / bill(单据)' })
  @IsIn(['detail', 'bill'])
  drillLevel: string

  @ApiPropertyOptional({ description: '商品ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  productId?: number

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

  @ApiPropertyOptional({ description: '开始日期' })
  @IsOptional()
  @IsDateString()
  startDate?: string

  @ApiPropertyOptional({ description: '结束日期' })
  @IsOptional()
  @IsDateString()
  endDate?: string

  @ApiPropertyOptional({ description: '单据ID（用于获取关联单据）' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  billId?: number
}

/**
 * 同比环比查询 DTO
 */
export class ComparisonQueryDto extends ReportQueryDto {
  @ApiProperty({ description: '报表类型', enum: ['sales', 'purchase', 'finance'] })
  @IsIn(['sales', 'purchase', 'finance'])
  reportType: string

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
}

/**
 * PDF 导出查询 DTO
 */
export class PdfExportQueryDto extends ReportQueryDto {
  @ApiProperty({ description: '报表类型', enum: ['sales', 'purchase', 'inventory', 'finance'] })
  @IsIn(['sales', 'purchase', 'inventory', 'finance'])
  reportType: string

  @ApiPropertyOptional({ description: '分组方式' })
  @IsOptional()
  @IsString()
  groupBy?: string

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
}

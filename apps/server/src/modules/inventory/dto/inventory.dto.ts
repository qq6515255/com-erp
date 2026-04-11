import { IsString, IsNumber } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'
import { Type } from 'class-transformer'

export class InventoryAdjustDto {
  @ApiProperty({ description: '商品ID' })
  @Type(() => Number)
  @IsNumber()
  productId: number

  @ApiProperty({ description: '仓库ID' })
  @Type(() => Number)
  @IsNumber()
  warehouseId: number

  @ApiProperty({ description: '单位ID' })
  @Type(() => Number)
  @IsNumber()
  unitId: number

  @ApiProperty({ description: '调整数量（正数入库，负数出库）' })
  @Type(() => Number)
  @IsNumber()
  adjustQty: number

  @ApiProperty({ description: '调整原因' })
  @IsString()
  reason: string
}

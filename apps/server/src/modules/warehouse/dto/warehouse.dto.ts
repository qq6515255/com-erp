import { IsString, IsOptional, IsNumber, IsBoolean, MaxLength } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'

export class CreateWarehouseDto {
  @ApiProperty({ description: '仓库编码' })
  @IsString()
  @MaxLength(50)
  code: string

  @ApiProperty({ description: '仓库名称' })
  @IsString()
  @MaxLength(100)
  name: string

  @ApiPropertyOptional({ description: '类型ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  typeId?: number

  @ApiPropertyOptional({ description: '地址' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  address?: string

  @ApiPropertyOptional({ description: '负责人' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  manager?: string

  @ApiPropertyOptional({ description: '电话' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string

  @ApiPropertyOptional({ description: '最大容量' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxCapacity?: number

  @ApiPropertyOptional({ description: '状态' })
  @IsOptional()
  @IsBoolean()
  status?: boolean
}

export class UpdateWarehouseDto {
  @ApiPropertyOptional({ description: '仓库名称' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string

  @ApiPropertyOptional({ description: '类型ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  typeId?: number

  @ApiPropertyOptional({ description: '地址' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  address?: string

  @ApiPropertyOptional({ description: '负责人' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  manager?: string

  @ApiPropertyOptional({ description: '电话' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string

  @ApiPropertyOptional({ description: '最大容量' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxCapacity?: number

  @ApiPropertyOptional({ description: '状态' })
  @IsOptional()
  @IsBoolean()
  status?: boolean
}

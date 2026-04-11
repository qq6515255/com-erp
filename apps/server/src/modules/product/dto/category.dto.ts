import { IsString, IsOptional, IsNumber, IsBoolean, MaxLength } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'

export class CreateCategoryDto {
  @ApiPropertyOptional({ description: '分类编码' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  code?: string

  @ApiProperty({ description: '分类名称' })
  @IsString()
  @MaxLength(100)
  name: string

  @ApiPropertyOptional({ description: '父分类ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  parentId?: number

  @ApiPropertyOptional({ description: '层级' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  level?: number

  @ApiPropertyOptional({ description: '排序' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  sortOrder?: number

  @ApiPropertyOptional({ description: '状态' })
  @IsOptional()
  @IsBoolean()
  status?: boolean
}

export class UpdateCategoryDto {
  @ApiPropertyOptional({ description: '分类名称' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string

  @ApiPropertyOptional({ description: '父分类ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  parentId?: number

  @ApiPropertyOptional({ description: '层级' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  level?: number

  @ApiPropertyOptional({ description: '排序' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  sortOrder?: number

  @ApiPropertyOptional({ description: '状态' })
  @IsOptional()
  @IsBoolean()
  status?: boolean
}

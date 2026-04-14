import { IsString, IsOptional, IsNumber, IsBoolean, MaxLength, Min } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'

export class CreateUnitDto {
  @ApiProperty({ description: '单位名称' })
  @IsString()
  @MaxLength(50)
  name: string

  @ApiPropertyOptional({ description: '简称' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  shortName?: string

  @ApiPropertyOptional({ description: '单位组ID（用于多单位换算）' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  groupId?: number

  @ApiPropertyOptional({ description: '排序', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  sortOrder?: number
}

export class UpdateUnitDto {
  @ApiPropertyOptional({ description: '单位名称' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  name?: string

  @ApiPropertyOptional({ description: '简称' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  shortName?: string

  @ApiPropertyOptional({ description: '单位组ID' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  groupId?: number

  @ApiPropertyOptional({ description: '排序' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  sortOrder?: number

  @ApiPropertyOptional({ description: '状态' })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  status?: boolean
}

export class QueryUnitDto {
  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number

  @ApiPropertyOptional({ description: '每页数量', default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  pageSize?: number

  @ApiPropertyOptional({ description: '搜索关键词' })
  @IsOptional()
  @IsString()
  search?: string
}

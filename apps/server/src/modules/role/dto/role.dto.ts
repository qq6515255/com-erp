import { IsString, IsOptional, IsNumber, IsArray, MaxLength } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'

export class CreateRoleDto {
  @ApiProperty({ description: '角色编码' })
  @IsString()
  @MaxLength(50)
  code: string

  @ApiProperty({ description: '角色名称' })
  @IsString()
  @MaxLength(100)
  name: string

  @ApiPropertyOptional({ description: '描述' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  description?: string

  @ApiPropertyOptional({ description: '排序' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  sortOrder?: number

  @ApiPropertyOptional({ description: '权限ID列表' })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  permissionIds?: number[]
}

export class UpdateRoleDto {
  @ApiPropertyOptional({ description: '角色名称' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string

  @ApiPropertyOptional({ description: '描述' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  description?: string

  @ApiPropertyOptional({ description: '排序' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  sortOrder?: number

  @ApiPropertyOptional({ description: '权限ID列表' })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  permissionIds?: number[]
}

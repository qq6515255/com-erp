import { IsString, IsOptional, IsBoolean, MaxLength, IsObject, IsIn } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'

export class CreatePrintTemplateDto {
  @ApiProperty({ description: '模板名称' })
  @IsString()
  @MaxLength(100)
  name: string

  @ApiProperty({ description: '单据类型' })
  @IsString()
  @MaxLength(30)
  billType: string

  @ApiPropertyOptional({ description: '纸张大小', default: 'A4' })
  @IsOptional()
  @IsString()
  @IsIn(['A4', 'A5', 'Letter', 'Custom'])
  paperSize?: string

  @ApiPropertyOptional({ description: '打印方向', default: 'portrait' })
  @IsOptional()
  @IsString()
  @IsIn(['portrait', 'landscape'])
  orientation?: string

  @ApiProperty({ description: '模板内容（JSON格式）' })
  @IsObject()
  content: Record<string, unknown>

  @ApiPropertyOptional({ description: '是否默认模板' })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean

  @ApiPropertyOptional({ description: '状态' })
  @IsOptional()
  @IsBoolean()
  status?: boolean
}

import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { ProductService } from './product.service'
import { CategoryService } from './category.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { CreateProductDto, UpdateProductDto } from './dto/product.dto'
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto'

@ApiTags('商品')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('products')
export class ProductController {
  constructor(private productService: ProductService) {}

  @Get()
  findAll(@Query() query: any) {
    return this.productService.findAll(query)
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.productService.findById(Number(id))
  }

  @Post()
  create(@Body() dto: CreateProductDto) {
    return this.productService.create(dto)
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productService.update(Number(id), dto)
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productService.remove(Number(id))
  }
}

@ApiTags('商品分类')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('categories')
export class CategoryController {
  constructor(private categoryService: CategoryService) {}

  @Get()
  findAll(@Query() query: any) {
    return this.categoryService.findAll(query)
  }

  @Post()
  create(@Body() dto: CreateCategoryDto) {
    return this.categoryService.create(dto)
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.categoryService.update(Number(id), dto)
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.categoryService.remove(Number(id))
  }
}

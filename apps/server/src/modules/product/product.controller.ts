import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger'
import { ProductService } from './product.service'
import { CategoryService } from './category.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import {
  CreateProductDto,
  UpdateProductDto,
  CreateProductPriceDto,
  UpdateProductPriceDto,
} from './dto/product.dto'
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto'
import { ImportProductsDto } from './dto/import-product.dto'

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

  @Get('import/template')
  @ApiOperation({ summary: '获取商品导入模板' })
  getImportTemplate() {
    // 返回模板列定义
    return {
      columns: [
        { key: 'code', header: '商品编码*', required: true, example: 'P001' },
        { key: 'name', header: '商品名称*', required: true, example: '商品A' },
        { key: 'shortName', header: '简称', required: false, example: '简称A' },
        { key: 'categoryName', header: '分类名称', required: false, example: '分类A' },
        { key: 'spec', header: '规格', required: false, example: '500ml' },
        { key: 'model', header: '型号', required: false, example: 'X1' },
        { key: 'origin', header: '产地', required: false, example: '中国' },
        { key: 'barcode', header: '条码', required: false, example: '6901234567890' },
        { key: 'unitName', header: '单位', required: false, example: '个' },
        { key: 'minStock', header: '最低库存', required: false, example: '0' },
        { key: 'maxStock', header: '最高库存', required: false, example: '1000' },
        { key: 'status', header: '状态', required: false, example: 'true/false' },
        { key: 'notes', header: '备注', required: false, example: '备注信息' },
      ],
    }
  }

  @Get('barcode/:barcode')
  @ApiOperation({ summary: '根据条码查询商品' })
  findByBarcode(@Param('barcode') barcode: string) {
    return this.productService.findByBarcode(barcode)
  }

  @Post('import')
  @ApiOperation({ summary: '批量导入商品' })
  import(@Body() dto: ImportProductsDto) {
    return this.productService.importProducts(dto.items, dto.skipDuplicate)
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

  // ==================== 价格管理端点 ====================

  @Get(':id/prices')
  @ApiOperation({ summary: '获取商品所有价格' })
  getPrices(@Param('id') id: string) {
    return this.productService.getPrices(Number(id))
  }

  @Post(':id/prices')
  @ApiOperation({ summary: '添加商品价格' })
  addPrice(@Param('id') id: string, @Body() dto: CreateProductPriceDto) {
    return this.productService.addPrice(Number(id), dto)
  }

  @Put(':id/prices/:priceId')
  @ApiOperation({ summary: '更新商品价格' })
  updatePrice(
    @Param('id') id: string,
    @Param('priceId') priceId: string,
    @Body() dto: UpdateProductPriceDto
  ) {
    return this.productService.updatePrice(Number(id), Number(priceId), dto)
  }

  @Delete(':id/prices/:priceId')
  @ApiOperation({ summary: '删除商品价格' })
  removePrice(@Param('id') id: string, @Param('priceId') priceId: string) {
    return this.productService.removePrice(Number(id), Number(priceId))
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

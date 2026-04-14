import { Module } from '@nestjs/common'
import { ProductService } from './product.service'
import { CategoryService } from './category.service'
import { ProductController, CategoryController } from './product.controller'
import { CacheModule } from '../../common/cache'

@Module({
  imports: [CacheModule],
  controllers: [ProductController, CategoryController],
  providers: [ProductService, CategoryService],
  exports: [ProductService, CategoryService],
})
export class ProductModule {}

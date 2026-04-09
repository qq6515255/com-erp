import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { ThrottlerModule } from '@nestjs/throttler'
import { AuthModule } from './modules/auth/auth.module'
import { UserModule } from './modules/user/user.module'
import { ProductModule } from './modules/product/product.module'
import { CustomerModule } from './modules/customer/customer.module'
import { SupplierModule } from './modules/supplier/supplier.module'
import { WarehouseModule } from './modules/warehouse/warehouse.module'
import { InventoryModule } from './modules/inventory/inventory.module'
import { BillModule } from './modules/bill/bill.module'
import { PaymentModule } from './modules/payment/payment.module'
import { ReportModule } from './modules/report/report.module'
import { DashboardModule } from './modules/dashboard/dashboard.module'
import { NotificationModule } from './modules/notification/notification.module'
import { AuditLogModule } from './modules/audit-log/audit-log.module'
import { SystemConfigModule } from './modules/system-config/system-config.module'
import { RoleModule } from './modules/role/role.module'
import { AuditLogInterceptor } from './common/interceptors/audit-log.interceptor'

@Module({
  imports: [
    // 全局配置
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env.local', '../../.env', '.env'] }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),

    // 业务模块
    AuthModule,
    UserModule,
    RoleModule,
    ProductModule,
    CustomerModule,
    SupplierModule,
    WarehouseModule,
    InventoryModule,
    BillModule,
    PaymentModule,
    ReportModule,
    DashboardModule,
    NotificationModule,
    AuditLogModule,
    SystemConfigModule,
  ],
  providers: [AuditLogInterceptor],
})
export class AppModule {}

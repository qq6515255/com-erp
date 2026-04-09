import { Injectable } from '@nestjs/common'
import { prisma } from '@dream-crm/database'
@Injectable()
export class SystemConfigService {
  async getAll() {
    return prisma.sysConfig.findMany()
  }
  async getByKey(key: string) {
    return prisma.sysConfig.findUnique({ where: { configKey: key } })
  }
  async upsert(key: string, value: any, description?: string) {
    return prisma.sysConfig.upsert({
      where: { configKey: key },
      update: { configValue: value, description },
      create: { configKey: key, configValue: value, description },
    })
  }
  async getCompany() {
    return prisma.company.findFirst()
  }
  async updateCompany(id: number, data: any) {
    return prisma.company.update({ where: { id }, data })
  }
  async getBillNoRules() {
    return prisma.billNoRule.findMany()
  }
}

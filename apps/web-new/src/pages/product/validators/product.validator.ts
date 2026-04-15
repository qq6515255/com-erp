import { z } from 'zod'

// 价格类型枚举
export const priceTypeSchema = z.enum([
  'RETAIL',
  'WHOLESALE',
  'MEMBER',
  'VIP',
  'CUSTOM',
])

// 单个价格项校验
export const priceItemValidator = z.object({
  id: z.number().optional(),
  priceType: priceTypeSchema,
  price: z
    .number({
      error: '价格必须为数字',
    })
    .min(0, {
      error: '价格不能小于 0',
    }),
  minQuantity: z
    .number({
      error: '最低起订量必须为数字',
    })
    .min(1, {
      error: '最低起订量不能小于 1',
    })
    .optional()
    .default(1),
  isActive: z.boolean().optional().default(true),
})

// 商品表单校验
export const productValidator = z
  .object({
    code: z
      .string({
        error: '商品编码必须为字符串',
      })
      .min(1, {
        error: '请填写商品编码',
      })
      .max(50, {
        error: '商品编码不能超过 50 个字符',
      }),
    name: z
      .string({
        error: '商品名称必须为字符串',
      })
      .min(1, {
        error: '请填写商品名称',
      })
      .max(200, {
        error: '商品名称不能超过 200 个字符',
      }),
    shortName: z.string().optional(),
    categoryId: z.number().optional(),
    spec: z.string().optional(),
    model: z.string().optional(),
    origin: z.string().optional(),
    barcode: z.string().optional(),
    defaultUnitId: z.number().optional(),
    purchaseUnitId: z.number().optional(),
    minStock: z
      .number({
        error: '最低库存必须为数字',
      })
      .min(0, {
        error: '最低库存不能小于 0',
      })
      .optional(),
    maxStock: z
      .number({
        error: '最高库存必须为数字',
      })
      .min(0, {
        error: '最高库存不能小于 0',
      })
      .optional(),
    notes: z.string().optional(),
    prices: z.array(priceItemValidator).optional(),
  })
  .refine(
    (data) => {
      // 如果 minStock 和 maxStock 都有值，则 maxStock 必须 >= minStock
      if (data.minStock !== undefined && data.maxStock !== undefined) {
        return data.maxStock >= data.minStock
      }
      return true
    },
    {
      error: '最高库存不能小于最低库存',
      path: ['maxStock'],
    },
  )

export type PriceType = z.infer<typeof priceTypeSchema>
export type PriceItemValidator = z.infer<typeof priceItemValidator>
export type ProductValidator = z.infer<typeof productValidator>

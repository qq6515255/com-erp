// 单据状态枚举
export enum BillStatus {
  DRAFT = 'DRAFT', // 草稿
  SUBMITTED = 'SUBMITTED', // 已提交
  APPROVED = 'APPROVED', // 已审核
  COMPLETED = 'COMPLETED', // 已完成
  CANCELLED = 'CANCELLED', // 已作废
  REVERSED = 'REVERSED', // 已红冲
}

export const BILL_STATUS_LABEL: Record<BillStatus, string> = {
  [BillStatus.DRAFT]: '草稿',
  [BillStatus.SUBMITTED]: '已提交',
  [BillStatus.APPROVED]: '已审核',
  [BillStatus.COMPLETED]: '已完成',
  [BillStatus.CANCELLED]: '已作废',
  [BillStatus.REVERSED]: '已红冲',
}

// 允许的状态转换
export const BILL_STATUS_TRANSITIONS: Record<BillStatus, BillStatus[]> = {
  [BillStatus.DRAFT]: [BillStatus.SUBMITTED, BillStatus.CANCELLED],
  [BillStatus.SUBMITTED]: [BillStatus.APPROVED, BillStatus.CANCELLED],
  [BillStatus.APPROVED]: [BillStatus.COMPLETED, BillStatus.CANCELLED, BillStatus.REVERSED],
  [BillStatus.COMPLETED]: [BillStatus.REVERSED],
  [BillStatus.CANCELLED]: [],
  [BillStatus.REVERSED]: [],
}

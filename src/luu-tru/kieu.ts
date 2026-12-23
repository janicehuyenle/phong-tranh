import { z } from 'zod'

// Hình dạng dữ liệu học, dùng chung cho kho trên máy và file sao lưu.
const luc = z.number().positive()

export const TienDo = z.object({
  id: z.string(),
  moLuc: luc.optional(), // lần đầu mở lời giải
  xongLuc: luc.optional(), // lần đầu trả lời câu hỏi nhanh
  dungLanDau: z.boolean().optional(),
})
export const The = z.object({
  id: z.string(), // "<loai>:<muc>"
  loai: z.enum(['chi-tiet', 'tac-gia', 'ky-thuat', 'cau-chuyen', 'truong-phai']),
  muc: z.string(), // id tác phẩm, hoặc id trường phái
  taoLuc: luc,
  han: luc,
  fsrs: z.object({
    stability: z.number(), difficulty: z.number(), scheduled_days: z.number(), learning_steps: z.number(),
    reps: z.number(), lapses: z.number(), state: z.number().int().min(0).max(3), last_review: luc.nullable(),
  }),
})
export const LanOn = z.object({
  id: z.string(),
  the: z.string(),
  luc,
  diem: z.number().int().min(1).max(4),
  dung: z.boolean(),
  tranh: z.string().optional(), // bức luyện mắt đã hiện ra
})
export const YeuThich = z.object({ id: z.string(), luc })
export const GhiChu = z.object({ id: z.string(), chu: z.string(), suaLuc: luc })

export type TienDo = z.infer<typeof TienDo>
export type The = z.infer<typeof The>
export type LanOn = z.infer<typeof LanOn>
export type YeuThich = z.infer<typeof YeuThich>
export type GhiChu = z.infer<typeof GhiChu>

export const KHO = ['tienDo', 'the', 'lanOn', 'yeuThich', 'ghiChu'] as const
export interface TatCa { tienDo: TienDo[]; the: The[]; lanOn: LanOn[]; yeuThich: YeuThich[]; ghiChu: GhiChu[] }
export const RONG: TatCa = { tienDo: [], the: [], lanOn: [], yeuThich: [], ghiChu: [] }

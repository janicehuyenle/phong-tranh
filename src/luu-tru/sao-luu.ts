import { z } from 'zod'
import { GhiChu, KHO, LanOn, The, TienDo, YeuThich, type TatCa } from './kieu.ts'

/** Bản 2 thêm loại thẻ 'cau-chuyen'; file bản 1 đọc thẳng được, không phải chuyển.
 * Phiên bản của file sao lưu. Khi đổi cấu trúc: tăng số này và chuyển file cũ sang dạng mới trong docSaoLuu. */
export const PHIEN_BAN_FILE = 2

const khongTrung = <T extends { id: string }>(a: T[]) => new Set(a.map((x) => x.id)).size === a.length
const ds = <T extends z.ZodType<{ id: string }>>(s: T) => z.array(s).refine(khongTrung, 'có mục bị lặp')
const File = z.object({
  app: z.literal('phong-tranh'),
  phienBan: z.number().int(),
  xuatLuc: z.string(),
  duLieu: z.object({ tienDo: ds(TienDo), the: ds(The), lanOn: ds(LanOn), yeuThich: ds(YeuThich), ghiChu: ds(GhiChu) }),
})

export const taoSaoLuu = (d: TatCa, luc = new Date()) =>
  JSON.stringify({ app: 'phong-tranh', phienBan: PHIEN_BAN_FILE, xuatLuc: luc.toISOString(), duLieu: Object.fromEntries(KHO.map((k) => [k, d[k]])) }, null, 1)

/** Đọc file sao lưu. Báo lỗi dễ hiểu nếu file không dùng được, và khi đó không đụng tới dữ liệu đang có. */
export function docSaoLuu(chu: string): { duLieu: TatCa; xuatLuc: string } {
  let x: unknown
  try { x = JSON.parse(chu) } catch { throw new Error('File này không đọc được. Hãy chọn đúng file sao lưu có đuôi .json.') }
  const dau = z.object({ app: z.literal('phong-tranh'), phienBan: z.number() }).safeParse(x)
  if (!dau.success) throw new Error('Đây không phải file sao lưu của Phòng tranh.')
  if (dau.data.phienBan > PHIEN_BAN_FILE) throw new Error('File này đến từ bản app mới hơn. Hãy đóng rồi mở lại app để cập nhật.')
  const kq = File.safeParse(x)
  if (!kq.success) throw new Error('File sao lưu bị hỏng hoặc thiếu dữ liệu.')
  return { duLieu: kq.data.duLieu as TatCa, xuatLuc: kq.data.xuatLuc }
}

import type { NoiDung } from '../noi-dung/schema.ts'
import { tron } from '../on-tap/cau-hoi.ts'

// Trò Tìm trong tranh: chạm đúng chỗ của một chi tiết. Không ghi gì vào lịch ôn.
export const SO_TRANH = 4
export const MOI_TRANH = 2
/** Tranh cuộn dài hơn mức này thì trên điện thoại chỉ còn một dải mảnh, không chạm trúng được. */
const TI_LE_TOI_DA = 2.3
/** Vùng đúng luôn rộng ít nhất chừng này mỗi phía, cho vừa đầu ngón tay. */
const NUA_VUNG_PX = 24

type Kho = Pick<NoiDung, 'tacPham' | 'loTrinh'> & { tiLe: Record<string, number> }
export interface Cau { tranh: string; chiTiet: number }
/** Vị trí theo % chiều rộng và chiều cao của tranh. */
export interface Diem { x: number; y: number }
type Vung = Diem & { phong: number }

const timDuoc = (id: string, k: Kho) =>
  k.tiLe[id] > TI_LE_TOI_DA ? [] : k.tacPham[id].chiTiet.flatMap((c, i) => (c.timDuoc ? [i] : []))

/** Những bức có đủ chi tiết để hỏi. */
export const tranhHopLe = (k: Kho) => k.loTrinh.filter((i) => timDuoc(i, k).length >= MOI_TRANH)

/** Một ván: mỗi bức hỏi liền hai chi tiết. Ưu tiên bức đã học, rồi bức không có ở ván trước; thiếu thì thêm bức sắp học. */
export function taoVan(k: Kho, daHoc: Set<string>, ngau: () => number = Math.random, vuaChoi: string[] = []): Cau[] {
  const hop = tranhHopLe(k), chua = hop.filter((i) => !daHoc.has(i)).slice(0, SO_TRANH * 2)
  const cu = (ds: string[]) => tron(ds, ngau).sort((a, b) => +vuaChoi.includes(a) - +vuaChoi.includes(b))
  const chon = [...cu(hop.filter((i) => daHoc.has(i))), ...cu(chua)].slice(0, SO_TRANH)
  return tron(chon, ngau).flatMap((tranh) => tron(timDuoc(tranh, k), ngau).slice(0, MOI_TRANH).map((chiTiet) => ({ tranh, chiTiet })))
}

/** Độ lệch tính bằng px trên màn hình, và nửa cạnh của vùng đúng. Vùng đúng bằng ô phóng to trong bài học. */
const doLech = (d: Diem, c: Vung, tiLe: number, rong: number) => ({
  dx: ((c.x - d.x) / 100) * rong, dy: ((c.y - d.y) / 100) * (rong / tiLe), nua: Math.max(rong / c.phong / 2, NUA_VUNG_PX),
})

export function trung(d: Diem, c: Vung, tiLe: number, rong: number) {
  const { dx, dy, nua } = doLech(d, c, tiLe, rong)
  return Math.abs(dx) <= nua && Math.abs(dy) <= nua
}

/** Chỉ hướng khi chạm lệch, ví dụ "sang phải và lên trên". */
export function chiHuong(d: Diem, c: Vung, tiLe: number, rong: number) {
  const { dx, dy, nua } = doLech(d, c, tiLe, rong), ra: string[] = []
  if (Math.abs(dx) > nua) ra.push(dx > 0 ? 'sang phải' : 'sang trái')
  if (Math.abs(dy) > nua) ra.push(dy > 0 ? 'xuống dưới' : 'lên trên')
  return ra.join(' và ')
}

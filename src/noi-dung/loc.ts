import { kyThuat, loTrinh, luyenMat, soSanh, tacPham, thoiKy, truongPhai } from './index.ts'
import type { HoaSi, TacPham } from './schema.ts'

export const LOC = ['truong-phai', 'ky-thuat', 'hoa-si', 'thoi-ky'] as const
export type KhoaLoc = (typeof LOC)[number]
export type BoLoc = Partial<Record<KhoaLoc, string>>

export const thoiKyCua = (t: TacPham) => thoiKy.find((k) => t.nam.den !== undefined && t.nam.den >= k.tu && t.nam.den <= k.den)?.id

const khop: Record<KhoaLoc, (t: TacPham, v: string) => boolean> = {
  'truong-phai': (t, v) => t.truongPhai === v,
  'ky-thuat': (t, v) => t.kyThuat.includes(v),
  'hoa-si': (t, v) => t.hoaSi === v,
  'thoi-ky': (t, v) => thoiKyCua(t) === v,
}

/** Các tác phẩm khớp mọi điều kiện, theo thứ tự lộ trình. */
export const locTranh = (b: BoLoc) => loTrinh.filter((i) => LOC.every((k) => !b[k] || khop[k](tacPham[i], b[k])))

/** Năm sinh–mất, hoặc lời thay thế khi không chắc. */
export const namCua = (h: HoaSi) => h.namChu ?? `${h.nam!.sinh}–${h.nam!.mat}`

/** Tên cặp so sánh của hai trường phái, không kể thứ tự. */
export const timSoSanh = (a: string, b: string) => [`${a}--${b}`, `${b}--${a}`].find((i) => i in soSanh)
export const soSanhCua = (truongPhai: string) => Object.keys(soSanh).filter((i) => soSanh[i].haiBen.includes(truongPhai))
export const laTranhLa = (id: string | null): id is string => !!id && id in luyenMat

/** Ảnh đại diện của một trường phái hay kỹ thuật. Chưa chọn trong file thì lấy bức đầu tiên trong lộ trình, không phóng. */
export function minhHoa(loai: 'truong-phai' | 'ky-thuat', id: string) {
  const m = (loai === 'ky-thuat' ? kyThuat : truongPhai)[id].minhHoa
  const tranh = m?.tranh ?? locTranh({ [loai]: id })[0]
  if (!tranh) return
  return { id: tranh, diem: m && tacPham[tranh].chiTiet.find((c) => c.id === m.chiTiet) }
}

/** Các cặp so sánh theo thời gian, lùi lên vài chỗ khi cần để hai cặp liền nhau không dùng chung một bức. */
export function xepSoSanh() {
  const nam = (i: string) => Math.min(...soSanh[i].haiBen.map((p) => truongPhai[p].nam.tu))
  const chung = (a?: string, b?: string) => !!a && !!b && soSanh[a].tranh.some((t) => soSanh[b].tranh.includes(t))
  const kq: string[] = []
  // Cặp chưa có chỗ hợp thì để lại, thử lần nữa sau khi các cặp khác đã vào hàng.
  let cho = Object.keys(soSanh).sort((a, b) => nam(a) - nam(b)), truoc = -1
  while (cho.length && cho.length !== truoc) {
    truoc = cho.length
    cho = cho.filter((i) => {
      let n = kq.length
      while (n >= 0 && (chung(kq[n - 1], i) || chung(i, kq[n]))) n--
      if (n >= 0) kq.splice(n, 0, i)
      return n < 0
    })
  }
  return [...kq, ...cho]
}

import { loTrinh, luyenMat, soSanh, tacPham, thoiKy } from './index.ts'
import type { TacPham } from './schema.ts'

export const LOC = ['truong-phai', 'ky-thuat', 'hoa-si', 'thoi-ky'] as const
export type KhoaLoc = (typeof LOC)[number]
export type BoLoc = Partial<Record<KhoaLoc, string>>

export const thoiKyCua = (t: TacPham) => thoiKy.find((k) => t.nam.tu >= k.tu && t.nam.tu <= k.den)?.id

const khop: Record<KhoaLoc, (t: TacPham, v: string) => boolean> = {
  'truong-phai': (t, v) => t.truongPhai === v,
  'ky-thuat': (t, v) => t.kyThuat.includes(v),
  'hoa-si': (t, v) => t.hoaSi === v,
  'thoi-ky': (t, v) => thoiKyCua(t) === v,
}

/** Các tác phẩm khớp mọi điều kiện, theo thứ tự lộ trình. */
export const locTranh = (b: BoLoc) => loTrinh.filter((i) => LOC.every((k) => !b[k] || khop[k](tacPham[i], b[k])))

/** Tên cặp so sánh của hai trường phái, không kể thứ tự. */
export const timSoSanh = (a: string, b: string) => [`${a}--${b}`, `${b}--${a}`].find((i) => i in soSanh)
export const soSanhCua = (truongPhai: string) => Object.keys(soSanh).filter((i) => soSanh[i].haiBen.includes(truongPhai))
export const laTranhLa = (id: string | null): id is string => !!id && id in luyenMat

import { docTatCa } from '../luu-tru/db.ts'
import type { TienDo } from '../luu-tru/kieu.ts'
import { anh, loTrinh, luyenMat, tacPham } from '../noi-dung/index.ts'
import { KHO_ANH } from './kho-anh.ts'

export const SO_BAI_KE = 3

/** Những bài phải mở được khi mất mạng: bài đã mở hoặc đã học, và vài bài kế tiếp trong lộ trình. */
export function baiCanGiu(tienDo: TienDo[]) {
  const da = tienDo.map((t) => t.id).filter((i) => tacPham[i])
  const xong = new Set(tienDo.filter((t) => t.xongLuc).map((t) => t.id))
  const ke = loTrinh.filter((i) => !xong.has(i)).slice(0, SO_BAI_KE)
  return { hoc: da.filter((i) => xong.has(i)), ke, tatCa: [...new Set([...ke, ...da])] }
}

/** Ảnh cần tải sẵn. Tranh luyện mắt chỉ lấy trường phái đã học, vì chỉ chúng mới xuất hiện khi ôn. */
export function anhCanGiu(tienDo: TienDo[]) {
  const { hoc, tatCa } = baiCanGiu(tienDo)
  const tp = new Set(hoc.map((i) => tacPham[i].truongPhai))
  return [
    ...tatCa.flatMap((i) => [anh(i, 960), anh(i, 1800)]),
    ...Object.keys(luyenMat).filter((i) => tp.has(luyenMat[i].truongPhai)).map((i) => anh(i, 960)),
  ]
}

const coKho = () => 'caches' in globalThis && 'serviceWorker' in navigator
const day = (u: string) => new URL(u, document.baseURI).href

let dang: Promise<void> | undefined
/** Tải dần những ảnh còn thiếu, từng ảnh một để không giành mạng với trang đang xem. */
export const giuAnh = () => (dang ??= tai().catch(() => {}).finally(() => { dang = undefined }))

async function tai() {
  if (!coKho() || !navigator.onLine) return
  const kho = await caches.open(KHO_ANH)
  const co = new Set((await kho.keys()).map((r) => r.url))
  for (const u of anhCanGiu((await docTatCa()).tienDo).map(day)) {
    if (co.has(u)) continue
    const r = await fetch(u)
    if (r.ok) await kho.put(u, r)
  }
}

export interface TinhTrang { app: boolean; hoc: [number, number]; ke: [number, number]; dungLuong?: number }

export async function tinhTrang(): Promise<TinhTrang | undefined> {
  if (!coKho()) return
  const { hoc, ke } = baiCanGiu((await docTatCa()).tienDo)
  const co = new Set((await (await caches.open(KHO_ANH)).keys()).map((r) => r.url))
  const dem = (a: string[]): [number, number] => [a.filter((i) => co.has(day(anh(i, 1800)))).length, a.length]
  const app = !!(await navigator.serviceWorker.getRegistration())?.active
  const dungLuong = (await navigator.storage?.estimate?.().catch(() => undefined))?.usage
  return { app, hoc: dem(hoc), ke: dem(ke), dungLuong }
}

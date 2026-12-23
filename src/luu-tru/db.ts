import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { useCallback, useEffect, useState } from 'react'
import { hoaSi, tacPham } from '../noi-dung/index.ts'
import { theConThieu } from '../on-tap/lich.ts'
import { KHO, RONG, type GhiChu, type LanOn, type TatCa, type The, type TienDo, type YeuThich } from './kieu.ts'

// Dữ liệu học, chỉ nằm trên máy này. Đổi cấu trúc: tăng PHIEN_BAN và thêm một bước trong upgrade, không sửa bước cũ.
// Bản 3 thêm loại thẻ 'cau-chuyen': không đổi kho nào, thẻ mới do taoTheConThieu tự thêm.
const PHIEN_BAN = 3

interface Kho extends DBSchema {
  tienDo: { key: string; value: TienDo }
  the: { key: string; value: The }
  lanOn: { key: string; value: LanOn }
  yeuThich: { key: string; value: YeuThich }
  ghiChu: { key: string; value: GhiChu }
}

let mo: Promise<IDBPDatabase<Kho>> | undefined
const db = () => (mo ??= openDB<Kho>('phong-tranh', PHIEN_BAN, {
  upgrade(d, cu) {
    if (cu < 1) d.createObjectStore('tienDo', { keyPath: 'id' })
    if (cu < 2) for (const k of ['the', 'lanOn', 'yeuThich', 'ghiChu'] as const) d.createObjectStore(k, { keyPath: 'id' })
  },
  // Một trang khác đang mở bản mới hơn: nhường để nó nâng cấp được.
  blocking(_c, _m, e) { (e.target as IDBDatabase).close(); mo = undefined },
}).catch((e) => { mo = undefined; throw e }))

export async function docTatCa(): Promise<TatCa> {
  const tx = (await db()).transaction(KHO)
  const [tienDo, the, lanOn, yeuThich, ghiChu] = await Promise.all([
    tx.objectStore('tienDo').getAll(), tx.objectStore('the').getAll(), tx.objectStore('lanOn').getAll(),
    tx.objectStore('yeuThich').getAll(), tx.objectStore('ghiChu').getAll(),
  ])
  return { tienDo, the, lanOn, yeuThich, ghiChu }
}

/** Tạo thẻ ôn còn thiếu, kể cả cho những bức học từ trước khi có phần ôn tập. */
export async function taoTheConThieu() {
  const tx = (await db()).transaction(['tienDo', 'the'], 'readwrite')
  const [td, the] = await Promise.all([tx.objectStore('tienDo').getAll(), tx.objectStore('the').getAll()])
  for (const t of theConThieu(td, the, tacPham, hoaSi)) tx.objectStore('the').put(t)
  await tx.done
}

/** Ghi thêm, không đè những mốc đã có. */
export async function ghiTienDo(id: string, them: Omit<TienDo, 'id'>) {
  const tx = (await db()).transaction('tienDo', 'readwrite')
  const cu = await tx.store.get(id)
  await tx.store.put({ ...them, ...cu, id })
  await tx.done
  if (them.xongLuc) await taoTheConThieu()
}

/** Ghi thẻ và lần ôn cùng lúc. Gọi lại với cùng id lần ôn thì thay kết quả cũ. */
export async function ghiLanOn(the: The, lan: LanOn) {
  const tx = (await db()).transaction(['the', 'lanOn'], 'readwrite')
  tx.objectStore('the').put(the)
  tx.objectStore('lanOn').put(lan)
  await tx.done
}

export async function datYeuThich(id: string, co: boolean) {
  if (co) await (await db()).put('yeuThich', { id, luc: Date.now() })
  else await (await db()).delete('yeuThich', id)
}

export async function ghiGhiChu(id: string, chu: string) {
  if (chu.trim()) await (await db()).put('ghiChu', { id, chu, suaLuc: Date.now() })
  else await (await db()).delete('ghiChu', id)
}

/** Thay toàn bộ dữ liệu bằng bản sao lưu. Có lỗi giữa chừng thì giữ nguyên dữ liệu cũ. */
export async function thayTatCa(d: TatCa) {
  const tx = (await db()).transaction(KHO, 'readwrite')
  tx.done.catch(() => {}) // lỗi được báo ở dưới
  try {
    for (const k of KHO) {
      const kho = tx.objectStore(k)
      await kho.clear()
      await Promise.all(d[k].map(async (x) => kho.put(x as never)))
    }
  } catch (e) {
    try { tx.abort() } catch { /* đã tự hủy */ }
    throw e
  }
  await tx.done
}

/** undefined khi đang tải. Nếu máy chặn lưu trữ, app vẫn dùng được như chưa học gì. */
export function useDuLieu() {
  const [d, dat] = useState<TatCa>()
  const tai = useCallback(() => taoTheConThieu().then(docTatCa).then(dat, () => dat(RONG)), [])
  useEffect(() => { void tai() }, [tai])
  return [d, tai] as const
}
export const theoId = <T extends { id: string }>(a: T[]): Record<string, T | undefined> => Object.fromEntries(a.map((x) => [x.id, x]))

import { openDB, type DBSchema } from 'idb'
import { useEffect, useState } from 'react'

// Dữ liệu học, chỉ nằm trên máy này. Đổi cấu trúc: tăng PHIEN_BAN và thêm một bước trong upgrade, không sửa bước cũ.
const PHIEN_BAN = 1

export interface TienDo {
  id: string
  moLuc?: number // lần đầu mở lời giải
  xongLuc?: number // lần đầu trả lời câu hỏi nhanh
  dungLanDau?: boolean
}
interface Kho extends DBSchema { tienDo: { key: string; value: TienDo } }

const db = openDB<Kho>('phong-tranh', PHIEN_BAN, {
  upgrade(d, cu) {
    if (cu < 1) d.createObjectStore('tienDo', { keyPath: 'id' })
  },
})

export const docTienDo = async (id: string) => (await db).get('tienDo', id)
export const moiTienDo = async () => (await db).getAll('tienDo')

/** Ghi thêm, không đè những mốc đã có. */
export async function ghiTienDo(id: string, them: Omit<TienDo, 'id'>) {
  const tx = (await db).transaction('tienDo', 'readwrite')
  const cu = await tx.store.get(id)
  await tx.store.put({ ...them, ...cu, id })
  await tx.done
}

/** undefined khi đang tải. Nếu máy chặn lưu trữ, app vẫn dùng được như chưa học gì. */
export function useMoiTienDo() {
  const [d, dat] = useState<Record<string, TienDo>>()
  useEffect(() => {
    let con = true
    moiTienDo().then((a) => con && dat(Object.fromEntries(a.map((t) => [t.id, t]))), () => con && dat({}))
    return () => { con = false }
  }, [])
  return d
}

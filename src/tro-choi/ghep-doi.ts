import type { NoiDung } from '../noi-dung/schema.ts'
import { tron } from '../on-tap/cau-hoi.ts'

// Trò Ghép đôi: nối 4 bức tranh với 4 thẻ chữ. Không ghi gì vào lịch ôn.
export const SO_CAP = 4

type Kho = Pick<NoiDung, 'tacPham' | 'hoaSi' | 'truongPhai' | 'loTrinh'>
export type Kieu = 'cau-chuyen' | 'tac-gia' | 'truong-phai'
const THU_TU: Kieu[] = ['cau-chuyen', 'tac-gia', 'truong-phai', 'cau-chuyen']

export interface Luot {
  kieu: Kieu
  /** Id các bức tranh, theo thứ tự hiện ở cột ảnh. */
  tranh: string[]
  /** Cũng những id đó, theo thứ tự hiện ở cột chữ. */
  the: string[]
}

export const SO_LUOT = THU_TU.length

export function chuThe(id: string, kieu: Kieu, k: Omit<Kho, 'loTrinh'>) {
  const t = k.tacPham[id]
  return kieu === 'tac-gia' ? k.hoaSi[t.hoaSi].ten : kieu === 'truong-phai' ? k.truongPhai[t.truongPhai].ten : t.cauMoDau
}

/**
 * Một ván xen kẽ ba kiểu. Ưu tiên bức đã học, rồi bức chưa gặp trong ván, rồi bức không có ở ván trước.
 * Lượt tác giả và trường phái chỉ dùng bức đã học, vì phải học rồi mới biết;
 * chưa đủ thì đổi thành lượt câu chuyện.
 */
export function taoVan(k: Kho, daHoc: Set<string>, ngau: () => number = Math.random, vuaChoi: string[] = []): Luot[] {
  const chua = k.loTrinh.filter((i) => !daHoc.has(i)), gan = SO_LUOT * SO_CAP
  const nguon = [...tron(k.loTrinh.filter((i) => daHoc.has(i)), ngau), ...tron(chua.slice(0, gan), ngau), ...chua.slice(gan)]
  const daDung: Record<Kieu, string[]> = { 'cau-chuyen': [], 'tac-gia': [], 'truong-phai': [] }

  const chon = (kieu: Kieu) => {
    const trongVan = Object.values(daDung).flat()
    const hop = nguon.filter((i) => !daDung[kieu].includes(i)
      && (kieu === 'cau-chuyen' ? k.tacPham[i].hoiCauMoDau : daHoc.has(i) && !(kieu === 'tac-gia' && k.hoaSi[k.tacPham[i].hoaSi].voDanh)))
    const diem = (i: string) => +!daHoc.has(i) * 4 + +trongVan.includes(i) * 2 + +vuaChoi.includes(i)
    const ra: string[] = []
    for (const i of hop.sort((a, b) => diem(a) - diem(b))) {
      // Hai bức cùng người vẽ hay cùng trường phái trong một lượt thì hai thẻ giống hệt nhau.
      if (ra.length < SO_CAP && !ra.some((x) => chuThe(x, kieu, k) === chuThe(i, kieu, k))) ra.push(i)
    }
    return ra
  }

  return THU_TU.map((dinh) => {
    let kieu = dinh, ds = chon(kieu)
    if (ds.length < SO_CAP) { kieu = 'cau-chuyen'; ds = chon(kieu) }
    daDung[kieu].push(...ds)
    return { kieu, tranh: tron(ds, ngau), the: tron(ds, ngau) }
  })
}

import type { NoiDung } from '../noi-dung/schema.ts'
import { tron } from '../on-tap/cau-hoi.ts'

// Trò Ghép đôi: nối 4 bức tranh với 4 thẻ chữ. Không ghi gì vào lịch ôn.
export const SO_LUOT = 4
export const SO_CAP = 4

type Kho = Pick<NoiDung, 'tacPham' | 'hoaSi' | 'loTrinh'>
export type Kieu = 'cau-chuyen' | 'tac-gia'

export interface Luot {
  kieu: Kieu
  /** Id các bức tranh, theo thứ tự hiện ở cột ảnh. */
  tranh: string[]
  /** Cũng những id đó, theo thứ tự hiện ở cột chữ. */
  the: string[]
}

export const chuThe = (id: string, kieu: Kieu, k: Pick<Kho, 'tacPham' | 'hoaSi'>) =>
  kieu === 'tac-gia' ? k.hoaSi[k.tacPham[id].hoaSi].ten : k.tacPham[id].cauMoDau

/**
 * Một ván xen kẽ hai kiểu. Ưu tiên bức đã học, rồi bức chưa gặp trong ván, rồi bức không có ở ván trước.
 * Lượt tác giả chỉ dùng bức đã học, vì nhìn tranh lạ thì không suy ra được tên người vẽ;
 * chưa đủ thì đổi thành lượt câu chuyện.
 */
export function taoVan(k: Kho, daHoc: Set<string>, ngau: () => number = Math.random, vuaChoi: string[] = []): Luot[] {
  const chua = k.loTrinh.filter((i) => !daHoc.has(i)), gan = SO_LUOT * SO_CAP
  const nguon = [...tron(k.loTrinh.filter((i) => daHoc.has(i)), ngau), ...tron(chua.slice(0, gan), ngau), ...chua.slice(gan)]
  const daDung: Record<Kieu, string[]> = { 'cau-chuyen': [], 'tac-gia': [] }

  const chon = (kieu: Kieu) => {
    const trongVan = [...daDung['cau-chuyen'], ...daDung['tac-gia']]
    const hop = nguon.filter((i) => !daDung[kieu].includes(i)
      && (kieu === 'tac-gia' ? daHoc.has(i) && !k.hoaSi[k.tacPham[i].hoaSi].voDanh : k.tacPham[i].hoiCauMoDau))
    const diem = (i: string) => +!daHoc.has(i) * 4 + +trongVan.includes(i) * 2 + +vuaChoi.includes(i)
    const ra: string[] = []
    for (const i of hop.sort((a, b) => diem(a) - diem(b))) {
      // Hai bức cùng người vẽ trong một lượt thì thẻ tác giả nào cũng đúng.
      if (ra.length < SO_CAP && !(kieu === 'tac-gia' && ra.some((x) => k.tacPham[x].hoaSi === k.tacPham[i].hoaSi))) ra.push(i)
    }
    return ra
  }

  return Array.from({ length: SO_LUOT }, (_, n) => {
    let kieu: Kieu = n % 2 ? 'tac-gia' : 'cau-chuyen', ds = chon(kieu)
    if (ds.length < SO_CAP) { kieu = 'cau-chuyen'; ds = chon(kieu) }
    daDung[kieu].push(...ds)
    return { kieu, tranh: tron(ds, ngau), the: tron(ds, ngau) }
  })
}

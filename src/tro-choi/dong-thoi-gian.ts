import type { NoiDung } from '../noi-dung/schema.ts'
import { tron } from '../on-tap/cau-hoi.ts'

// Trò Dòng thời gian: đặt từng bức vào đúng chỗ giữa các bức đã có năm. Không ghi gì vào lịch ôn.
/** Số bức phải đặt trong một ván, chưa kể bức mở đầu đã đặt sẵn. */
export const SO_DAT = 5
/** Mỗi bức trong ván thuộc một thế kỷ khác nhau, và vẫn cách nhau ít nhất chừng này năm để không có cặp sát mốc như 1599 và 1600. */
export const CACH_NAM = 15

type Kho = Pick<NoiDung, 'tacPham' | 'loTrinh'>
/** Tính theo năm vẽ xong, cùng cách chia với noi-dung/thoi-ky.yaml: 1600–1699 là một thế kỷ. */
export const theKy = (nam: { den?: number }) => Math.floor(nam.den! / 100)
interface Nam { tu: number; den: number }

/** Bỏ bức không rõ năm, và bức có năm ngay trong tên vì tên đã nói hộ đáp án. */
const namCua = (id: string, k: Kho): Nam | undefined => {
  const { ten, nam: { tu, den } } = k.tacPham[id]
  return tu === undefined || den === undefined || /\d{3,4}/.test(ten) ? undefined : { tu, den }
}

export const tranhHopLe = (k: Kho) => k.loTrinh.filter((i) => namCua(i, k))

/** Một ván: bức đầu là mốc có sẵn, các bức sau lần lượt đem ra đặt. Ưu tiên bức đã học, rồi bức không có ở ván trước. */
export function taoVan(k: Kho, daHoc: Set<string>, ngau: () => number = Math.random, vuaChoi: string[] = []): string[] {
  const hop = tranhHopLe(k), chua = hop.filter((i) => !daHoc.has(i)), gan = SO_DAT * 6
  const xao = (ds: string[]) => tron(ds, ngau).sort((a, b) => +vuaChoi.includes(a) - +vuaChoi.includes(b))
  const chon: string[] = []
  for (const i of [...xao(hop.filter((i) => daHoc.has(i))), ...xao(chua.slice(0, gan)), ...chua.slice(gan)]) {
    const a = namCua(i, k)!
    const xa = chon.every((x) => { const b = namCua(x, k)!; return theKy(a) !== theKy(b) && (a.tu - b.den >= CACH_NAM || b.tu - a.den >= CACH_NAM) })
    if (chon.length <= SO_DAT && xa) chon.push(i)
  }
  return tron(chon, ngau)
}

/** Chỗ đúng của một bức trên hàng đã xếp: 0 là trước bức đầu tiên. */
export const choDung = (id: string, hang: string[], k: Kho) =>
  hang.filter((x) => k.tacPham[x].nam.tu! < k.tacPham[id].nam.tu!).length

export function chen(id: string, hang: string[], k: Kho) {
  const c = choDung(id, hang, k)
  return [...hang.slice(0, c), id, ...hang.slice(c)]
}

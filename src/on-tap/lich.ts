import { createEmptyCard, fsrs, type Card, type CardInput, type Grade } from 'ts-fsrs'
import type { Bang, HoaSi, TacPham } from '../noi-dung/schema.ts'
import type { LanOn, The, TienDo } from '../luu-tru/kieu.ts'

// Lịch ôn. Khoảng cách giữa các lần do ts-fsrs tính; ở đây chỉ có ngày học, giới hạn và thứ tự.
export const TOI_DA = 15
/** Thẻ câu chuyện mới mỗi ngày. Người đã học nhiều bức sẽ có cả loạt thẻ này cùng lúc, đừng để chúng chiếm hết phần ôn. */
export const CHUYEN_MOI = 3
export const GIO_SANG_NGAY = 4
export const DIEM = { quen: 1, kho: 2, nho: 3, de: 4 } as const satisfies Record<string, Grade>
export type Diem = (typeof DIEM)[keyof typeof DIEM]

// Không dùng bước ôn lại trong cùng ngày: sớm nhất là hôm sau.
const f = fsrs({ enable_short_term: false, enable_fuzz: false })

/** Mốc 4 giờ sáng mở đầu ngày học chứa thời điểm này, cộng thêm số ngày. */
export function ngayHoc(luc: number, them = 0) {
  const d = new Date(luc)
  if (d.getHours() < GIO_SANG_NGAY) d.setDate(d.getDate() - 1)
  d.setDate(d.getDate() + them)
  d.setHours(GIO_SANG_NGAY, 0, 0, 0)
  return +d
}

const luu = (c: Card): The['fsrs'] => {
  const { due: _, last_review, ...con } = c
  return { ...con, last_review: last_review ? +last_review : null }
}

const doc = (t: The): CardInput => ({ ...t.fsrs, state: t.fsrs.state as Card['state'], due: t.han })

/** Những thẻ còn thiếu cho các bức đã học xong. Gọi lại nhiều lần không tạo trùng. */
export function theConThieu(tienDo: TienDo[], daCo: { id: string }[], tacPham: Bang<TacPham>, hoaSi: Bang<HoaSi>): The[] {
  const co = new Set(daCo.map((t) => t.id)), ra: The[] = []
  for (const { id, xongLuc } of [...tienDo].sort((a, b) => (a.xongLuc ?? 0) - (b.xongLuc ?? 0))) {
    const t = tacPham[id]
    if (!xongLuc || !t) continue
    for (const [loai, muc] of [['chi-tiet', id], ['tac-gia', id], ['ky-thuat', id], ['cau-chuyen', id], ['truong-phai', t.truongPhai]] as const) {
      const ma = `${loai}:${muc}`
      if (co.has(ma) || (loai === 'tac-gia' && hoaSi[t.hoaSi].voDanh)) continue
      co.add(ma)
      ra.push({ id: ma, loai, muc, taoLuc: xongLuc, han: ngayHoc(xongLuc, 1), fsrs: luu(createEmptyCard(xongLuc)) })
    }
  }
  return ra
}

/** Thẻ sau khi trả lời. */
export function chamThe(t: The, diem: Diem, luc: number): The {
  const c = f.next(doc(t), luc, diem).card
  return { ...t, han: +c.due, fsrs: luu(c) }
}

/** Khả năng còn nhớ một thẻ, từ 0 đến 1. */
export const doNho = (t: The, luc: number) => f.retrievability(doc(t), luc)

// Khi mọi thứ ngang nhau, đoán tranh lạ được ưu tiên vì đó là mục tiêu chính.
const UU_TIEN = ['truong-phai', 'chi-tiet', 'tac-gia', 'cau-chuyen', 'ky-thuat']

/** Các thẻ của hôm nay: đến hạn, dễ quên nhất trước, cả ngày không quá TOI_DA. */
export function theHomNay(the: The[], lanOn: LanOn[], luc: number, conNoiDung: (t: The) => boolean = () => true) {
  const dau = ngayHoc(luc), cuoi = ngayHoc(luc, 1)
  const nay = lanOn.filter((l) => l.luc >= dau && l.luc < cuoi), daOn = nay.length
  let chuyen = nay.filter((l) => l.the.startsWith('cau-chuyen:')).length
  const xep = the.filter((t) => t.han < cuoi && conNoiDung(t))
    .map((t) => ({ t, k: doNho(t, luc) }))
    .sort((a, b) => a.k - b.k || a.t.han - b.t.han || UU_TIEN.indexOf(a.t.loai) - UU_TIEN.indexOf(b.t.loai)).map((x) => x.t)
  // Thẻ câu chuyện mới vượt mức thì xuống cuối, chỉ lấy khi còn chỗ.
  const du = new Set(xep.filter((t) => t.loai === 'cau-chuyen' && !t.fsrs.reps && ++chuyen > CHUYEN_MOI))
  return xepXen([...xep.filter((t) => !du.has(t)), ...du].slice(0, Math.max(0, TOI_DA - daOn)))
}

const THU_TU = ['chi-tiet', 'tac-gia', 'ky-thuat', 'cau-chuyen']
/** Xen kẽ cả bức lẫn dạng câu. Câu "chi tiết" hỏi trước, vì các câu kia để lộ cả bức tranh. */
function xepXen(the: The[]) {
  const theo = new Map<string, The[]>(), phai = the.filter((t) => t.loai === 'truong-phai')
  for (const t of the) if (t.loai !== 'truong-phai') theo.set(t.muc, [...(theo.get(t.muc) ?? []), t])
  // Mỗi bức bắt đầu trễ hơn bức trước gần một nhịp, nên các dạng câu tự lồng vào nhau.
  const cho = [...theo.values()].flatMap((n, g) =>
    n.sort((a, b) => THU_TU.indexOf(a.loai) - THU_TU.indexOf(b.loai)).map((t, i) => ({ t, k: i + g * 0.9 })))
  const cuoi = Math.max(1, ...cho.map((x) => x.k))
  phai.forEach((t, j) => cho.push({ t, k: ((j + 0.5) / phai.length) * cuoi }))
  return cho.sort((a, b) => a.k - b.k).map((x) => x.t)
}

import type { LanOn, The } from '../luu-tru/kieu.ts'
import type { NoiDung } from '../noi-dung/schema.ts'

type Kho = Pick<NoiDung, 'tacPham' | 'hoaSi' | 'truongPhai' | 'kyThuat' | 'luyenMat'>

export interface CauHoi {
  hoi: string
  /** Bức tranh hiện ra, nằm trong tacPham hoặc luyenMat. */
  tranh: string
  /** Chỉ hiện ô cắt quanh chi tiết này. */
  chiTiet?: number
  dung: string
  phuongAn: { id: string; ten: string }[]
  /** Đã hết tranh lạ nên dùng lại bức gặp lâu nhất. */
  gapLai?: boolean
}

export function tron<T>(a: T[], ngau: () => number) {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(ngau() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] }
  return b
}

/** Nội dung của thẻ còn tồn tại và đủ để đặt câu hỏi không. */
export const conNoiDung = (t: Pick<The, 'loai' | 'muc'>, k: Kho) =>
  t.loai === 'truong-phai' ? t.muc in k.truongPhai && Object.values(k.luyenMat).some((l) => l.truongPhai === t.muc) : t.muc in k.tacPham && !(t.loai === 'tac-gia' && k.hoaSi[k.tacPham[t.muc].hoaSi].voDanh)

/** Bức lạ chưa từng gặp; hết thì lấy bức gặp lâu nhất. */
export function chonTranhLa(truongPhai: string, k: Kho, lanOn: LanOn[], ngau: () => number) {
  const gap = new Map<string, number>()
  for (const l of lanOn) if (l.tranh) gap.set(l.tranh, Math.max(gap.get(l.tranh) ?? 0, l.luc))
  const ung = Object.keys(k.luyenMat).filter((i) => k.luyenMat[i].truongPhai === truongPhai)
  const la = ung.filter((i) => !gap.has(i))
  if (la.length) return { tranh: tron(la, ngau)[0], gapLai: false }
  return { tranh: ung.sort((a, b) => gap.get(a)! - gap.get(b)!)[0], gapLai: true }
}

export function taoCauHoi(t: The, k: Kho, lanOn: LanOn[], daHoc: Set<string>, ngau: () => number = Math.random): CauHoi {
  // Ba phương án sai, ưu tiên những gì người học đã gặp để câu hỏi không quá dễ.
  const pa = (bang: Record<string, { ten: string }>, dung: string, quen: Set<string>, bo: string[] = []) => {
    const con = tron(Object.keys(bang).filter((i) => i !== dung && !bo.includes(i)), ngau).sort((a, b) => +quen.has(b) - +quen.has(a))
    return tron([dung, ...con.slice(0, 3)], ngau).map((id) => ({ id, ten: bang[id].ten }))
  }
  const hoc = [...daHoc].map((i) => k.tacPham[i]).filter(Boolean)

  if (t.loai === 'truong-phai') {
    const { tranh, gapLai } = chonTranhLa(t.muc, k, lanOn, ngau)
    return {
      hoi: 'Bức này thuộc trường phái nào?', tranh, gapLai, dung: t.muc,
      phuongAn: pa(k.truongPhai, t.muc, new Set(hoc.map((h) => h.truongPhai)), k.luyenMat[tranh].truongPhaiGanDung),
    }
  }
  const p = k.tacPham[t.muc]
  if (t.loai === 'chi-tiet')
    return { hoi: 'Chi tiết này nằm trong bức nào?', tranh: t.muc, chiTiet: Math.floor(ngau() * p.chiTiet.length), dung: t.muc, phuongAn: pa(k.tacPham, t.muc, daHoc) }
  if (t.loai === 'tac-gia')
    return {
      hoi: 'Ai là tác giả bức này?', tranh: t.muc, dung: p.hoaSi,
      phuongAn: pa(k.hoaSi, p.hoaSi, new Set(hoc.map((h) => h.hoaSi)), Object.keys(k.hoaSi).filter((i) => k.hoaSi[i].voDanh)),
    }
  const dung = tron(p.kyThuat, ngau)[0]
  return {
    hoi: 'Kỹ thuật nào nổi bật trong bức này?', tranh: t.muc, dung,
    phuongAn: pa(k.kyThuat, dung, new Set(hoc.flatMap((h) => h.kyThuat)), [...p.kyThuat, ...p.kyThuatGanDung]),
  }
}

import type { LanOn, TatCa, The } from '../luu-tru/kieu.ts'
import { DIEM, doNho } from './lich.ts'

export type MucNho = 'soi' | 'quen' | 'on'
export interface BucNho { id: string; muc: MucNho; quen: The['loai'][]; daHoi: number; tong: number }

/** Khả năng còn nhớ thấp hơn mức này thì coi như bức tranh đang mờ dần, dù lần trước trả lời đúng. */
const MO_DAN = 0.7

/**
 * Mỗi bức đã học đang nhớ tới đâu, theo lần trả lời gần nhất của từng thẻ:
 * soi = có câu chưa nhớ hoặc đã lâu chưa ôn; on = câu nào cũng đã hỏi và nhớ; quen = còn câu chưa hỏi tới.
 * Thẻ trường phái không tính, vì nó hỏi về tranh lạ chứ không về bức này.
 */
export function nhoTungBuc(d: Pick<TatCa, 'tienDo' | 'the' | 'lanOn'>, luc: number, con: (t: The) => boolean = () => true): BucNho[] {
  const cuoi = new Map<string, LanOn>()
  for (const l of d.lanOn) if (l.luc >= (cuoi.get(l.the)?.luc ?? 0)) cuoi.set(l.the, l)
  const theo = new Map<string, The[]>()
  for (const t of d.the) if (t.loai !== 'truong-phai' && con(t)) theo.set(t.muc, [...(theo.get(t.muc) ?? []), t])
  return d.tienDo.filter((t) => t.xongLuc).sort((a, b) => b.xongLuc! - a.xongLuc!).map(({ id }) => {
    const the = theo.get(id) ?? [], hoi = the.filter((t) => t.fsrs.reps)
    const quen = hoi.filter((t) => { const l = cuoi.get(t.id); return l && (!l.dung || l.diem === DIEM.quen) }).map((t) => t.loai)
    const muc = quen.length || hoi.some((t) => doNho(t, luc) < MO_DAN) ? 'soi' : the.length && hoi.length === the.length ? 'on' : 'quen'
    return { id, muc, quen, daHoi: hoi.length, tong: the.length }
  })
}

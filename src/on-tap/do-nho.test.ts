import { describe, expect, it } from 'vitest'
import type { LanOn, The } from '../luu-tru/kieu.ts'
import * as kho from '../noi-dung/index.ts'
import { nhoTungBuc } from './do-nho.ts'
import { chamThe, DIEM, theConThieu, type Diem } from './lich.ts'

const T0 = +new Date('2026-03-10T20:00'), NGAY = 864e5
const tienDo = [{ id: 'mona-lisa', xongLuc: T0 }]
/** Trả lời các loại thẻ cho trước, theo thứ tự, mỗi câu cách nhau một phút. */
const on = (ds: [The['loai'], Diem, boolean?][]) => {
  let the = theConThieu(tienDo, [], kho.tacPham, kho.hoaSi)
  const lanOn: LanOn[] = ds.map(([loai, diem, dung = diem > 1], i) => {
    const luc = T0 + NGAY + i * 6e4, id = `${loai}:mona-lisa`
    the = the.map((t) => (t.id === id ? chamThe(t, diem, luc) : t))
    return { id: String(i), the: id, luc, diem, dung }
  })
  return { tienDo, the, lanOn }
}
const DU: [The['loai'], Diem][] = [['chi-tiet', DIEM.nho], ['tac-gia', DIEM.nho], ['ky-thuat', DIEM.kho], ['cau-chuyen', DIEM.de]]
const xem = (d: ReturnType<typeof on>, luc = T0 + NGAY + 36e5) => nhoTungBuc(d, luc)[0]

describe('mỗi bức đang nhớ tới đâu', () => {
  it('chưa hỏi hoặc mới hỏi vài câu: đang quen', () => {
    expect(xem(on([]))).toMatchObject({ muc: 'quen', daHoi: 0, tong: 4 })
    expect(xem(on(DU.slice(0, 2)))).toMatchObject({ muc: 'quen', daHoi: 2 })
  })
  it('hỏi đủ và nhớ cả: đã ổn', () => expect(xem(on(DU)).muc).toBe('on'))
  it('lần gần nhất sai hoặc đoán mò: cần xem lại, kèm phần chưa nhớ', () => {
    expect(xem(on([...DU, ['tac-gia', DIEM.quen]]))).toMatchObject({ muc: 'soi', quen: ['tac-gia'] })
    expect(xem(on([['ky-thuat', DIEM.quen, true]]))).toMatchObject({ muc: 'soi', quen: ['ky-thuat'] })
  })
  it('sai rồi trả lời lại đúng thì hết cần xem lại', () => expect(xem(on([['tac-gia', DIEM.quen], ...DU])).muc).toBe('on'))
  it('bỏ quá lâu thì mờ dần', () => expect(xem(on(DU), T0 + 300 * NGAY)).toMatchObject({ muc: 'soi', quen: [] }))
  it('bức chưa học xong thì không tính', () => expect(nhoTungBuc({ tienDo: [{ id: 'mona-lisa', moLuc: T0 }], the: [], lanOn: [] }, T0)).toEqual([]))
})

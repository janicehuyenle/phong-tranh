import { describe, expect, it } from 'vitest'
import type { LanOn, The } from '../luu-tru/kieu.ts'
import * as kho from '../noi-dung/index.ts'
import { chamThe, CHUYEN_MOI, DIEM, ngayHoc, theConThieu, theHomNay, TOI_DA } from './lich.ts'

const luc = (s: string) => +new Date(s)
const NGAY = 864e5
const T0 = luc('2026-03-10T20:00')
const moi = (id = 'mona-lisa', xongLuc = T0) => theConThieu([{ id, xongLuc }], [], kho.tacPham, kho.hoaSi)
const lan = (n: number, l: number): LanOn[] => Array.from({ length: n }, (_, i) => ({ id: `${l}-${i}`, the: 'x', luc: l, diem: 3, dung: true }))

describe('ngày học bắt đầu lúc 4 giờ sáng', () => {
  it('3:59 vẫn là hôm trước, 4:00 là ngày mới', () => {
    expect(ngayHoc(luc('2026-03-11T03:59'))).toBe(luc('2026-03-10T04:00'))
    expect(ngayHoc(luc('2026-03-11T04:00'))).toBe(luc('2026-03-11T04:00'))
  })
  it('qua tháng và qua năm', () => expect(ngayHoc(luc('2026-12-31T23:00'), 1)).toBe(luc('2027-01-01T04:00')))
})

describe('tạo thẻ', () => {
  it('học xong một bức: 4 thẻ của bức và 1 thẻ trường phái, đến hạn từ hôm sau', () => {
    const t = moi()
    expect(t.map((x) => x.id)).toEqual(['chi-tiet:mona-lisa', 'tac-gia:mona-lisa', 'ky-thuat:mona-lisa', 'cau-chuyen:mona-lisa', 'truong-phai:phuc-hung'])
    expect(theHomNay(t, [], T0 + 3600e3)).toEqual([])
    expect(theHomNay(t, [], luc('2026-03-11T03:00'))).toEqual([])
    expect(theHomNay(t, [], luc('2026-03-11T04:00'))).toHaveLength(5)
  })
  it('bức thứ hai cùng trường phái không tạo lại thẻ trường phái', () => {
    const hai = theConThieu([{ id: 'mona-lisa', xongLuc: T0 }, { id: 'su-tao-dung-adam', xongLuc: T0 }], moi(), kho.tacPham, kho.hoaSi)
    expect(hai.map((x) => x.id)).toEqual(['chi-tiet:su-tao-dung-adam', 'tac-gia:su-tao-dung-adam', 'ky-thuat:su-tao-dung-adam', 'cau-chuyen:su-tao-dung-adam'])
  })
  it('bức chưa học xong hoặc không còn trong app thì bỏ qua', () =>
    expect(theConThieu([{ id: 'mona-lisa', moLuc: T0 }, { id: 'da-xoa', xongLuc: T0 }], [], kho.tacPham, kho.hoaSi)).toEqual([]))
})

describe('chấm thẻ', () => {
  const sang = luc('2026-03-11T09:00'), t = moi()[0]
  it('sai: gặp lại ngay hôm sau', () => {
    const s = chamThe(t, DIEM.quen, sang)
    expect(ngayHoc(s.han)).toBe(ngayHoc(sang, 1))
    expect(theHomNay([s], [], sang)).toEqual([])
    expect(theHomNay([s], [], sang + NGAY)).toHaveLength(1)
  })
  it('nhớ càng rõ thì càng lâu mới gặp lại', () => {
    const [q, k, n, d] = [DIEM.quen, DIEM.kho, DIEM.nho, DIEM.de].map((x) => chamThe(t, x, sang).han)
    expect(q).toBeLessThan(k); expect(k).toBeLessThan(n); expect(n).toBeLessThan(d)
  })
  it('đúng nhiều lần thì khoảng cách giãn ra, quên thì co lại', () => {
    let x = t, l = sang
    const cach: number[] = []
    for (let i = 0; i < 4; i++) { x = chamThe(x, DIEM.nho, l); cach.push(x.han - l); l = x.han }
    expect(cach).toEqual([...cach].sort((a, b) => a - b))
    expect(chamThe(x, DIEM.quen, l).han - l).toBeLessThan(cach[3])
    expect(chamThe(x, DIEM.quen, l).fsrs.lapses).toBe(1)
  })
  it('ôn buổi tối, sáng sớm ngày đến hạn đã thấy thẻ', () => {
    const toi = luc('2026-03-11T22:00'), s = chamThe(t, DIEM.quen, toi)
    expect(theHomNay([s], [], luc('2026-03-12T06:00'))).toHaveLength(1)
  })
  it('thẻ gốc không bị sửa, nên đổi mức nhớ không thành ôn hai lần', () => {
    const goc = structuredClone(t)
    chamThe(t, DIEM.nho, sang)
    expect(t).toEqual(goc)
    expect(chamThe(t, DIEM.kho, sang).fsrs.reps).toBe(1)
  })
})

describe('thẻ hôm nay', () => {
  const nay = luc('2026-03-20T09:00')
  const nhieu = theConThieu(Object.keys(kho.tacPham).map((id) => ({ id, xongLuc: T0 })), [], kho.tacPham, kho.hoaSi)
  it('không quá 15 thẻ, tính cả thẻ đã ôn trong ngày', () => {
    expect(nhieu.length).toBeGreaterThan(30)
    expect(theHomNay(nhieu, [], nay)).toHaveLength(TOI_DA)
    expect(theHomNay(nhieu, lan(10, nay - 3600e3), nay)).toHaveLength(5)
    expect(theHomNay(nhieu, lan(15, nay - 3600e3), nay)).toHaveLength(0)
    expect(theHomNay(nhieu, lan(15, nay - NGAY), nay)).toHaveLength(TOI_DA)
  })
  it('ưu tiên thẻ dễ quên nhất', () => {
    const on = (t: The, d: 1 | 2 | 3 | 4, l: number) => chamThe(t, d, l)
    const vung = nhieu.slice(0, 15).map((t) => on(on(t, 3, T0), 3, T0 + 3 * NGAY)), yeu = on(nhieu[15], 1, T0)
    const chon = theHomNay([...vung, yeu], [], T0 + 60 * NGAY)
    expect(chon).toHaveLength(TOI_DA)
    expect(chon.map((t) => t.id)).toContain(yeu.id)
  })
  it('khi quá nhiều thẻ cùng đến hạn, vẫn giữ các câu đoán tranh lạ', () => {
    const phai = Math.min(TOI_DA, Object.keys(kho.truongPhai).length)
    expect(theHomNay(nhieu, [], nay).filter((t) => t.loai === 'truong-phai')).toHaveLength(phai)
  })
  it('câu chi tiết của một bức luôn hỏi trước câu tác giả và kỹ thuật', () => {
    const ids = theHomNay(moi(), [], nay).map((t) => t.loai)
    expect(ids.indexOf('chi-tiet')).toBeLessThan(ids.indexOf('tac-gia'))
    expect(ids.indexOf('chi-tiet')).toBeLessThan(ids.indexOf('ky-thuat'))
  })
  it('xen kẽ: không quá hai câu cùng dạng và không có cùng một bức liền nhau', () => {
    const ba = theHomNay(['mona-lisa', 'dem-day-sao', 'tuan-dem'].flatMap((id) => moi(id)), [], nay)
    expect(ba).toHaveLength(15)
    ba.forEach((t, i) => {
      if (i > 0) expect(t.muc).not.toBe(ba[i - 1].muc)
      if (i > 1) expect(new Set([t.loai, ba[i - 1].loai, ba[i - 2].loai]).size).toBeGreaterThan(1)
    })
  })
  it('thẻ câu chuyện mới không chiếm hết phần ôn, trừ khi còn chỗ', () => {
    // Người đã ôn lâu, vừa cập nhật app: thẻ cũ đến hạn, thẻ câu chuyện của mọi bức đều mới.
    const cu = nhieu.map((t) => (t.loai === 'cau-chuyen' ? t : chamThe(t, 1, T0)))
    const chuyen = (d: The[], l: LanOn[] = []) => theHomNay(d, l, nay).filter((t) => t.loai === 'cau-chuyen').length
    expect(chuyen(cu)).toBe(CHUYEN_MOI)
    expect(chuyen(cu, lan(2, nay - 3600e3).map((l) => ({ ...l, the: 'cau-chuyen:x' })))).toBe(CHUYEN_MOI - 2)
    expect(chuyen(cu.filter((t) => t.loai === 'cau-chuyen'))).toBe(TOI_DA)
  })
  it('bỏ qua thẻ mà nội dung không còn', () => expect(theHomNay(moi(), [], nay, () => false)).toEqual([]))
})

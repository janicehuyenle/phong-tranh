import { describe, expect, it } from 'vitest'
import type { LanOn, The } from '../luu-tru/kieu.ts'
import * as kho from '../noi-dung/index.ts'
import { chonTranhLa, conNoiDung, taoCauHoi } from './cau-hoi.ts'
import { theConThieu } from './lich.ts'

const the = theConThieu(Object.keys(kho.tacPham).map((id) => ({ id, xongLuc: 1e12 })), [], kho.tacPham, kho.hoaSi)
const gap = (tranh: string, luc: number): LanOn => ({ id: tranh, the: 'x', luc, diem: 3, dung: true, tranh })

const lanThu = (t: The, reps: number): The => ({ ...t, fsrs: { ...t.fsrs, reps } })

describe('đổi cách hỏi theo số lần ôn', () => {
  const tatCa = new Set(Object.keys(kho.tacPham))
  const lan = (id: string, reps: number, hoc = tatCa) => taoCauHoi(lanThu(the.find((t) => t.id === id)!, reps), kho, [], hoc)
  // Lần 0 hay lần 1 hỏi bằng ảnh là tùy thẻ; ở đây lấy đúng lần hỏi bằng ảnh.
  const hoi = (id: string, hoc = tatCa) => lan(id, [0, 1].find((r) => lan(id, r).chonAnh) ?? 1, hoc)
  it('chi tiết, tác giả, câu chuyện đều có hai cách hỏi', () => {
    for (const id of ['chi-tiet:mona-lisa', 'tac-gia:mona-lisa', 'cau-chuyen:mona-lisa']) {
      for (const r of [0, 1, 2]) expect(!!lan(id, r).chonAnh, id).toBe(!lan(id, r + 1).chonAnh)
    }
  })
  it('ngay lần ôn đầu đã có cả hai cách hỏi', () => {
    for (const loai of ['chi-tiet', 'tac-gia', 'cau-chuyen']) {
      const ds = the.filter((t) => t.loai === loai), n = ds.filter((t) => lan(t.id, 0).chonAnh).length / ds.length
      expect(n, loai).toBeGreaterThan(0.25); expect(n, loai).toBeLessThan(0.75)
    }
  })
  it('chọn tranh của một họa sĩ: không có hai bức cùng đúng', () => {
    for (let i = 0; i < 200; i++) expect(hoi('tac-gia:dem-day-sao').phuongAn.filter((p) => kho.tacPham[p.id].hoaSi === 'van-gogh')).toHaveLength(1)
  })
  it('chọn chi tiết chỉ dùng tranh đã học; chưa đủ thì hỏi kiểu cũ', () => {
    const hoc = new Set(['mona-lisa', 'dem-day-sao', 'tuan-dem', 'nu-hon'])
    expect(hoi('chi-tiet:mona-lisa', hoc).phuongAn.map((p) => p.id).sort()).toEqual([...hoc].sort())
    expect(hoi('chi-tiet:mona-lisa', new Set(['mona-lisa', 'nu-hon'])).chonAnh).toBeFalsy()
  })
  it('câu mở đầu đúng với nhiều bức thì không đem ra hỏi', () => { for (const r of [0, 1]) expect(lan('cau-chuyen:tu-hoa-nam-1500', r).trich).toBeUndefined() })
})

describe('câu hỏi', () => {
  it('mọi thẻ: 4 phương án khác nhau, có đáp án đúng', () => {
    for (const t of the) for (let i = 0; i < 30; i++) {
      const c = taoCauHoi(lanThu(t, i), kho, [], i % 3 ? new Set(Object.keys(kho.tacPham)) : new Set())
      expect(new Set(c.phuongAn.map((p) => p.ten)).size, t.id).toBe(4)
      expect(c.phuongAn.map((p) => p.id), t.id).toContain(c.dung)
    }
  })
  it('kỹ thuật cũng đúng một phần thì không đưa ra làm phương án sai', () => {
    for (const t of the.filter((x) => x.loai === 'ky-thuat')) for (let i = 0; i < 40; i++) {
      const c = taoCauHoi(t, kho, [], new Set()), p = kho.tacPham[t.muc]
      for (const a of c.phuongAn) if (a.id !== c.dung) expect([...p.kyThuat, ...p.kyThuatGanDung]).not.toContain(a.id)
    }
  })
  it('trường phái gần đúng cũng vậy', () => {
    for (const t of the.filter((x) => x.loai === 'truong-phai')) for (let i = 0; i < 60; i++) {
      const c = taoCauHoi(t, kho, [], new Set())
      for (const g of kho.luyenMat[c.tranh].truongPhaiGanDung) expect(c.phuongAn.map((a) => a.id)).not.toContain(g)
    }
  })
  it('phương án sai ưu tiên những gì đã học', () => {
    const t = the.find((x) => x.id === 'tac-gia:mona-lisa') as The
    const c = [0, 1].map((r) => taoCauHoi(lanThu(t, r), kho, [], new Set(['mona-lisa', 'dem-day-sao', 'tuan-dem', 'nu-hon']))).find((x) => !x.chonAnh)!
    expect(c.phuongAn.map((p) => p.id).sort()).toEqual(['klimt', 'leonardo-da-vinci', 'rembrandt', 'van-gogh'])
  })
})

describe('tranh không rõ tác giả', () => {
  it('không có thẻ hỏi tác giả, kể cả thẻ cũ lỡ có', () => {
    expect(the.map((t) => t.id)).not.toContain('tac-gia:dam-cuoi-chuot')
    expect(the.map((t) => t.id)).toContain('chi-tiet:dam-cuoi-chuot')
    expect(conNoiDung({ loai: 'tac-gia', muc: 'dam-cuoi-chuot' }, kho)).toBe(false)
    expect(conNoiDung({ loai: 'tac-gia', muc: 'mona-lisa' }, kho)).toBe(true)
  })
  it('không đưa nghệ nhân vô danh ra làm phương án sai', () => {
    for (const t of the.filter((x) => x.loai === 'tac-gia')) for (let i = 0; i < 40; i++)
      expect(taoCauHoi(t, kho, [], new Set(['dam-cuoi-chuot'])).phuongAn.map((a) => a.id)).not.toContain('nghe-nhan-dong-ho')
  })
})

describe('tranh lạ', () => {
  it('trường phái nào cũng có ít nhất 2 bức', () => {
    for (const p of Object.keys(kho.truongPhai)) expect(Object.values(kho.luyenMat).filter((l) => l.truongPhai === p).length, p).toBeGreaterThanOrEqual(2)
  })
  it('chỉ đưa ra bức chưa từng gặp, hết mới dùng lại bức gặp lâu nhất và nói rõ', () => {
    const lan: LanOn[] = [], n = Object.values(kho.luyenMat).filter((l) => l.truongPhai === 'an-tuong').length
    for (let i = 0; i < n; i++) {
      const c = chonTranhLa('an-tuong', kho, lan, Math.random)
      expect(c.gapLai).toBe(false)
      expect(lan.map((l) => l.tranh)).not.toContain(c.tranh)
      expect(kho.luyenMat[c.tranh].truongPhai).toBe('an-tuong')
      lan.push(gap(c.tranh, 1000 + i))
    }
    expect(chonTranhLa('an-tuong', kho, lan, Math.random)).toEqual({ tranh: lan[0].tranh, gapLai: true })
    lan.push(gap(lan[0].tranh!, 9000))
    expect(chonTranhLa('an-tuong', kho, lan, Math.random).tranh).toBe(lan[1].tranh)
  })
})

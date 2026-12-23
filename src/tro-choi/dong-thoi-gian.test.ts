import { describe, expect, it } from 'vitest'
import * as kho from '../noi-dung/index.ts'
import { CACH_NAM, chen, choDung, SO_DAT, taoVan, theKy, tranhHopLe } from './dong-thoi-gian.ts'

const moi = kho.loTrinh, nam = (i: string) => kho.tacPham[i].nam

describe('Dòng thời gian', () => {
  it('học bao nhiêu bức cũng đủ ván, mỗi bức một thế kỷ và cách nhau rõ ràng', () => {
    for (let n = 0; n <= moi.length; n++) {
      const van = taoVan(kho, new Set(moi.slice(0, n)))
      expect(new Set(van).size).toBe(SO_DAT + 1)
      expect(new Set(van.map((i) => theKy(nam(i)))).size).toBe(van.length)
      const hang = van.reduce<string[]>((h, i) => chen(i, h, kho), [])
      for (let j = 1; j < hang.length; j++) expect(nam(hang[j]).tu! - nam(hang[j - 1]).den!).toBeGreaterThanOrEqual(CACH_NAM)
    }
  })
  it('không hỏi bức không rõ năm hoặc có năm trong tên', () => {
    const hop = tranhHopLe(kho)
    for (const i of ['dam-cuoi-chuot', 'tu-hoa-nam-1500', 'ngay-3-thang-5-nam-1808']) {
      expect(moi).toContain(i)
      expect(hop).not.toContain(i)
    }
  })
  it('chỗ đúng tính từ đầu hàng', () => {
    const hang = ['vo-chong-arnolfini', 'las-meninas', 'tieng-thet']
    expect(choDung('dau-xuan', hang, kho)).toBe(0)
    expect(choDung('tuan-dem', hang, kho)).toBe(1)
    expect(choDung('composition-viii', hang, kho)).toBe(3)
    expect(chen('tuan-dem', hang, kho)).toEqual(['vo-chong-arnolfini', 'tuan-dem', 'las-meninas', 'tieng-thet'])
  })
  it('chưa học gì thì ván sau vẫn hầu hết là bức khác', () => {
    for (let n = 0; n < 50; n++) {
      const dau = taoVan(kho, new Set()), sau = taoVan(kho, new Set(), Math.random, dau)
      expect(sau.filter((i) => dau.includes(i)).length).toBeLessThanOrEqual(2)
    }
  })
  it('học nhiều thì chỉ gặp bức đã học, và ván sau hầu hết là bức khác', () => {
    const hoc = new Set(moi.slice(0, 60))
    for (let n = 0; n < 50; n++) {
      const dau = taoVan(kho, hoc), sau = taoVan(kho, hoc, Math.random, dau)
      expect([...dau, ...sau].every((i) => hoc.has(i))).toBe(true)
      expect(sau.filter((i) => dau.includes(i)).length).toBeLessThanOrEqual(3)
    }
  })
})

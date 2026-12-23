import { describe, expect, it } from 'vitest'
import * as kho from '../noi-dung/index.ts'
import { chuThe, SO_CAP, SO_LUOT, taoVan } from './ghep-doi.ts'

const moi = kho.loTrinh

describe('Ghép đôi', () => {
  it('học bao nhiêu bức cũng đủ ván, mỗi thẻ chữ chỉ khớp một bức', () => {
    for (let n = 0; n <= moi.length; n++) {
      const van = taoVan(kho, new Set(moi.slice(0, n)))
      expect(van).toHaveLength(SO_LUOT)
      for (const l of van) {
        expect(new Set(l.tranh).size).toBe(SO_CAP)
        expect([...l.the].sort()).toEqual([...l.tranh].sort())
        expect(new Set(l.the.map((i) => chuThe(i, l.kieu, kho))).size).toBe(SO_CAP)
      }
      for (const kieu of ['cau-chuyen', 'tac-gia']) {
        const ds = van.filter((l) => l.kieu === kieu).flatMap((l) => l.tranh)
        expect(new Set(ds).size).toBe(ds.length)
      }
    }
  })
  it('chỉ hỏi tác giả ở bức đã học và biết người vẽ; không dùng câu mở đầu quá chung', () => {
    for (let n = 0; n <= moi.length; n++) {
      const hoc = new Set(moi.slice(0, n))
      for (const l of taoVan(kho, hoc)) for (const i of l.tranh) {
        if (l.kieu === 'tac-gia') { expect(hoc.has(i)).toBe(true); expect(kho.hoaSi[kho.tacPham[i].hoaSi].voDanh).toBe(false) }
        else expect(kho.tacPham[i].hoiCauMoDau).toBe(true)
      }
    }
  })
  it('chưa học gì thì cả ván là câu chuyện; học nhiều thì xen kẽ hai kiểu', () => {
    expect(taoVan(kho, new Set()).every((l) => l.kieu === 'cau-chuyen')).toBe(true)
    expect(taoVan(kho, new Set(moi)).map((l) => l.kieu)).toEqual(['cau-chuyen', 'tac-gia', 'cau-chuyen', 'tac-gia'])
  })
  it('học đủ nhiều thì chỉ gặp bức đã học, và ván sau không lặp ván trước', () => {
    const hoc = new Set(moi.slice(0, 50)), dau = taoVan(kho, hoc).flatMap((l) => l.tranh)
    expect(dau.every((i) => hoc.has(i))).toBe(true)
    expect(new Set(dau).size).toBe(SO_LUOT * SO_CAP)
    expect(taoVan(kho, hoc, Math.random, dau).flatMap((l) => l.tranh).filter((i) => dau.includes(i))).toEqual([])
  })
})

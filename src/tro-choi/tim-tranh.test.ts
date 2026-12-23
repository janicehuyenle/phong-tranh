import { describe, expect, it } from 'vitest'
import * as kho from '../noi-dung/index.ts'
import { chiHuong, MOI_TRANH, SO_TRANH, taoVan, tranhHopLe, trung } from './tim-tranh.ts'

const hop = tranhHopLe(kho)

describe('Tìm trong tranh', () => {
  it('học bao nhiêu bức cũng đủ ván, không hỏi chi tiết bị loại', () => {
    for (let n = 0; n <= kho.loTrinh.length; n++) {
      const van = taoVan(kho, new Set(kho.loTrinh.slice(0, n)))
      expect(new Set(van.map((c) => `${c.tranh}:${c.chiTiet}`)).size).toBe(SO_TRANH * MOI_TRANH)
      expect(new Set(van.map((c) => c.tranh)).size).toBe(SO_TRANH)
      for (const c of van) expect(kho.tacPham[c.tranh].chiTiet[c.chiTiet].timDuoc).toBe(true)
    }
  })
  it('học đủ thì chỉ hỏi bức đã học, ván sau không lặp ván trước', () => {
    const hoc = new Set(hop.slice(0, 8)), dau = taoVan(kho, hoc).map((c) => c.tranh)
    expect(dau.every((i) => hoc.has(i))).toBe(true)
    expect(taoVan(kho, hoc, Math.random, dau).filter((c) => dau.includes(c.tranh))).toEqual([])
  })
  it('chạm giữa chi tiết luôn trúng, kể cả trên màn hình nhỏ', () => {
    for (const i of hop) for (const c of kho.tacPham[i].chiTiet) expect(trung(c, c, kho.tiLe[i], 160)).toBe(true)
  })
  it('vùng đúng theo ô phóng to, nhưng không nhỏ hơn đầu ngón tay', () => {
    const c = { x: 50, y: 50, phong: 2 }
    expect(trung({ x: 74, y: 50 }, c, 1, 300)).toBe(true)
    expect(trung({ x: 76, y: 50 }, c, 1, 300)).toBe(false)
    expect(trung({ x: 57, y: 50 }, { ...c, phong: 8 }, 1, 300)).toBe(true)
    // Tranh dọc: cùng số phần trăm nhưng theo chiều cao thì xa hơn.
    expect(trung({ x: 50, y: 70 }, c, 0.5, 300)).toBe(false)
  })
  it('chỉ đúng hướng cần tìm', () => {
    const c = { x: 80, y: 20, phong: 4 }
    expect(chiHuong({ x: 20, y: 80 }, c, 1, 300)).toBe('sang phải và lên trên')
    expect(chiHuong({ x: 80, y: 80 }, c, 1, 300)).toBe('lên trên')
  })
})

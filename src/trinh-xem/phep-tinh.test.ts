import { describe, expect, it } from 'vitest'
import { catO, gioiHan, phongTai, S_MAX, TOAN_CANH, toiChiTiet, vuaKhung } from './phep-tinh.ts'

const khung = { w: 390, h: 600 }

describe('phép tính phóng và kéo', () => {
  it('tranh ngang vừa chiều rộng, tranh dọc vừa chiều cao', () => {
    expect(vuaKhung(khung, 2)).toEqual({ w: 390, h: 195 })
    expect(vuaKhung(khung, 0.5)).toEqual({ w: 300, h: 600 })
  })
  it('giữ nguyên điểm dưới ngón tay khi phóng', () => {
    const t = { s: 1.5, x: 20, y: -30 }, p = { x: 80, y: 120 }
    const truoc = [(p.x - t.x) / t.s, (p.y - t.y) / t.s]
    const m = phongTai(t, 4, p.x, p.y)
    expect((p.x - m.x) / m.s).toBeCloseTo(truoc[0])
    expect((p.y - m.y) / m.s).toBeCloseTo(truoc[1])
  })
  it('không cho kéo tranh ra khỏi khung, không vượt mức phóng', () => {
    const tranh = vuaKhung(khung, 2)
    expect(gioiHan({ s: 1, x: 99, y: 99 }, khung, tranh)).toEqual(TOAN_CANH)
    expect(gioiHan({ s: 2, x: 9999, y: 50 }, khung, tranh)).toEqual({ s: 2, x: 195, y: 0 })
    expect(gioiHan({ s: 0.3, x: 0, y: 0 }, khung, tranh).s).toBe(1)
    expect(gioiHan({ s: 50, x: 0, y: 0 }, khung, tranh).s).toBe(S_MAX)
  })
  it('đưa chi tiết vào giữa khung', () => {
    const tranh = vuaKhung(khung, 0.65)
    const t = toiChiTiet({ x: 40, y: 55, phong: 4 }, khung, tranh)
    expect((40 / 100 - 0.5) * tranh.w * t.s + t.x).toBeCloseTo(0)
    expect((55 / 100 - 0.5) * tranh.h * t.s + t.y).toBeCloseTo(0)
  })
  it('ô cắt luôn phủ kín và nằm trong tranh', () => {
    for (const tiLe of [0.67, 1, 2.15]) for (const x of [0, 13, 50, 100]) {
      const k = catO({ x, y: 93, phong: 3 }, tiLe, 1)
      expect(parseFloat(k.backgroundSize) / 100 / tiLe).toBeGreaterThanOrEqual(1 - 1e-9)
      for (const v of k.backgroundPosition.split(' ').map(parseFloat)) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(100) }
    }
  })
})

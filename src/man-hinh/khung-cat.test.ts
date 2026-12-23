import { describe, expect, it } from 'vitest'
import { catAnh, chiaCot, khungCat } from './khung-cat.ts'

describe('cắt ảnh trang chính', () => {
  it('ảnh vừa khung thì để giữa, không phóng', () => expect(khungCat(1, 10, 90, 1)).toEqual({ viTri: '50% 50%', phong: 1 }))
  it('ảnh ngang: chỉ dịch ngang tới điểm cần xem', () => expect(khungCat(2, 50, 10, 1)).toEqual({ viTri: '50% 50%', phong: 2 }))
  it('ảnh dọc: chỉ dịch dọc, điểm sát mép thì dừng ở mép', () => {
    expect(khungCat(0.5, 90, 5, 1).viTri).toBe('50% 0%')
    expect(khungCat(0.5, 90, 98, 1).viTri).toBe('50% 100%')
  })
})

describe('cắt ảnh trong ô', () => {
  it('cùng tỉ lệ thì vừa khít', () => expect(catAnh(1.5, { x: 10, y: 90 }, 1.5).kieu).toEqual({ width: '100%', height: '100%', left: '0%', top: '0%' }))
  it('luôn lấp đầy ô', () => {
    for (const r of [0.3, 1, 3]) for (const k of [0.6, 1, 2.1]) for (const x of [0, 50, 100]) {
      const { kieu } = catAnh(r, { x, y: x, phong: 1.5 }, k), so = (s: string) => parseFloat(s)
      for (const [dau, dai] of [[so(kieu.left), so(kieu.width)], [so(kieu.top), so(kieu.height)]]) {
        expect(dau).toBeLessThanOrEqual(1e-6)
        expect(dau + dai).toBeGreaterThanOrEqual(100 - 1e-6)
      }
    }
  })
  it('chia hai cột gần bằng nhau, không mất bức nào', () => expect(chiaCot(['a', 'b', 'c', 'd'], (i) => (i === 'a' ? 3 : 1))).toEqual([['a'], ['b', 'c', 'd']]))
})

import { describe, expect, it } from 'vitest'
import { khungCat } from './khung-cat.ts'

describe('cắt ảnh trang chính', () => {
  it('ảnh vừa khung thì để giữa, không phóng', () => expect(khungCat(1, 10, 90, 1)).toEqual({ viTri: '50% 50%', phong: 1 }))
  it('ảnh ngang: chỉ dịch ngang tới điểm cần xem', () => expect(khungCat(2, 50, 10, 1)).toEqual({ viTri: '50% 50%', phong: 2 }))
  it('ảnh dọc: chỉ dịch dọc, điểm sát mép thì dừng ở mép', () => {
    expect(khungCat(0.5, 90, 5, 1).viTri).toBe('50% 0%')
    expect(khungCat(0.5, 90, 98, 1).viTri).toBe('50% 100%')
  })
})

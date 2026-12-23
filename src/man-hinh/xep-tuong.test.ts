import { describe, expect, it } from 'vitest'
import { loTrinh, tiLe } from '../noi-dung/index.ts'
import { khungRieng, xepTuong } from './xep-tuong.ts'

const tatCa = loTrinh.map((i) => tiLe[i])

describe('xếp tranh lên tường', () => {
  it('chưa học bức nào thì tường trống', () => expect(xepTuong([]).khung).toEqual([]))
  it.each([1, 2, 5, 17, 50, tatCa.length])('%i bức: đủ tranh, nằm trong tường, không đè nhau', (n) => {
    const { khung, dai } = xepTuong(tatCa.slice(0, n))
    expect(khung).toHaveLength(n)
    khung.forEach((a, i) => {
      expect(a.y).toBeGreaterThan(1)
      expect(a.y + a.cao).toBeLessThan(80)
      expect(a.x + a.rong).toBeLessThan(dai)
      // Cảnh thấp nhất (máy 360 px) cao 497 px: vùng chạm vẫn từ 44 px.
      expect(Math.min(a.rong, a.cao) * 4.97).toBeGreaterThanOrEqual(44)
      for (const b of khung.slice(i + 1)) expect(a.x + a.rong <= b.x || a.y + a.cao <= b.y).toBe(true)
    })
  })
  it('tranh rất dẹt và rất cao vẫn treo được', () => {
    for (const k of xepTuong([12, 12, 12, 0.2, 0.2, 12]).khung) expect(Math.min(k.rong, k.cao) * 4.97).toBeGreaterThanOrEqual(44)
  })
  it('bài kế tiếp không rộng quá mức cho phép', () => {
    for (const r of [0.3, 1, 5]) { const k = khungRieng(r, 10, 33); expect(k.rong).toBeLessThanOrEqual(33.01); expect(k.y + k.cao).toBeLessThan(80) }
  })
})

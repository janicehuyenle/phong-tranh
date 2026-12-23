import { describe, expect, it } from 'vitest'
import * as kho from '../noi-dung/index.ts'
import { boiDen, CHE, SO_NGHI_PHAM, SO_VU, taoVan, taoVuAn, tinhDiem } from './tham-tu.ts'

const moi = Object.keys(kho.tacPham), tatCa = new Set(moi)
const che = (id: string, chu: string) => boiDen(chu, kho.tacPham[id], kho.hoaSi[kho.tacPham[id].hoaSi])

describe('Thám tử tranh', () => {
  it('bức nào cũng dựng được vụ án: 6 nghi phạm khác nhau, có thủ phạm, đủ 5 manh mối', () => {
    for (const id of moi) for (let i = 0; i < 10; i++) {
      const v = taoVuAn(id, kho, i % 2 ? tatCa : new Set())
      expect(new Set(v.nghiPham).size, id).toBe(SO_NGHI_PHAM)
      expect(v.nghiPham, id).toContain(id)
      expect(v.manhMoi, id).toHaveLength(5)
    }
  })
  it('manh mối bằng chữ không để lộ tên tranh hay tên họa sĩ', () => {
    for (const id of moi) {
      const t = kho.tacPham[id], h = kho.hoaSi[t.hoaSi]
      for (const d of [...t.cauChuyen, ...t.yNghia]) {
        const c = che(id, d.chu)
        expect(c, id).not.toContain(t.ten)
        if (!h.voDanh) expect(c, id).not.toContain(h.ten.replace(/\s*\(.*\)/, ''))
      }
    }
  })
  it('che cả tên gọi tắt, không che nhầm chữ khác', () => {
    expect(che('dem-day-sao', 'Van Gogh vẽ, rồi van Gogh gửi Theo.')).toBe(`${CHE} vẽ, rồi ${CHE} gửi Theo.`)
    expect(che('madalena-sam-hoi', 'La Tour vẽ cô.')).toBe(`${CHE} vẽ cô.`)
    expect(che('tu-hoa-voi-mu-rom', 'Vigée Le Brun thì đội mũ.')).toBe(`${CHE} thì đội mũ.`)
    expect(che('judith-i', 'Góa phụ Judith vào trại giặc.')).toBe(`Góa phụ ${CHE} vào trại giặc.`)
    expect(che('thanh-matthew-duoc-goi', 'Ai là Matthew?')).toBe(`Ai là ${CHE}?`)
    expect(che('bo-vang', 'Bò nằm. Maria và Marc.')).toBe(`Bò nằm. Maria và ${CHE}.`)
  })
  it('học ít vẫn đủ một ván; học nhiều thì chỉ hỏi bức đã học', () => {
    const it2 = taoVan(kho, new Set(['mona-lisa']))
    expect(new Set(it2.map((v) => v.tranh)).size).toBe(SO_VU)
    expect(it2.filter((v) => v.daHoc).map((v) => v.tranh)).toEqual(['mona-lisa'])
    expect(taoVan(kho, new Set())).toHaveLength(SO_VU)
    for (let i = 0; i < 20; i++) expect(taoVan(kho, new Set(moi.slice(0, 8))).every((v) => v.daHoc)).toBe(true)
  })
  it('ván sau ưu tiên bức vừa rồi chưa gặp', () => {
    const hoc = new Set(moi.slice(0, 10)), dau = taoVan(kho, hoc).map((v) => v.tranh)
    expect(taoVan(kho, hoc, Math.random, dau).filter((v) => dau.includes(v.tranh))).toEqual([])
  })
  it('tính điểm', () => expect([tinhDiem(1, 0), tinhDiem(3, 0), tinhDiem(5, 0), tinhDiem(5, 3)]).toEqual([5, 3, 1, 1]))
})

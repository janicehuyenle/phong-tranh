import 'fake-indexeddb/auto'
import { openDB } from 'idb'
import { beforeAll, describe, expect, it } from 'vitest'
import { chamThe } from '../on-tap/lich.ts'
import { datYeuThich, docTatCa, ghiGhiChu, ghiLanOn, ghiTienDo, taoTheConThieu, thayTatCa } from './db.ts'
import { RONG } from './kieu.ts'
import { docSaoLuu, taoSaoLuu } from './sao-luu.ts'

const T = +new Date('2026-03-10T20:00')

// Dựng lại đúng kho của giai đoạn 1 rồi mới để app mở.
beforeAll(async () => {
  const cu = await openDB('phong-tranh', 1, { upgrade: (d) => { d.createObjectStore('tienDo', { keyPath: 'id' }) } })
  await cu.put('tienDo', { id: 'mona-lisa', moLuc: T - 1000, xongLuc: T, dungLanDau: true })
  await cu.put('tienDo', { id: 'nu-hon', moLuc: T })
  cu.close()
})

describe('kho dữ liệu', () => {
  it('nâng cấp từ giai đoạn 1: giữ tiến độ và tạo thẻ cho bức đã học', async () => {
    await taoTheConThieu()
    const d = await docTatCa()
    expect(d.tienDo).toHaveLength(2)
    expect(d.tienDo.find((t) => t.id === 'mona-lisa')).toEqual({ id: 'mona-lisa', moLuc: T - 1000, xongLuc: T, dungLanDau: true })
    expect(d.the.map((t) => t.id).sort()).toEqual(['cau-chuyen:mona-lisa', 'chi-tiet:mona-lisa', 'ky-thuat:mona-lisa', 'tac-gia:mona-lisa', 'truong-phai:phuc-hung'])
  })
  it('học lại bức cũ không đè mốc cũ, không đặt lại thẻ', async () => {
    const t = (await docTatCa()).the[0], sau = chamThe(t, 3, T + 864e5)
    await ghiLanOn(sau, { id: 'a', the: t.id, luc: T + 864e5, diem: 3, dung: true })
    await ghiTienDo('mona-lisa', { xongLuc: T + 9e8, dungLanDau: false })
    const d = await docTatCa()
    expect(d.tienDo.find((x) => x.id === 'mona-lisa')).toMatchObject({ xongLuc: T, dungLanDau: true })
    expect(d.the.find((x) => x.id === t.id)).toEqual(sau)
  })
  it('đổi mức nhớ chỉ thay kết quả của lần đó', async () => {
    const t = (await docTatCa()).the[1]
    for (const diem of [3, 2] as const) await ghiLanOn(chamThe(t, diem, T + 864e5), { id: 'b', the: t.id, luc: T + 864e5, diem, dung: true })
    const d = await docTatCa()
    expect(d.lanOn.filter((l) => l.id === 'b')).toEqual([expect.objectContaining({ diem: 2 })])
    expect(d.the.find((x) => x.id === t.id)!.fsrs.reps).toBe(1)
  })
  it('yêu thích và ghi chú: thêm, bỏ', async () => {
    await datYeuThich('nu-hon', true); await datYeuThich('mona-lisa', true); await datYeuThich('mona-lisa', false)
    await ghiGhiChu('nu-hon', 'Vàng lá, "đẹp" ắ ễ ộ\nxuống dòng'); await ghiGhiChu('mona-lisa', 'x'); await ghiGhiChu('mona-lisa', '  ')
    const d = await docTatCa()
    expect(d.yeuThich.map((y) => y.id)).toEqual(['nu-hon'])
    expect(d.ghiChu.map((g) => g.id)).toEqual(['nu-hon'])
  })
})

describe('sao lưu', () => {
  it('xuất, xóa sạch, nhập lại ra đúng dữ liệu cũ', async () => {
    const truoc = await docTatCa()
    expect(truoc.the.length && truoc.lanOn.length && truoc.yeuThich.length && truoc.ghiChu.length).toBeTruthy()
    const file = taoSaoLuu(truoc)
    await thayTatCa(RONG)
    expect(await docTatCa()).toEqual(RONG)
    await thayTatCa(docSaoLuu(file).duLieu)
    expect(await docTatCa()).toEqual(truoc)
  })
  it('nhập hỏng giữa chừng thì dữ liệu cũ còn nguyên', async () => {
    const truoc = await docTatCa()
    await expect(thayTatCa({ ...truoc, tienDo: [], ghiChu: [{ chu: 'thiếu id' } as never] })).rejects.toThrow()
    expect(await docTatCa()).toEqual(truoc)
  })
  it('file bản 1, từ trước khi có thẻ câu chuyện, vẫn nhập được', async () => {
    const d = await docTatCa(), cu = { ...d, the: d.the.filter((t) => t.loai !== 'cau-chuyen') }
    expect(docSaoLuu(JSON.stringify({ app: 'phong-tranh', phienBan: 1, xuatLuc: 'x', duLieu: cu })).duLieu).toEqual(cu)
    await thayTatCa(cu); await taoTheConThieu()
    expect((await docTatCa()).the.map((t) => t.id)).toContain('cau-chuyen:mona-lisa')
  })
  it.each([
    ['không phải JSON', 'abc', /không đọc được/],
    ['file của app khác', '{"a":1}', /không phải file sao lưu/],
    ['bản app mới hơn', '{"app":"phong-tranh","phienBan":99}', /mới hơn/],
    ['thiếu dữ liệu', '{"app":"phong-tranh","phienBan":1,"xuatLuc":"x","duLieu":{}}', /hỏng/],
  ])('từ chối: %s', (_, chu, loi) => expect(() => docSaoLuu(chu)).toThrow(loi))
})

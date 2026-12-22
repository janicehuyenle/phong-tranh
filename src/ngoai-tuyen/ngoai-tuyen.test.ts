import { describe, expect, it } from 'vitest'
import { loTrinh, luyenMat, tacPham } from '../noi-dung/index.ts'
import { anhCanGiu, baiCanGiu } from './giu-anh.ts'
import { layAnh } from './kho-anh.ts'

const xong = (id: string) => ({ id, moLuc: 1, xongLuc: 2 })

describe('chọn bài để dùng khi mất mạng', () => {
  it('máy mới: ba bài đầu lộ trình, chưa cần tranh luyện mắt', () => {
    expect(baiCanGiu([]).tatCa).toEqual(loTrinh.slice(0, 3))
    expect(anhCanGiu([])).toHaveLength(6)
  })
  it('giữ bài đã học, bài đang mở dở, và ba bài kế tiếp', () => {
    const b = baiCanGiu([xong(loTrinh[0]), xong(loTrinh[2]), { id: loTrinh[8], moLuc: 1 }])
    expect(b.hoc).toEqual([loTrinh[0], loTrinh[2]])
    expect(b.ke).toEqual([loTrinh[1], loTrinh[3], loTrinh[4]])
    expect([...b.tatCa].sort()).toEqual([0, 1, 2, 3, 4, 8].map((i) => loTrinh[i]).sort())
  })
  it('chỉ thêm tranh luyện mắt thuộc trường phái đã học', () => {
    const p = tacPham[loTrinh[0]].truongPhai
    const la = anhCanGiu([xong(loTrinh[0])]).map((u) => u.split('/')[2]).filter((i) => i in luyenMat)
    expect(la.length).toBeGreaterThan(0)
    expect(la.every((i) => luyenMat[i].truongPhai === p)).toBe(true)
  })
  it('học hết và tiến độ có id lạ: không lỗi', () => {
    expect(baiCanGiu([...loTrinh.map(xong), xong('khong-con')])).toMatchObject({ ke: [], hoc: loTrinh })
  })
})

describe('lấy ảnh', () => {
  const U = 'https://a.b/anh/x/'
  const may = (coSan: string[], mang: 'co' | 'mat' | 404) => {
    const kho = new Map(coSan.map((c) => [`${U}${c}.webp`, c])), da: string[] = []
    return { kho, da, k: {
      tim: async (u: string) => (kho.has(u) ? new Response(kho.get(u)) : undefined),
      tai: async (u: string) => { da.push(u); if (mang === 'mat') throw new TypeError('mất mạng'); return new Response('mang', { status: mang === 404 ? 404 : 200 }) },
      cat: async (u: string, r: Response) => { kho.set(u, await r.text()) },
    } }
  }
  const lay = async (m: ReturnType<typeof may>, c: string) => (await layAnh(`${U}${c}.webp`, m.k)).text()

  it('có trong máy thì không dùng mạng', async () => { const m = may(['960'], 'co'); expect(await lay(m, '960')).toBe('960'); expect(m.da).toEqual([]) })
  it('tải về thì giữ lại', async () => { const m = may([], 'co'); expect(await lay(m, '1800')).toBe('mang'); expect(m.kho.size).toBe(1) })
  it('không giữ bản lớn', async () => { const m = may([], 'co'); await lay(m, 'lon'); expect(m.kho.size).toBe(0) })
  it('mất mạng: đưa cỡ lớn nhất đang có', async () => {
    expect(await lay(may(['480', '1800'], 'mat'), 'lon')).toBe('1800')
    expect(await lay(may(['480'], 'mat'), '1800')).toBe('480')
  })
  it('máy đầy, không cất được: vẫn hiện ảnh', async () => { const m = may([], 'co'); m.k.cat = async () => { throw new Error('đầy') }; expect(await lay(m, '960')).toBe('mang') })
  it('mất mạng và không có gì: báo lỗi', async () => { await expect(lay(may([], 'mat'), '960')).rejects.toThrow('mất mạng') })
  it('máy chủ báo 404 mà không có cỡ khác: trả đúng 404', async () => { expect((await layAnh(`${U}960.webp`, may([], 404).k)).status).toBe(404) })
})

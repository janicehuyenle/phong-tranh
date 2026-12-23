import { describe, expect, it } from 'vitest'
import { docNoiDung } from './doc-file.ts'
import { kiemTra, type DuLieuTho } from './kiem-tra.ts'

const that = docNoiDung('noi-dung')
// Sửa một bản sao rồi xem bộ kiểm tra có bắt được lỗi không.
const sua = (f: (d: any) => void) => {
  const d = structuredClone(that) as DuLieuTho
  f(d)
  return kiemTra(d).loi.join('\n')
}
const mona = (f: (t: any) => void) => sua((d) => f(d.tacPham['mona-lisa']))

describe('nội dung thật', () => {
  it('không có lỗi', () => expect(kiemTra(that).loi).toEqual([]))
  it('đủ 10 bức mẫu', () => expect(Object.keys(kiemTra(that).noiDung.tacPham).length).toBeGreaterThanOrEqual(10))
})

describe('bắt lỗi nội dung', () => {
  it.each<[string, (t: any) => void, RegExp]>([
    ['thiếu tên', (t) => delete t.ten, /mona-lisa\.yaml: ten – thiếu nội dung chữ/],
    ['dưới 2 nguồn', (t) => { t.nguon = t.nguon.slice(0, 1) }, /cần ít nhất 2 nguồn/],
    ['hai nguồn cùng link', (t) => { t.nguon[1].url = t.nguon[0].url }, /nguồn bị lặp link/],
    ['giấy phép lạ', (t) => { t.anh.giayPhep = 'CC BY-SA 4.0' }, /giấy phép phải là/],
    ['ảnh từ nơi khác', (t) => { t.anh.nguon = 'https://example.com/a.jpg' }, /ảnh phải lấy từ/],
    ['nguồn Google Arts', (t) => { t.nguon[0].url = 'https://artsandculture.google.com/asset/x' }, /Google Arts/],
    ['họa sĩ không tồn tại', (t) => { t.hoaSi = 'khong-co' }, /chưa có họa sĩ "khong-co"/],
    ['trường phái không tồn tại', (t) => { t.truongPhai = 'khong-co' }, /chưa có trường phái/],
    ['kỹ thuật không tồn tại', (t) => { t.kyThuat.push('khong-co') }, /chưa có kỹ thuật/],
    ['tọa độ ngoài tranh', (t) => { t.chiTiet[0].x = 140 }, /tọa độ phải từ 0 đến 100/],
    ['chi tiết trang chính không có', (t) => { t.chiTietTrangChinh = 'khong-co' }, /chiTietTrangChinh/],
    ['đoạn không nguồn', (t) => { t.cauChuyen[0].nguon = [] }, /cần ghi nguồn/],
    ['dẫn nguồn không có', (t) => { t.cauChuyen[0].nguon = ['bia'] }, /dẫn nguồn "bia"/],
    ['gõ sai tên mục', (t) => { t.cauMoDauu = 'x' }, /mục lạ.*cauMoDauu/],
    ['đáp án trùng', (t) => { t.cauHoiNhanh.sai[0] = t.cauHoiNhanh.dung }, /phương án trùng/],
    ['chỉ ghi một nửa năm', (t) => { delete t.nam.den }, /cần ghi cả tu và den/],
    ['năm ngược', (t) => { t.nam.tu = 1600 }, /năm bắt đầu/],
  ])('%s', (_, f, mong) => expect(mona(f)).toMatch(mong))

  it.each<[string, (t: any) => void, RegExp]>([
    ['dưới 2 nguồn', (t) => { t.nguon.pop(); t.nguon.length = 1 }, /cần ít nhất 2 nguồn/],
    ['trường phái lạ', (t) => { t.truongPhai = 'khong-co' }, /chưa có trường phái/],
    ['gần đúng chứa đáp án', (t) => { t.truongPhaiGanDung = [t.truongPhai] }, /chính đáp án/],
    ['thiếu dấu hiệu', (t) => { t.viSao = ['một'] }, /cần 2–3 dấu hiệu/],
  ])('luyện mắt: %s', (_, f, mong) => expect(sua((d) => f(d.luyenMat['truong-hoc-athens']))).toMatch(mong))
  it('luyện mắt trùng tên tác phẩm', () => expect(sua((d) => { d.luyenMat['mona-lisa'] = d.luyenMat['truong-hoc-athens'] })).toMatch(/trùng tên/))

  const cap = 'an-tuong--hau-an-tuong'
  it.each<[string, (d: any) => void, RegExp]>([
    ['tên file không khớp', (d) => { d.soSanh['sai-ten'] = d.soSanh[cap] }, /tên file phải là "an-tuong--hau-an-tuong\.yaml"/],
    ['tranh sai trường phái', (d) => { d.soSanh[cap].tranh[0] = 'mona-lisa' }, /không thuộc trường phái/],
    ['trường phái lạ', (d) => { d.soSanh[cap].haiBen[0] = 'khong-co' }, /chưa có trường phái/],
    ['cặp lặp theo chiều ngược', (d) => { const s = structuredClone(d.soSanh[cap]); s.haiBen.reverse(); s.tranh.reverse(); d.soSanh['hau-an-tuong--an-tuong'] = s }, /cặp này đã có/],
    ['mốc thời kỳ bị hở', (d) => { d.thoiKy[2].tu = 1610 }, /phải bắt đầu từ năm 1600/],
    ['năm không thuộc mốc nào', (d) => { d.thoiKy.pop() }, /chưa có mốc cho năm 1908/],
  ])('so sánh và thời kỳ: %s', (_, f, mong) => expect(sua(f)).toMatch(mong))

  it('ảnh minh họa trường phái, kỹ thuật', () => {
    expect(sua((d) => { d.kyThuat.sfumato.minhHoa.tranh = 'tuan-dem' })).toMatch(/không phải tác phẩm thuộc mục này/)
    expect(sua((d) => { d.truongPhai['an-tuong'].minhHoa = { tranh: 'mona-lisa', chiTiet: 'nu-cuoi' } })).toMatch(/không phải tác phẩm thuộc mục này/)
    expect(sua((d) => { d.kyThuat.sfumato.minhHoa.chiTiet = 'khong-co' })).toMatch(/minhHoa có chi tiết/)
  })
  it('họa sĩ không có năm sinh–mất lẫn lời thay thế', () => expect(sua((d) => { delete d.hoaSi.klimt.nam })).toMatch(/nam hoặc namChu/))
  it('thiếu ảnh', () => expect(kiemTra(that, (i) => i !== 'mona-lisa').loi.join()).toMatch(/chưa có ảnh/))
  it('lộ trình thiếu tác phẩm', () => expect(sua((d) => d.loTrinh.pop())).toMatch(/lo-trinh\.yaml: thiếu tác phẩm/))
})

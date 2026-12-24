import { describe, expect, it } from 'vitest'
import { kyThuat, loTrinh, soSanh, thoiKy, truongPhai } from './index.ts'
import { locTranh, minhHoa, soSanhCua, timSoSanh, xepSoSanh } from './loc.ts'

describe('lọc tranh', () => {
  it('không lọc: đủ mọi bức, đúng thứ tự lộ trình', () => expect(locTranh({})).toEqual(loTrinh))
  it('từng điều kiện', () => {
    expect(locTranh({ 'truong-phai': 'phuc-hung' }).sort()).toEqual(['bua-tiec-ly', 'duc-me-sistine', 'mona-lisa', 'mua-xuan-botticelli', 'su-ra-doi-cua-than-ve-nu', 'su-tao-dung-adam', 'van-co'])
    expect(locTranh({ 'ky-thuat': 'chiaroscuro' }).sort()).toEqual(['bao-tren-bien-galilee', 'binh-hoa-ruysch', 'binh-van', 'bua-tiec-ly-tintoretto', 'bui-nhay-mua-trong-nang', 'cai-chet-cua-marat', 'chan-dung-madeleine', 'dao-nguoi-chet', 'dem-o-yoshiwara', 'hien-hinh', 'ngay-3-thang-5-nam-1808', 'nguoi-hau-rot-sua', 'nguoi-huan-luyen-rua', 'thieu-nu-deo-hoa-tai-ngoc-trai', 'tu-hoa-voi-mu-rom', 'tuan-dem'])
    expect(locTranh({ 'hoa-si': 'monet' })).toEqual(['an-tuong-mat-troi-moc'])
    expect(locTranh({ 'thoi-ky': 'dau-the-ky-20' })).toEqual(['nu-hon', 'composition-viii', 'nui-sainte-victoire', 'tinh-vat-voi-khan-ban-ke-o', 'muoi-buc-lon-nhat-so-7', 'judith-i', 'chan-dung-pablo-picasso', 'tu-hoa-voi-canh-hoa-tra', 'bo-vang', 'thap-do', 'binh-van', 'nguoi-dan-ba-doi-mu', 'duong-ke-xanh', 'cay-xam', 'bon-cai-cay', 'big-ben', 'tu-hoa-trong-ao-linh', 'mada-primavesi', 'mahajanaka-giua-bien', 'nguoi-huan-luyen-rua', 'bui-nhay-mua-trong-nang', 'co-may-hot-liu-lo', 'nguoi-khai-hoang'])
  })
  it('thời kỳ tính theo năm vẽ xong; tranh không rõ năm không vào mốc nào', () => {
    expect(locTranh({ 'thoi-ky': 'truoc-1400' })).toEqual(['dau-xuan', 'dung-tat-trai', 'khoc-thuong-chua', 'truyen-tin', 'sac-thu-nui-thuoc-nui-hoa', 'hoang-hau-theodora', 'thien-ly-giang-son', 'cau-be-eutyches', 'phu-xuan-son-cu', 'tran-chien-cua-alexander', 'chua-kito-o-sinai', 'duc-me-va-chua-hai-dong-duccio', 'perseus-va-andromeda'])
    expect(locTranh({ 'thoi-ky': 'the-ky-17' })).toContain('thanh-matthew-duoc-goi')
    expect(thoiKy.some((k) => locTranh({ 'thoi-ky': k.id }).includes('dam-cuoi-chuot'))).toBe(false)
  })
  it('kết hợp: phải khớp tất cả', () => {
    expect(locTranh({ 'truong-phai': 'phuc-hung', 'ky-thuat': 'sfumato' })).toEqual(['mona-lisa'])
    expect(locTranh({ 'truong-phai': 'phuc-hung', 'thoi-ky': 'the-ky-17' })).toEqual([])
  })
  it('giá trị lạ trong địa chỉ trang không làm hỏng app', () => expect(locTranh({ 'hoa-si': 'khong-co' })).toEqual([]))
})

describe('so sánh', () => {
  it('tìm được cặp theo cả hai chiều', () => {
    expect(timSoSanh('hau-an-tuong', 'an-tuong')).toBe('an-tuong--hau-an-tuong')
    expect(timSoSanh('an-tuong', 'ukiyo-e')).toBeUndefined()
  })
  it('danh sách đủ mọi cặp, hai cặp liền nhau không chung tranh', () => {
    const ds = xepSoSanh()
    expect([...ds].sort()).toEqual(Object.keys(soSanh).sort())
    ds.slice(1).forEach((i, n) => expect(soSanh[i].tranh.some((t) => soSanh[ds[n]].tranh.includes(t)), i).toBe(false))
  })
  it('trường phái, kỹ thuật nào cũng có ảnh', () => {
    for (const k of Object.keys(kyThuat)) expect(minhHoa('ky-thuat', k)?.diem, k).toBeDefined()
    for (const p of Object.keys(truongPhai)) expect(minhHoa('truong-phai', p), p).toBeDefined()
  })
  it('trường phái nào cũng có trong ít nhất một cặp', () => {
    for (const p of Object.keys(truongPhai)) expect(soSanhCua(p).length, p).toBeGreaterThan(0)
    expect(Object.keys(soSanh).length).toBeGreaterThanOrEqual(5)
  })
})

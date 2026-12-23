import { z } from 'zod'
import { HoaSi, KyThuat, LuyenMat, SoSanh, TacPham, ThoiKy, TruongPhai, type NoiDung } from './schema.ts'

export type DuLieuTho = { [K in keyof Omit<NoiDung, 'loTrinh' | 'thoiKy'>]: Record<string, unknown> } & { loTrinh: unknown; thoiKy: unknown }

const THU_MUC = { tacPham: 'tac-pham', hoaSi: 'hoa-si', truongPhai: 'truong-phai', kyThuat: 'ky-thuat', luyenMat: 'luyen-mat', soSanh: 'so-sanh' } as const
const SCHEMA = { tacPham: TacPham, hoaSi: HoaSi, truongPhai: TruongPhai, kyThuat: KyThuat, luyenMat: LuyenMat, soSanh: SoSanh }
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/

/** Kiểm tra toàn bộ nội dung. Trả về mọi lỗi cùng lúc để sửa một lượt. */
export function kiemTra(tho: DuLieuTho, coAnh: (id: string) => boolean = () => true) {
  const loi: string[] = []
  const nd = { tacPham: {}, hoaSi: {}, truongPhai: {}, kyThuat: {}, luyenMat: {}, soSanh: {}, loTrinh: [], thoiKy: [] } as NoiDung

  for (const loai of Object.keys(SCHEMA) as (keyof typeof SCHEMA)[]) {
    for (const [id, x] of Object.entries(tho[loai])) {
      const file = `${THU_MUC[loai]}/${id}.yaml`
      if (loai !== 'soSanh' && !ID.test(id)) loi.push(`${file}: tên file chỉ gồm chữ thường không dấu, số và dấu gạch ngang`)
      const kq = SCHEMA[loai].safeParse(x)
      if (kq.success) (nd[loai] as Record<string, unknown>)[id] = kq.data
      else for (const i of kq.error.issues) loi.push(`${file}: ${i.path.join('.') || '(cả file)'} – ${dich(i)}`)
    }
  }

  for (const [id, t] of Object.entries(nd.tacPham)) {
    const file = `tac-pham/${id}.yaml`
    if (!(t.hoaSi in tho.hoaSi)) loi.push(`${file}: chưa có họa sĩ "${t.hoaSi}" trong hoa-si/`)
    if (!(t.truongPhai in tho.truongPhai)) loi.push(`${file}: chưa có trường phái "${t.truongPhai}" trong truong-phai/`)
    for (const k of t.kyThuat) {
      if (!(k in tho.kyThuat)) loi.push(`${file}: chưa có kỹ thuật "${k}" trong ky-thuat/`)
      if (!t.kyThuatTrongTranh[k]) loi.push(`${file}: kyThuatTrongTranh thiếu lời cho "${k}"`)
    }
    for (const k of Object.keys(t.kyThuatTrongTranh)) if (!t.kyThuat.includes(k)) loi.push(`${file}: "${k}" có lời nhưng không nằm trong kyThuat`)
    for (const k of t.kyThuatGanDung) if (!(k in tho.kyThuat)) loi.push(`${file}: kyThuatGanDung có "${k}" chưa có trong ky-thuat/`)
    if (t.chiTietTrangChinh && !t.chiTiet.some((c) => c.id === t.chiTietTrangChinh)) loi.push(`${file}: chiTietTrangChinh có "${t.chiTietTrangChinh}" không nằm trong chiTiet`)
    trung(t.chiTiet.map((c) => c.id)).forEach((c) => loi.push(`${file}: hai chi tiết trùng id "${c}"`))
    const pa = [t.cauHoiNhanh.dung, ...t.cauHoiNhanh.sai]
    if (new Set(pa).size < pa.length) loi.push(`${file}: cauHoiNhanh có phương án trùng nhau`)
    kiemNguon(file, t.nguon, [...t.cauChuyen, ...t.yNghia], loi)
    if (!coAnh(id)) loi.push(`${file}: chưa có ảnh trong public/anh/. Chạy "npm run anh"`)
  }
  for (const [id, t] of Object.entries(nd.luyenMat)) {
    const file = `luyen-mat/${id}.yaml`
    if (id in tho.tacPham) loi.push(`${file}: trùng tên với một file trong tac-pham/`)
    for (const p of [t.truongPhai, ...t.truongPhaiGanDung]) if (!(p in tho.truongPhai)) loi.push(`${file}: chưa có trường phái "${p}" trong truong-phai/`)
    if (t.truongPhaiGanDung.includes(t.truongPhai)) loi.push(`${file}: truongPhaiGanDung không được chứa chính đáp án`)
    kiemNguon(file, t.nguon, [], loi)
    if (!coAnh(id)) loi.push(`${file}: chưa có ảnh trong public/anh/. Chạy "npm run anh"`)
  }
  for (const [id, h] of Object.entries(nd.hoaSi)) kiemNguon(`hoa-si/${id}.yaml`, h.nguon, h.tieuSu, loi)

  for (const loai of ['truongPhai', 'kyThuat'] as const) for (const [id, { minhHoa: m }] of Object.entries(nd[loai])) {
    if (!m) continue
    const file = `${THU_MUC[loai]}/${id}.yaml`, t = nd.tacPham[m.tranh]
    if (!t || !(loai === 'kyThuat' ? t.kyThuat.includes(id) : t.truongPhai === id)) loi.push(`${file}: minhHoa có "${m.tranh}" không phải tác phẩm thuộc mục này`)
    else if (!t.chiTiet.some((c) => c.id === m.chiTiet)) loi.push(`${file}: minhHoa có chi tiết "${m.chiTiet}" không nằm trong "${m.tranh}"`)
  }

  for (const [id, s] of Object.entries(nd.soSanh)) {
    const file = `so-sanh/${id}.yaml`, [a, b] = s.haiBen
    if (id !== `${a}--${b}`) loi.push(`${file}: tên file phải là "${a}--${b}.yaml"`)
    if (a === b) loi.push(`${file}: hai trường phái phải khác nhau`)
    if (`${b}--${a}` in tho.soSanh && a < b) loi.push(`${file}: cặp này đã có ở ${b}--${a}.yaml`)
    s.haiBen.forEach((p, i) => {
      if (!(p in tho.truongPhai)) loi.push(`${file}: chưa có trường phái "${p}" trong truong-phai/`)
      const t = nd.tacPham[s.tranh[i]]
      if (!(s.tranh[i] in tho.tacPham)) loi.push(`${file}: chưa có tác phẩm "${s.tranh[i]}"`)
      else if (t && t.truongPhai !== p) loi.push(`${file}: "${s.tranh[i]}" không thuộc trường phái "${p}"`)
    })
    kiemNguon(file, s.nguon, [], loi)
  }

  const tk = ThoiKy.safeParse(tho.thoiKy)
  if (!tk.success) loi.push(...tk.error.issues.map((i) => `thoi-ky.yaml: ${i.path.join('.')} – ${dich(i)}`))
  else {
    nd.thoiKy = tk.data
    trung(tk.data.map((t) => t.id)).forEach((i) => loi.push(`thoi-ky.yaml: "${i}" bị lặp`))
    tk.data.forEach((t, i) => { if (i && t.tu !== tk.data[i - 1].den + 1) loi.push(`thoi-ky.yaml: "${t.ten}" phải bắt đầu từ năm ${tk.data[i - 1].den + 1}`) })
    for (const [id, t] of Object.entries(nd.tacPham)) if (t.nam.den !== undefined && !tk.data.some((k) => t.nam.den! >= k.tu && t.nam.den! <= k.den)) loi.push(`thoi-ky.yaml: chưa có mốc cho năm ${t.nam.den} của "${id}"`)
  }

  const lt = z.array(z.string()).safeParse(tho.loTrinh)
  if (!lt.success) loi.push('lo-trinh.yaml: phải là danh sách id tác phẩm')
  else {
    nd.loTrinh = lt.data
    for (const i of lt.data) if (!(i in tho.tacPham)) loi.push(`lo-trinh.yaml: chưa có tác phẩm "${i}"`)
    for (const i of Object.keys(tho.tacPham)) if (!lt.data.includes(i)) loi.push(`lo-trinh.yaml: thiếu tác phẩm "${i}"`)
    trung(lt.data).forEach((i) => loi.push(`lo-trinh.yaml: "${i}" bị lặp`))
  }
  return { loi, noiDung: nd }
}

const trung = (a: string[]) => [...new Set(a.filter((x, i) => a.indexOf(x) !== i))]

function kiemNguon(file: string, nguon: { id: string; url: string }[], doan: { nguon: string[] }[], loi: string[]) {
  const ids = nguon.map((n) => n.id)
  trung(ids).forEach((i) => loi.push(`${file}: hai nguồn trùng id "${i}"`))
  trung(nguon.map((n) => n.url)).forEach((u) => loi.push(`${file}: nguồn bị lặp link ${u}`))
  for (const d of doan) for (const n of d.nguon) if (!ids.includes(n)) loi.push(`${file}: dẫn nguồn "${n}" nhưng không có trong mục nguon`)
}

function dich(i: z.core.$ZodIssue) {
  if (i.code === 'unrecognized_keys') return `có mục lạ, có thể gõ sai tên: ${i.keys.join(', ')}`
  if (i.code === 'invalid_type' && /^Invalid input/.test(i.message)) return 'thiếu hoặc sai kiểu dữ liệu'
  return i.message
}

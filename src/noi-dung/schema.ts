import { z } from 'zod'

// Mô tả hình dạng của từng loại file trong noi-dung/. Lỗi viết bằng tiếng Việt để dễ sửa.
const chu = z.string({ error: 'thiếu nội dung chữ' }).trim().min(1, 'không được để trống')
const id = z.string({ error: 'thiếu id' }).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'id chỉ gồm chữ thường không dấu, số và dấu gạch ngang')
const phanTram = z.number({ error: 'phải là số' }).min(0, 'tọa độ phải từ 0 đến 100').max(100, 'tọa độ phải từ 0 đến 100')

const link = z.url({ protocol: /^https$/, error: 'phải là link bắt đầu bằng https://' })
  .refine((u) => !/artsandculture\.google|g\.co\/arts/.test(u), 'không dùng Google Arts & Culture làm nguồn')

const nguon = z.strictObject({ id, ten: chu, url: link })
const dsNguon = (n: number) => z.array(nguon, { error: 'thiếu danh sách nguồn' }).min(n, `cần ít nhất ${n} nguồn`)

export const GIAY_PHEP = ['Public domain', 'CC0'] as const
const anh = z.strictObject({
  nguon: link.refine(
    (u) => /^https:\/\/(commons\.wikimedia\.org|www\.metmuseum\.org|www\.artic\.edu|(www\.)?clevelandart\.org)\//.test(u),
    'ảnh phải lấy từ Wikimedia Commons, The Met, Art Institute of Chicago hoặc Cleveland',
  ),
  tai: link,
  giayPhep: z.enum(GIAY_PHEP, { error: 'giấy phép phải là "Public domain" hoặc "CC0"' }),
  ghiCong: chu,
  moTa: chu,
})

const doan = z.strictObject({
  loai: z.enum(['du-kien', 'dien-giai', 'giai-thoai'], { error: 'loai phải là du-kien, dien-giai hoặc giai-thoai' }),
  chu,
  nguon: z.array(id).default([]),
  canKiemTra: z.boolean().default(false),
}).refine((d) => d.nguon.length > 0 || d.canKiemTra, 'đoạn này cần ghi nguồn, hoặc đánh dấu canKiemTra: true')

export const TacPham = z.strictObject({
  ten: chu,
  tenGoc: chu,
  ngonNguGoc: chu,
  hoaSi: id,
  /** Không rõ năm thì chỉ ghi hienThi, bỏ cả tu lẫn den. */
  nam: z.strictObject({ hienThi: chu, tu: z.int().optional(), den: z.int().optional() })
    .refine((n) => (n.tu === undefined) === (n.den === undefined), 'cần ghi cả tu và den, hoặc bỏ cả hai')
    .refine((n) => n.tu === undefined || n.tu <= n.den!, 'năm bắt đầu phải trước năm kết thúc'),
  /** Bỏ trống nếu nguồn không ghi. */
  kichThuoc: z.strictObject({ cao: z.number().positive(), rong: z.number().positive() }).optional(),
  chatLieu: chu,
  noiTrungBay: chu,
  truongPhai: id,
  kyThuat: z.array(id).min(1, 'cần ít nhất 1 kỹ thuật'),
  mauTuong: z.string().regex(/^#[0-9a-f]{6}$/i, 'màu phải có dạng "#2f4a4c"'),
  xemDenTrang: z.boolean().default(false),
  anh,
  cauMoDau: chu,
  /** false nếu câu mở đầu cũng đúng với bức khác, để phần ôn không hỏi "Câu này nói về bức nào?". */
  hoiCauMoDau: z.boolean().default(true),
  quanSat: z.array(z.strictObject({ hoi: chu, goiY: chu })).min(1, 'cần 1–2 câu quan sát').max(2, 'cần 1–2 câu quan sát'),
  chiTiet: z.array(z.strictObject({
    id, ten: chu, x: phanTram, y: phanTram, phong: z.number().min(1.5).max(8),
    /** false nếu trong tranh có nhiều chỗ cũng đúng với tên này, để trò Tìm trong tranh không hỏi. */
    timDuoc: z.boolean().default(true),
    loi: chu,
  })).min(2, 'cần ít nhất 2 chi tiết'),
  /** Id của chi tiết dùng để cắt ảnh ở trang chính. Bỏ trống thì lấy chi tiết đầu tiên. */
  chiTietTrangChinh: id.optional(),
  cauChuyen: z.array(doan).min(1),
  yNghia: z.array(doan).min(1),
  kyThuatTrongTranh: z.record(id, chu),
  /** Kỹ thuật khác cũng có phần đúng với bức này, nên không đưa ra làm phương án sai khi ôn. */
  kyThuatGanDung: z.array(id).default([]),
  cauHoiNhanh: z.strictObject({ hoi: chu, dung: chu, sai: z.array(chu).length(3, 'cần đúng 3 phương án sai'), giaiThich: chu }),
  nguon: dsNguon(2),
})

export const HoaSi = z.strictObject({
  ten: chu,
  nam: z.strictObject({ sinh: z.int(), mat: z.int() }).optional(),
  /** Thay cho nam khi năm sinh, năm mất không chắc. */
  namChu: chu.optional(),
  /** Tranh dân gian, không ai biết người vẽ: app sẽ không hỏi "Ai là tác giả?". */
  voDanh: z.boolean().default(false),
  sinhTai: chu.optional(),
  tieuSu: z.array(doan).min(1),
  nguon: dsNguon(1),
}).refine((h) => !h.nam !== !h.namChu, 'cần đúng một trong hai: nam hoặc namChu')

export const TruongPhai = z.strictObject({
  ten: chu,
  thoiGian: chu,
  nam: z.strictObject({ tu: z.int(), den: z.int() }),
  giaiThich: chu,
  dauHieu: z.array(chu).min(2, 'cần ít nhất 2 dấu hiệu nhận biết'),
  /** Ảnh ở Khám phá, cắt quanh chi tiết này. Bỏ trống thì lấy bức đầu tiên trong lộ trình. */
  minhHoa: z.strictObject({ tranh: id, chiTiet: id }).optional(),
  nguon: dsNguon(1),
})

export const KyThuat = z.strictObject({
  ten: chu,
  nghiaTen: chu.optional(),
  giaiThich: chu,
  dauHieu: z.array(chu).min(1),
  /** Chi tiết thấy rõ kỹ thuật nhất, dùng làm ảnh ở Khám phá. */
  minhHoa: z.strictObject({ tranh: id, chiTiet: id }).optional(),
  nguon: dsNguon(1),
})

/** Tranh lạ để luyện đoán trường phái. Không có bài học. */
export const LuyenMat = z.strictObject({
  ten: chu,
  tacGia: chu,
  nam: chu,
  truongPhai: id,
  /** Trường phái khác cũng nghe có lý với bức này, nên không đưa ra làm phương án sai. */
  truongPhaiGanDung: z.array(id).default([]),
  viSao: z.array(chu).min(2, 'cần 2–3 dấu hiệu').max(3, 'cần 2–3 dấu hiệu'),
  luuY: chu.optional(),
  anh,
  nguon: dsNguon(2),
})

/** So sánh hai trường phái dễ nhầm. Tên file là hai id nối bằng "--". */
export const SoSanh = z.strictObject({
  haiBen: z.tuple([id, id], { error: 'cần đúng 2 trường phái' }),
  tranh: z.tuple([id, id], { error: 'cần đúng 2 tác phẩm' }),
  viSaoNham: chu,
  tieuChi: z.array(z.strictObject({ ten: chu, trai: chu, phai: chu })).min(3, 'cần ít nhất 3 điểm so sánh'),
  meo: chu,
  nguon: dsNguon(2),
})

export const ThoiKy = z.array(z.strictObject({ id, ten: chu, tu: z.int(), den: z.int() }).refine((t) => t.tu <= t.den, 'năm bắt đầu phải trước năm kết thúc')).min(1)

export type TacPham = z.infer<typeof TacPham>
export type HoaSi = z.infer<typeof HoaSi>
export type TruongPhai = z.infer<typeof TruongPhai>
export type KyThuat = z.infer<typeof KyThuat>
export type LuyenMat = z.infer<typeof LuyenMat>
export type SoSanh = z.infer<typeof SoSanh>
export type ThoiKy = z.infer<typeof ThoiKy>[number]
export type Doan = TacPham['cauChuyen'][number]

export type Bang<T> = Record<string, T>
export interface NoiDung {
  tacPham: Bang<TacPham>
  hoaSi: Bang<HoaSi>
  truongPhai: Bang<TruongPhai>
  kyThuat: Bang<KyThuat>
  luyenMat: Bang<LuyenMat>
  soSanh: Bang<SoSanh>
  loTrinh: string[]
  thoiKy: ThoiKy[]
}

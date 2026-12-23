import type { Doan, NoiDung, TacPham } from '../noi-dung/schema.ts'
import { tron } from '../on-tap/cau-hoi.ts'

// Trò Thám tử tranh: đọc manh mối, tìm đúng bức trong 6 "nghi phạm". Không ghi gì vào lịch ôn.
export const SO_VU = 5
export const SO_NGHI_PHAM = 6
const CUNG_THOI = 2

type Kho = Pick<NoiDung, 'tacPham' | 'hoaSi' | 'kyThuat' | 'thoiKy' | 'loTrinh'>

export type ManhMoi =
  | { ten: string; chu: string; loai?: Doan['loai'] }
  | { ten: string; chiTiet: number }

export interface VuAn {
  tranh: string
  daHoc: boolean
  nghiPham: string[]
  manhMoi: ManhMoi[]
  /** Hai đoạn đã dùng làm manh mối, để đọc lại bản đầy đủ khi khép vụ án. */
  doan: Doan[]
}

export const CHE = '█████'
const thoat = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const HOA = /^\p{Lu}/u

/** Những chữ làm lộ đáp án: tên tranh, tên riêng nằm trong tên tranh, tên họa sĩ. */
function chuLo(t: TacPham, hoaSi: Kho['hoaSi'][string]) {
  const ra = [t.ten, t.tenGoc]
  // Tên riêng trong tên tranh là các chữ viết hoa đứng liền nhau. Chữ đầu câu luôn viết hoa nên phải xét kỹ hơn.
  const chu = t.ten.replace(/[?,.]/g, '').split(' ')
  for (let i = 0; i < chu.length;) {
    let j = i
    while (j < chu.length && HOA.test(chu[j])) j++
    const cum = chu.slice(i, j)
    if (cum.length && (i > 0 ? cum.join('').length >= 3 : cum.length > 1 || /^[A-Za-z]{5,}$/.test(cum[0]))) ra.push(cum.join(' '))
    // "Judith I" có thể được nhắc gọn là "Judith", "Thánh Matthew" là "Matthew".
    ra.push(...cum.filter((c) => /^[A-Za-z]{5,}$/.test(c)))
    i = Math.max(j, i + 1)
  }
  if (!hoaSi.voDanh) {
    const ngoac = /\((\p{Lu}[^)]*)\)/u.exec(hoaSi.ten)?.[1], ten = hoaSi.ten.replace(/\s*\(.*\)/, '')
    ra.push(ten, ...(ngoac ? [ngoac] : []), ...ten.split(' ').filter((c) => c.length >= 4 && HOA.test(c)))
  }
  return [...new Set(ra)].sort((a, b) => b.length - a.length)
}

/** Bôi đen tên tranh và tên họa sĩ, như hồ sơ mật. */
export function boiDen(chu: string, t: TacPham, hoaSi: Kho['hoaSi'][string]) {
  const mau = chuLo(t, hoaSi).map(thoat).join('|')
  return chu
    .replace(new RegExp(`(?<![\\p{L}\\p{N}])(?:(?:[Vv]an|La|El|da) )?(?:${mau})(?![\\p{L}\\p{N}])`, 'gu'), CHE)
    .replace(new RegExp(`${CHE}(?: (?:(?:Le|La|de|da|van) )?${CHE})+`, 'g'), CHE)
}

/** Một đoạn hợp làm manh mối: đã kiểm chứng, đủ dài, không nói với người đang mở bài học. */
const chonDoan = (ds: Doan[], ngau: () => number) => {
  const hop = ds.filter((d) => !d.canKiemTra && d.chu.length >= 60 && !/Bấm|đang xem/.test(d.chu))
  return tron(hop.length ? hop : ds, ngau)[0]
}

export function taoVuAn(tranh: string, k: Kho, daHoc: Set<string>, ngau: () => number = Math.random): VuAn {
  const t = k.tacPham[tranh], h = k.hoaSi[t.hoaSi]
  const thoiKy = (x: TacPham) => k.thoiKy.find((m) => x.nam.den !== undefined && x.nam.den >= m.tu && x.nam.den <= m.den)
  const tk = thoiKy(t)

  // Vài nghi phạm cùng thời, để manh mối đầu tiên không lộ ngay đáp án. Còn lại ưu tiên bức đã học.
  const khac = tron(Object.keys(k.tacPham).filter((i) => i !== tranh), ngau).sort((a, b) => +daHoc.has(b) - +daHoc.has(a))
  const cung = khac.filter((i) => thoiKy(k.tacPham[i]) === tk).slice(0, CUNG_THOI)
  const nghiPham = [...cung, ...khac.filter((i) => !cung.includes(i))].slice(0, SO_NGHI_PHAM - 1)

  const doan = [chonDoan(t.cauChuyen, ngau), chonDoan(t.yNghia, ngau)]
  return {
    tranh, daHoc: daHoc.has(tranh), doan, nghiPham: tron([tranh, ...nghiPham], ngau),
    manhMoi: [
      { ten: 'Thời gian', chu: tk ? `${tk.ten}.` : 'Không ai biết chắc bức tranh ra đời năm nào.' },
      { ten: 'Chất liệu và kỹ thuật', chu: `${t.chatLieu}. Kỹ thuật nổi bật: ${t.kyThuat.map((i) => k.kyThuat[i].ten).join(', ')}.` },
      { ten: 'Câu chuyện', chu: boiDen(doan[0].chu, t, h), loai: doan[0].loai },
      { ten: 'Ý nghĩa', chu: boiDen(doan[1].chu, t, h), loai: doan[1].loai },
      { ten: 'Một góc hiện trường', chiTiet: Math.floor(ngau() * t.chiTiet.length) },
    ],
  }
}

/** Một ván: ưu tiên bức đã học; chưa đủ thì thêm những bức sắp học, vẫn suy luận được từ manh mối. */
export function taoVan(k: Kho, daHoc: Set<string>, ngau: () => number = Math.random, vuaChoi: string[] = []): VuAn[] {
  const hoc = tron(k.loTrinh.filter((i) => daHoc.has(i)), ngau).sort((a, b) => +vuaChoi.includes(a) - +vuaChoi.includes(b))
  const chua = k.loTrinh.filter((i) => !daHoc.has(i)).slice(0, SO_VU * 2)
  const moi = tron(chua, ngau).sort((a, b) => +vuaChoi.includes(a) - +vuaChoi.includes(b))
  return tron([...hoc, ...moi].slice(0, SO_VU), ngau).map((i) => taoVuAn(i, k, daHoc, ngau))
}

/** Phá án với ít manh mối thì nhiều điểm. Đoán sai cũng mất điểm; phá được án luôn có ít nhất 1 điểm. */
export const tinhDiem = (daMo: number, saiKhiHetManhMoi: number) => Math.max(1, 6 - daMo - saiKhiHetManhMoi)

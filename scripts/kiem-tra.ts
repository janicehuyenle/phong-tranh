import { existsSync } from 'node:fs'
import { docNoiDung } from '../src/noi-dung/doc-file.ts'
import { kiemTra } from '../src/noi-dung/kiem-tra.ts'

const { loi, noiDung } = kiemTra(docNoiDung('noi-dung'), (id) => existsSync(`public/anh/${id}/480.webp`))
if (loi.length) {
  console.error(`Có ${loi.length} chỗ cần sửa trong noi-dung/:\n` + loi.map((l) => `  • ${l}`).join('\n'))
  process.exit(1)
}
const can = Object.entries(noiDung.tacPham).flatMap(([id, t]) => [...t.cauChuyen, ...t.yNghia].filter((d) => d.canKiemTra).map((d) => `${id}: ${d.chu.slice(0, 70)}…`))
console.log(`Nội dung hợp lệ: ${Object.keys(noiDung.tacPham).length} tác phẩm, ${Object.keys(noiDung.luyenMat).length} tranh luyện mắt, ${Object.keys(noiDung.soSanh).length} cặp so sánh.`)
if (can.length) console.log(`Còn ${can.length} đoạn "cần kiểm tra":\n` + can.map((c) => `  • ${c}`).join('\n'))

// Tải ảnh gốc (nếu chưa có) và tạo các cỡ WebP. Dùng: npm run anh
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { docNoiDung } from '../src/noi-dung/doc-file.ts'

const CO = [480, 960, 1800]
const CANH_DAI = 3400 // bản lớn nhất, chỉ tải khi phóng to; giới hạn để điện thoại không bị quá tải bộ nhớ
const nd = docNoiDung('noi-dung')
const tp = { ...nd.tacPham, ...nd.luyenMat } as Record<string, { anh: { tai: string } }>
mkdirSync('anh-goc', { recursive: true })

for (const [id, t] of Object.entries(tp)) {
  const goc = `anh-goc/${id}.jpg`, ra = `public/anh/${id}`
  if (existsSync(`${ra}/480.webp`) && !process.argv.includes('--lam-lai')) continue
  if (!existsSync(goc)) {
    console.log(`Đang tải ${id}…`)
    const r = await fetch(t.anh.tai, { headers: { 'User-Agent': 'art-study-script/1.0' } })
    if (!r.ok) throw new Error(`Không tải được ảnh ${id}: máy chủ trả lời ${r.status}`)
    writeFileSync(goc, Buffer.from(await r.arrayBuffer()))
    await new Promise((x) => setTimeout(x, 1500)) // nhẹ tay với máy chủ
  }
  mkdirSync(ra, { recursive: true })
  const cac = [
    ...CO.map((w) => ({ ten: `${w}`, chatLuong: w >= 1800 ? 76 : 80, co: { width: w } })),
    // Tranh luyện mắt không cần bản lớn nhất: 1800 px đủ để nhìn nét cọ.
    ...(id in nd.luyenMat ? [] : [{ ten: 'lon', chatLuong: 72, co: { width: CANH_DAI, height: CANH_DAI, fit: 'inside' as const } }]),
  ]
  await Promise.all(cac.map(async ({ ten, chatLuong, co }) => {
    // rotate() trống: xoay ảnh theo hướng máy chụp ghi trong file, có ảnh lưu ngược đầu.
    const i = await sharp(goc).rotate().resize({ ...co, withoutEnlargement: true }).toColourspace('srgb').webp({ quality: chatLuong }).toFile(`${ra}/${ten}.webp`)
    console.log(`${id} ${ten}: ${i.width}×${i.height}, ${Math.round(i.size / 1024)} KB`)
  }))
}

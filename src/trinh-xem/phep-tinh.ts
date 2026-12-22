// Phép tính phóng và kéo. x, y là độ lệch (px) của tâm tranh so với tâm khung; s = 1 là vừa khung.
export interface The { s: number; x: number; y: number }
export interface Co { w: number; h: number }

export const S_MAX = 8
export const TOAN_CANH: The = { s: 1, x: 0, y: 0 }
const kep = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** Kích thước tranh khi vừa khít trong khung. */
export const vuaKhung = (khung: Co, tiLe: number): Co =>
  khung.w / khung.h > tiLe ? { w: khung.h * tiLe, h: khung.h } : { w: khung.w, h: khung.w / tiLe }

/** Giữ tranh không trôi khỏi khung. */
export function gioiHan(t: The, khung: Co, tranh: Co): The {
  const s = kep(t.s, 1, S_MAX)
  const mx = Math.max(0, (tranh.w * s - khung.w) / 2), my = Math.max(0, (tranh.h * s - khung.h) / 2)
  return { s, x: kep(t.x, -mx, mx) + 0, y: kep(t.y, -my, my) + 0 }
}

/** Phóng tới mức s, giữ nguyên điểm (px, py) dưới ngón tay. Tọa độ tính từ tâm khung. */
export function phongTai(t: The, s: number, px: number, py: number): The {
  const k = s / t.s
  return { s, x: px - (px - t.x) * k, y: py - (py - t.y) * k }
}

/** Đưa chi tiết (tọa độ % trong tranh) vào giữa khung. */
export const toiChiTiet = (c: { x: number; y: number; phong: number }, khung: Co, tranh: Co): The =>
  gioiHan({ s: c.phong, x: (0.5 - c.x / 100) * tranh.w * c.phong, y: (0.5 - c.y / 100) * tranh.h * c.phong }, khung, tranh)

/** Kiểu nền CSS để cắt ô ảnh quanh một chi tiết. tiLeO là rộng/cao của ô. */
export function catO(c: { x: number; y: number; phong: number }, tiLe: number, tiLeO: number) {
  const w = Math.max(c.phong, tiLe / tiLeO, 1), h = w / tiLe, hO = 1 / tiLeO
  const vt = (tam: number, dai: number, o: number) => (dai - o < 1e-6 ? 50 : kep((tam * dai - o / 2) / (dai - o), 0, 1) * 100)
  return { backgroundSize: `${w * 100}% auto`, backgroundPosition: `${vt(c.x / 100, w, 1)}% ${vt(c.y / 100, h, hO)}%` }
}

/** Ảnh trang chính lấp đầy một khung gần vuông. Cắt sao cho điểm (x, y), tính theo %, nằm gần giữa khung nhất. */
export const TI_LE_KHUNG = 1.1

export function khungCat(tiLeAnh: number, x: number, y: number, khung = TI_LE_KHUNG) {
  // Phần ảnh còn thấy theo mỗi chiều, từ 0 đến 1.
  const rong = Math.min(1, khung / tiLeAnh), cao = Math.min(1, tiLeAnh / khung)
  const lech = (diem: number, thay: number) =>
    thay > 0.999 ? 50 : Math.round(Math.min(1, Math.max(0, (diem / 100 - thay / 2) / (1 - thay))) * 100)
  return { viTri: `${lech(x, rong)}% ${lech(y, cao)}%`, phong: 1 / rong }
}

/** Đặt ảnh trong một ô (khung = rộng/cao) sao cho lấp đầy ô và điểm (x, y) nằm gần giữa nhất. Kích thước tính theo % của ô. */
export function catAnh(tiLeAnh: number, { x, y, phong = 1 }: { x: number; y: number; phong?: number }, khung: number) {
  const w = Math.max(phong, tiLeAnh / khung, 1), h = (w * khung) / tiLeAnh
  const lech = (diem: number, dai: number) => `${Math.min(0, Math.max(1 - dai, 0.5 - (diem / 100) * dai)) * 100}%`
  return { phong: w, kieu: { width: `${w * 100}%`, height: `${h * 100}%`, left: lech(x, w), top: lech(y, h) } }
}

/** Xếp lần lượt vào cột đang ngắn hơn, để hai cột dài gần bằng nhau. */
export function chiaCot(ds: string[], cao: (id: string) => number) {
  const cot: [string[], string[]] = [[], []], dai = [0, 0]
  for (const i of ds) { const n = dai[1] < dai[0] ? 1 : 0; cot[n].push(i); dai[n] += cao(i) }
  return cot
}

/** Ảnh trang chính lấp đầy một khung gần vuông. Cắt sao cho điểm (x, y), tính theo %, nằm gần giữa khung nhất. */
export const TI_LE_KHUNG = 1.1

export function khungCat(tiLeAnh: number, x: number, y: number, khung = TI_LE_KHUNG) {
  // Phần ảnh còn thấy theo mỗi chiều, từ 0 đến 1.
  const rong = Math.min(1, khung / tiLeAnh), cao = Math.min(1, tiLeAnh / khung)
  const lech = (diem: number, thay: number) =>
    thay > 0.999 ? 50 : Math.round(Math.min(1, Math.max(0, (diem / 100 - thay / 2) / (1 - thay))) * 100)
  return { viTri: `${lech(x, rong)}% ${lech(y, cao)}%`, phong: 1 / rong }
}

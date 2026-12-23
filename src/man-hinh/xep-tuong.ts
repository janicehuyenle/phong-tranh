/** Vị trí một khung trên tường. Đơn vị: % chiều cao của cảnh, để bức tường tự co giãn theo màn hình. */
export interface Khung { x: number; y: number; rong: number; cao: number }

export const KHE = 2.4, DAU = 4
const TREN = 5, CAO = 71, BE_RONG = [23, 29, 25, 21, 31, 24], CHIEU_CAO = [0.98, 0.9, 1, 0.94], LECH = [0, 2, -1, 1.5, -1.5, 1]

/** Tranh quá dẹt hoặc quá cao thì cắt bớt, để vẫn thấy rõ và chạm được. */
export const tiLeTreo = (r: number) => Math.min(1.9, Math.max(0.55, r))

/** Treo tranh thành từng cột so le, theo đúng thứ tự đưa vào. `tiLe` là rộng/cao của từng bức. */
export function xepTuong(tiLe: number[]): { khung: Khung[]; dai: number } {
  const khung: Khung[] = []
  let x = DAU
  for (let c = 0; khung.length < tiLe.length; c++) {
    const muon = BE_RONG[c % BE_RONG.length], cao = CAO * CHIEU_CAO[c % CHIEU_CAO.length], dau = khung.length
    // Thêm tranh vào cột tới khi thêm nữa thì bức nào cũng quá nhỏ.
    let m = 0, tong = 0
    while (dau + m < tiLe.length) {
      const them = 1 / tiLeTreo(tiLe[dau + m])
      if (m && (tong + them) * muon * 0.8 + KHE * m > cao) break
      tong += them; m++
    }
    const rong = Math.min((cao - KHE * (m - 1)) / tong, muon * 1.25)
    let y = TREN + (CAO - rong * tong - KHE * (m - 1)) / 2 + LECH[c % LECH.length]
    for (const r of tiLe.slice(dau, dau + m)) {
      const h = rong / tiLeTreo(r)
      khung.push({ x, y, rong, cao: h })
      y += h + KHE
    }
    x += rong + KHE
  }
  return { khung, dai: x }
}

/** Khung lớn hơn, treo riêng một mình, cho bài kế tiếp. */
export function khungRieng(tiLe: number, x: number, rongNhat: number): Khung {
  const r = tiLeTreo(tiLe), cao = Math.min(CAO * 0.62, rongNhat / r)
  return { x, y: TREN + (CAO - cao) / 2, rong: cao * r, cao }
}

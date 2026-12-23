import { Link } from 'react-router'
import { anh, hoaSi, srcSet, tacPham, tiLe } from '../noi-dung/index.ts'
import { catAnh, chiaCot } from './khung-cat.ts'

type Diem = { x: number; y: number; phong?: number }

/** Chi tiết dùng để cắt ảnh khi không đủ chỗ cho cả bức. */
export const diemChinh = (id: string): Diem => {
  const { chiTiet, chiTietTrangChinh } = tacPham[id], { x, y } = chiTiet.find((c) => c.id === chiTietTrangChinh) ?? chiTiet[0]
  return { x, y }
}

/** Ảnh lấp đầy một ô có tỉ lệ rộng/cao cho trước, cắt quanh một điểm. `rong` là bề ngang của ô, ví dụ "100vw". */
export function Cat({ id, khung, rong, diem = diemChinh(id), moTa = '' }: { id: string; khung: number; rong: string; diem?: Diem; moTa?: string }) {
  const { phong, kieu } = catAnh(tiLe[id], diem, khung)
  return (
    <span className="cat" style={{ aspectRatio: khung }}>
      <img src={anh(id, 480)} srcSet={srcSet(id)} sizes={`calc(${rong} * ${phong.toFixed(2)})`} alt={moTa} loading="lazy" style={kieu} />
    </span>
  )
}

export const DaHoc = () => (
  <svg className="da-hoc" viewBox="0 0 24 24" width="24" height="24" role="img" aria-label="Đã học"><circle cx="12" cy="12" r="12" /><path d="m7 12.5 3.4 3.4L17 9" /></svg>
)

/** Hai cột, mỗi bức giữ đúng dáng dọc hoặc ngang. Tranh cuộn quá dài thì cắt bớt. */
export function LuoiDang({ ds, daHoc }: { ds: string[]; daHoc?: (id: string) => boolean }) {
  const khung = (i: string) => Math.min(2.2, Math.max(0.5, tiLe[i]))
  return (
    <div className="luoi-dang">
      {chiaCot(ds, (i) => 1 / khung(i) + 0.4).map((cot, n) => (
        <ul key={n}>{cot.map((i) => (
          <li key={i}><Link to={`/tranh/${i}`}>
            <span className="o-tranh"><Cat id={i} khung={khung(i)} rong="min(46vw, 320px)" />{daHoc?.(i) && <DaHoc />}</span>
            <b>{tacPham[i].ten}</b><span className="mo-nhat">{hoaSi[tacPham[i].hoaSi].ten}</span>
          </Link></li>
        ))}</ul>
      ))}
    </div>
  )
}

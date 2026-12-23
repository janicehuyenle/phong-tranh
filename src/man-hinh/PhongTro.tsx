import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router'
import { anh, tacPham } from '../noi-dung/index.ts'
import { diemChinh } from './Tranh.tsx'

/** Tranh nhỏ có khung trong một cảnh. Chỉ dùng ảnh 480 để mất mạng vẫn đủ. */
function Treo({ id, lop, style }: { id: string; lop?: string; style?: CSSProperties }) {
  const { x, y } = diemChinh(id)
  return <img className={lop} src={anh(id, 480)} alt="" decoding="async" style={{ objectPosition: `${x}% ${y}%`, ...style }} />
}

const NGHI_PHAM = ['tu-hoa-nam-1500', 'mona-lisa', 'thieu-nu-deo-hoa-tai-ngoc-trai', 'tu-hoa-voi-mu-rom']
const HANG = ['su-ra-doi-cua-than-ve-nu', 'tuan-dem', undefined, 'tieng-thet']

const TRO: { den: string; ten: string; loi: string; phut: number; canh: ReactNode }[] = [
  {
    den: '/tham-tu', ten: 'Thám tử tranh', loi: 'Đọc manh mối, tìm ra bức tranh bị nhắc tới.', phut: 5,
    canh: <span className="canh canh-tham-tu"><span className="chum" />{NGHI_PHAM.map((i, n) => <Treo key={i} id={i} lop={n === 2 ? 'bi-roi' : undefined} />)}</span>,
  },
  {
    den: '/ghep-doi', ten: 'Ghép đôi', loi: 'Nối mỗi bức với câu chuyện, tác giả hay trường phái của nó.', phut: 3,
    canh: <span className="canh canh-ghep">
      <svg viewBox="0 0 200 100" preserveAspectRatio="none"><path d="M66 24C97 24 97 64 128 64M66 64C97 64 97 24 128 24" /></svg>
      <Treo id="hoa-huong-duong" /><i>Vermeer</i><Treo id="nguoi-hau-rot-sua" /><i>Van Gogh</i>
    </span>,
  },
  {
    den: '/tim-trong-tranh', ten: 'Tìm trong tranh', loi: 'Chi tiết ấy giấu ở đâu? Nhìn thật kỹ rồi chạm vào.', phut: 4,
    canh: <span className="canh canh-tim"><Treo id="vo-chong-arnolfini" style={{ objectPosition: '50% 21%' }} /><span className="lup-tro" /></span>,
  },
  {
    den: '/dong-thoi-gian', ten: 'Dòng thời gian', loi: 'Bức nào vẽ trước, bức nào vẽ sau? Treo vào đúng chỗ.', phut: 2,
    canh: <span className="canh canh-dong">{HANG.map((i) => <span key={i ?? 'trong'}>{i ? <Treo id={i} /> : <em />}<i>{i ? tacPham[i].nam.den : '?'}</i></span>)}</span>,
  },
]

/** Cảnh của một trò, đặt ở đầu màn hình bắt đầu. */
export const CanhTro = ({ den }: { den: string }) => <div className="canh-dau" aria-hidden="true">{TRO.find((t) => t.den === den)!.canh}</div>

/** Bốn trò chơi, mỗi trò một cảnh trong bảo tàng ban đêm. `ngang` xếp thành một hàng vuốt ngang. */
export const PhongTro = ({ ngang }: { ngang?: boolean }) => (
  <ul className={ngang ? 'ds-tro hang-treo' : 'ds-tro'}>
    {TRO.map((t) => <li key={t.den}><Link to={t.den}>
      <span aria-hidden="true">{t.canh}</span>
      <b>{t.ten}</b><span className="mo-nhat">{t.loi} Khoảng {t.phut}{"\u00a0"}phút.</span>
    </Link></li>)}
  </ul>
)

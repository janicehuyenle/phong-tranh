import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ghiLanOn } from '../luu-tru/db.ts'
import type { TatCa, The } from '../luu-tru/kieu.ts'
import { anh, luyenMat, srcSet, tacPham, tiLe } from '../noi-dung/index.ts'
import * as kho from '../noi-dung/index.ts'
import { taoCauHoi } from '../on-tap/cau-hoi.ts'
import { chamThe, DIEM } from '../on-tap/lich.ts'
import { catO } from '../trinh-xem/phep-tinh.ts'
import { LoiGiai } from './OnTap.tsx'

/** Một thẻ ôn thật đặt ở trang chính. Trả lời xong là tính vào số thẻ của hôm nay. */
export function CauDo({ the, d, con, phut, xong }: { the: The; d: TatCa; con: number; phut: number; xong: () => void }) {
  const [c] = useState(() => taoCauHoi(the, kho, d.lanOn, new Set(d.tienDo.filter((t) => t.xongLuc).map((t) => t.id))))
  const [chon, datChon] = useState<string>()
  const [hong, datHong] = useState(false)
  const ketQua = useRef<HTMLParagraphElement>(null)
  useEffect(() => { if (chon) ketQua.current?.focus({ preventScroll: true }) }, [chon])

  const la = the.loai === 'truong-phai', t = la ? undefined : tacPham[c.tranh]
  const traLoi = (p: string) => {
    if (chon) return
    datChon(p)
    const luc = Date.now(), dung = p === c.dung, diem = dung ? DIEM.nho : DIEM.quen
    ghiLanOn(chamThe(the, diem, luc), { id: `${luc}-${Math.random().toString(36).slice(2, 8)}`, the: the.id, luc, diem, dung, ...(la && { tranh: c.tranh }) })
      .then(xong, () => datHong(true))
  }

  return (
    <section className="cau-do" aria-labelledby="do">
      <h2 id="do">{c.hoi}</h2>
      <p className="mo-nhat">{chon ? 'Ôn tập hôm nay' : `Ôn tập hôm nay: ${con} thẻ, khoảng ${phut} phút`}</p>
      {t && c.chiTiet !== undefined
        ? <div className="o-do" role="img" aria-label="Một chi tiết được phóng to từ bức tranh cần đoán" style={{ backgroundImage: `url(${anh(c.tranh, 1800)})`, ...catO(t.chiTiet[c.chiTiet], tiLe[c.tranh], 1) }} />
        : <img className="tranh-do" src={anh(c.tranh, 960)} srcSet={srcSet(c.tranh)} sizes="(min-width: 760px) 640px, 100vw" alt={(t ?? luyenMat[c.tranh]).anh.moTa} style={{ '--r': tiLe[c.tranh] } as React.CSSProperties} />}
      <div className="phuong-an" role="group" aria-labelledby="do">
        {c.phuongAn.filter((p) => !chon || p.id === c.dung || p.id === chon).map((p) => {
          const m = chon && (p.id === c.dung ? 'dung' : 'sai')
          return <button key={p.id} className={m || ''} aria-disabled={!!chon} onClick={() => traLoi(p.id)}>
            <span>{p.ten}</span>{m && <b>{m === 'dung' ? 'Đáp án đúng' : 'Bạn chọn'}</b>}
          </button>
        })}
      </div>
      {chon && <>
        <p ref={ketQua} tabIndex={-1} className="ket-qua"><b>{chon === c.dung ? 'Đúng rồi.' : 'Chưa đúng, không sao.'}</b></p>
        <LoiGiai the={the} c={c} chon={chon} />
        {hong && <p className="mo-nhat" role="alert">Máy không lưu được kết quả này. Có thể bộ nhớ đã đầy hoặc bạn đang duyệt ẩn danh.</p>}
      </>}
      {con > (chon ? 0 : 1) && <Link className="nut vien-den" to="/on-tap">{chon ? `Ôn tiếp ${con} thẻ` : `Ôn cả ${con} thẻ`}</Link>}
      {chon && con === 0 && <p className="mo-nhat">Hôm nay bạn đã ôn hết thẻ.</p>}
    </section>
  )
}

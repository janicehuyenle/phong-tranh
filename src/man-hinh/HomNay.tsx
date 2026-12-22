import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { theoId, useDuLieu } from '../luu-tru/db.ts'
import { anh, hoaSi, loTrinh, srcSet, tacPham, tiLe } from '../noi-dung/index.ts'
import * as kho from '../noi-dung/index.ts'
import { conNoiDung } from '../on-tap/cau-hoi.ts'
import { ngayHoc, theHomNay } from '../on-tap/lich.ts'

const PHUT_MOT_BAI = 5, THE_MOT_PHUT = 3
const phutOn = (n: number) => Math.max(1, Math.round(n / THE_MOT_PHUT))

export function HomNay() {
  const [d] = useDuLieu()
  const [doi, datDoi] = useState(0)
  useEffect(() => { document.title = 'Phòng tranh' }, [])
  if (!d) return <div className="tuong dau-hom" />

  const td = theoId(d.tienDo), luc = Date.now()
  const chua = loTrinh.filter((i) => !td[i]?.xongLuc), xong = loTrinh.length - chua.length
  // Bài đang xem dở được đưa lên trước.
  const thu = chua.filter((i) => td[i]?.moLuc).sort((a, b) => td[b]!.moLuc! - td[a]!.moLuc!)
  const hang = [...thu, ...chua.filter((i) => !td[i]?.moLuc)]
  const id = hang[doi % Math.max(1, hang.length)], t = id ? tacPham[id] : undefined
  const xongBai = d.tienDo.some((x) => x.xongLuc && x.xongLuc >= ngayHoc(luc)) || !t
  const n = theHomNay(d.the, d.lanOn, luc, (x) => conNoiDung(x, kho)).length

  return (
    <>
      <header className={`tuong dau-hom ${xongBai ? 'gon' : ''}`} style={{ '--tuong': t && !xongBai ? t.mauTuong : '#5c1a2e' } as React.CSSProperties}>
        {xongBai ? (
          <div className="cot">
            <h1>{n ? 'Còn phần ôn tập' : 'Xong rồi, hẹn mai'}</h1>
            <p>{n ? `Có ${n} thẻ cần ôn, khoảng ${phutOn(n)} phút.` : t ? 'Bạn đã xem bức mới và không còn thẻ nào phải ôn hôm nay.' : 'Bạn đã học hết các bức đang có. Phần ôn tập vẫn tiếp tục mỗi ngày.'}</p>
            <div className="hang-nut">
              {n > 0 && <Link className="nut sang" to="/on-tap">Ôn tập</Link>}
              {t && <Link className={n ? 'nut-phu tren-tuong' : 'nut sang'} to={`/tranh/${id}`}>Học thêm một bức</Link>}
            </div>
          </div>
        ) : t && <>
          <div className="cot"><h1>Hôm nay xem gì?</h1><p>Một bức mới, khoảng {PHUT_MOT_BAI} phút</p></div>
          <Link to={`/tranh/${id}`} className="moi-gio">
            <img src={anh(id, 960)} srcSet={srcSet(id)} sizes="(min-width: 760px) 520px, 88vw" alt="" style={{ '--r': tiLe[id] } as React.CSSProperties} />
            <b>{t.ten}</b><span>{hoaSi[t.hoaSi].ten}</span><span className="nut sang">{td[id]?.moLuc ? 'Xem tiếp' : 'Bắt đầu'}</span>
          </Link>
          {hang.length > 1 && <button className="nut-phu tren-tuong giua" onClick={() => datDoi(doi + 1)}>Đổi bức khác</button>}
        </>}
      </header>
      <div className="cot than">
        {!xongBai && (
          <section aria-labelledby="on">
            <h2 id="on">Ôn tập</h2>
            {n > 0 ? <>
              <p>Có {n} thẻ cần ôn, khoảng {phutOn(n)} phút.</p>
              <Link className="nut rong sat" to="/on-tap">Ôn tập</Link>
            </> : <p className="mo-nhat">{xong ? 'Hôm nay không còn thẻ nào phải ôn.' : 'Học xong bức đầu tiên, hôm sau sẽ có thẻ để ôn.'}</p>}
          </section>
        )}
        <section aria-labelledby="tat-ca">
          <h2 id="tat-ca">Lộ trình</h2>
          <p className="mo-nhat">Đã học {xong} trên {loTrinh.length} bức</p>
          <LuoiTranh ds={loTrinh} them={(i) => (td[i]?.xongLuc ? ' · đã học' : '')} />
        </section>
      </div>
    </>
  )
}

export const LuoiTranh = ({ ds, them }: { ds: string[]; them?: (id: string) => string }) => (
  <ul className="luoi">
    {ds.map((i) => (
      <li key={i}><Link to={`/tranh/${i}`}>
        <img src={anh(i, 480)} alt="" loading="lazy" width="480" height="480" />
        <b>{tacPham[i].ten}</b><span className="mo-nhat">{hoaSi[tacPham[i].hoaSi].ten}{them?.(i)}</span>
      </Link></li>
    ))}
  </ul>
)

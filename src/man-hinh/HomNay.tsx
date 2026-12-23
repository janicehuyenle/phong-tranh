import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { theoId, useDuLieu } from '../luu-tru/db.ts'
import { anh, hoaSi, loTrinh, srcSet, tacPham, tiLe } from '../noi-dung/index.ts'
import * as kho from '../noi-dung/index.ts'
import { conNoiDung } from '../on-tap/cau-hoi.ts'
import { ngayHoc, theHomNay } from '../on-tap/lich.ts'
import { CauDo } from './CauDo.tsx'
import { khungCat } from './khung-cat.ts'

const PHUT_MOT_BAI = 5, THE_MOT_PHUT = 3, SO_KE = 6
const phutOn = (n: number) => Math.max(1, Math.round(n / THE_MOT_PHUT))

export function HomNay() {
  const [d] = useDuLieu()
  const [doi, datDoi] = useState(0)
  useEffect(() => { document.title = 'Phòng tranh' }, [])
  const [daDo, datDaDo] = useState(false)
  // Chốt danh sách thẻ lúc mở trang, để câu đố không tự đổi khi trang vẽ lại.
  const theOn = useMemo(() => (d ? theHomNay(d.the, d.lanOn, Date.now(), (x) => conNoiDung(x, kho)) : []), [d])
  if (!d) return <div className="dem" />

  const td = theoId(d.tienDo), luc = Date.now()
  const chua = loTrinh.filter((i) => !td[i]?.xongLuc), xong = loTrinh.length - chua.length
  // Bài đang xem dở được đưa lên trước.
  const thu = chua.filter((i) => td[i]?.moLuc).sort((a, b) => td[b]!.moLuc! - td[a]!.moLuc!)
  const hang = [...thu, ...chua.filter((i) => !td[i]?.moLuc)]
  const id = hang[doi % Math.max(1, hang.length)] as string | undefined
  const xongBai = d.tienDo.some((x) => x.xongLuc && x.xongLuc >= ngayHoc(luc)) || !id
  const n = theOn.length - +daDo, theDo = theOn.find((x) => x.loai === 'chi-tiet') ?? theOn[0]
  // Ảnh đầu trang không được là bức đang đố.
  const vuaHoc = loTrinh.filter((i) => td[i]?.xongLuc && i !== theDo?.muc).sort((a, b) => td[b]!.xongLuc! - td[a]!.xongLuc!)[0] as string | undefined
  const ke = hang.filter((i) => xongBai || i !== id).slice(0, SO_KE)
  const t = id ? tacPham[id] : undefined

  return (
    <div className="dem">
      <header>
        {xongBai ? <>
          {vuaHoc && <AnhLon id={vuaHoc} />}
          <div className="cot">
            <h1>{n ? 'Còn phần ôn tập' : 'Xong rồi, hẹn mai'}</h1>
            <p className="mo-loi">{n ? `Có ${n} thẻ cần ôn, khoảng ${phutOn(n)} phút.` : t ? 'Bạn đã xem bức mới và không còn thẻ nào phải ôn hôm nay.' : 'Bạn đã học hết các bức đang có. Phần ôn tập vẫn tiếp tục mỗi ngày.'}</p>
            <div className="hang-nut">
              {n > 0 && <Link className="nut" to="/on-tap">Ôn tập</Link>}
              {t && <Link className={n ? 'nut vien-den' : 'nut'} to={`/tranh/${id}`}>Học thêm một bức</Link>}
            </div>
          </div>
        </> : id && t && <>
          <AnhLon id={id} />
          <div className="cot">
            <h1>{t.ten}</h1>
            <p className="mo-nhat">{hoaSi[t.hoaSi].ten}, {t.nam.hienThi}</p>
            <p className="mo-loi">{t.cauMoDau}</p>
            <div className="hang-nut">
              <Link className="nut" to={`/tranh/${id}`}>{td[id]?.moLuc ? 'Xem tiếp' : `Bước vào xem, ${PHUT_MOT_BAI} phút`}</Link>
              {hang.length > 1 && <button className="nut vien-den" onClick={() => datDoi(doi + 1)}>Đổi bức</button>}
            </div>
          </div>
        </>}
      </header>
      <div className="cot">
        {theDo ? <CauDo key={theDo.id} the={theDo} d={d} con={n} phut={phutOn(n)} xong={() => datDaDo(true)} /> : !xongBai && (
          <section className="nhin-lai" aria-labelledby="on">
            <h2 id="on">Nhìn lại bức cũ</h2>
            <p className="mo-nhat">{xong ? 'Hôm nay không còn thẻ nào phải ôn.' : 'Học xong bức đầu tiên, hôm sau sẽ có thẻ để ôn.'}</p>
          </section>
        )}
        <section aria-labelledby="tt">
          <h2 id="tt">Trò chơi</h2>
          <p className="mo-nhat">Đọc manh mối, ghép đôi, tìm một chi tiết giấu trong tranh, hoặc xếp tranh theo năm vẽ. Chơi bao nhiêu ván cũng được.</p>
          <div className="hang-nut">
            <Link className="nut vien-den" to="/tham-tu">Thám tử tranh</Link>
            <Link className="nut vien-den" to="/ghep-doi">Ghép đôi</Link>
            <Link className="nut vien-den" to="/tim-trong-tranh">Tìm trong tranh</Link>
            <Link className="nut vien-den" to="/dong-thoi-gian">Dòng thời gian</Link>
          </div>
        </section>
        <section aria-labelledby="den">
          <h2 id="den">{!xong ? 'Chưa phòng nào sáng đèn' : chua.length ? `${xong} phòng đã sáng đèn` : `Cả ${xong} phòng đã sáng đèn`}</h2>
          <p className="mo-nhat">Mỗi bức học xong thắp một ô cửa.{chua.length > 0 && ` Còn ${chua.length} ô nữa.`}</p>
          <div className="o-cua" role="img" aria-label={`Đã học ${xong} trên ${loTrinh.length} bức`}>
            {loTrinh.map((i) => <span key={i} className={td[i]?.xongLuc ? 'sang' : i === id && !xongBai ? 'nay' : undefined} />)}
          </div>
        </section>
        <section aria-labelledby="ke">
          <h2 id="ke">{ke.length ? 'Các phòng kế tiếp' : 'Xem lại các phòng'}</h2>
          {ke.length > 0 && <ul className="phong-ke">
            {ke.map((i) => <li key={i}><Link to={`/tranh/${i}`}>
              <img src={anh(i, 480)} alt="" loading="lazy" width="150" height="190" />
              <b>{tacPham[i].ten}</b><span className="mo-nhat">{hoaSi[tacPham[i].hoaSi].ten}</span>
            </Link></li>)}
          </ul>}
          <Link className="link-dong" to="/kham-pha">Xem cả {loTrinh.length} bức</Link>
        </section>
      </div>
    </div>
  )
}

/** Tranh tràn hết bề ngang, cắt quanh một chi tiết của bài. Xem trọn bức ở trong bài học. */
function AnhLon({ id }: { id: string }) {
  const { chiTiet, chiTietTrangChinh } = tacPham[id]
  const { x, y } = chiTiet.find((c) => c.id === chiTietTrangChinh) ?? chiTiet[0], { viTri, phong } = khungCat(tiLe[id], x, y)
  return <img key={id} className="anh-lon" src={anh(id, 960)} srcSet={srcSet(id)} sizes={`${Math.round(phong * 100)}vw`} alt={tacPham[id].anh.moTa} style={{ objectPosition: viTri }} />
}

export const LuoiTranh = ({ ds }: { ds: string[] }) => (
  <ul className="luoi">
    {ds.map((i) => (
      <li key={i}><Link to={`/tranh/${i}`}>
        <img src={anh(i, 480)} alt="" loading="lazy" width="480" height="480" />
        <b>{tacPham[i].ten}</b><span className="mo-nhat">{hoaSi[tacPham[i].hoaSi].ten}</span>
      </Link></li>
    ))}
  </ul>
)

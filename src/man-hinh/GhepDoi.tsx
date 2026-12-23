import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useDuLieu } from '../luu-tru/db.ts'
import { anh, hoaSi, srcSet, tacPham, tiLe, truongPhai } from '../noi-dung/index.ts'
import * as kho from '../noi-dung/index.ts'
import { chuThe, SO_CAP, SO_LUOT, taoVan, type Kieu, type Luot } from '../tro-choi/ghep-doi.ts'
import { CanhTro } from './PhongTro.tsx'
import { O } from './PhuongAn.tsx'

export function GhepDoi() {
  const [d] = useDuLieu()
  useEffect(() => { document.title = 'Ghép đôi · Phòng tranh' }, [])
  return d ? <Van daHoc={new Set(d.tienDo.filter((t) => t.xongLuc).map((t) => t.id))} /> : <div className="cot than don" />
}

function Van({ daHoc }: { daHoc: Set<string> }) {
  const [van, datVan] = useState(() => taoVan(kho, daHoc))
  const [batDau, datBatDau] = useState(false)
  const [sai, datSai] = useState<string[][]>([])
  const [i, datI] = useState(0)
  const len = () => scrollTo(0, 0)

  if (!batDau) return (
    <div className="cot than don">
      <CanhTro den="/ghep-doi" />
      <h1>Ghép đôi</h1>
      <p>Mỗi lượt có bốn bức tranh và bốn thẻ chữ. Chạm một bức, rồi chạm thẻ hợp với nó. Chạm thẻ trước cũng được.</p>
      <p>Có lượt ghép tranh với câu chuyện, có lượt với tác giả, có lượt với trường phái. Ghép nhầm thì cứ thử lại.</p>
      <p className="mo-nhat">Một ván có {SO_LUOT} lượt, khoảng 3 phút. Trò này không tính vào lịch ôn.{van.some((l) => l.tranh.some((t) => !daHoc.has(t))) && ' Bạn mới học ít bức nên sẽ có cả tranh chưa học, cứ nhìn tranh và suy luận.'}</p>
      <button className="nut" onClick={() => { datBatDau(true); len() }}>Bắt đầu ghép</button>
    </div>
  )
  if (i >= van.length) return <TongKet sai={sai.flat()} lai={() => { datVan(taoVan(kho, daHoc, Math.random, van.flatMap((l) => l.tranh))); datSai([]); datI(0); len() }} />
  return <MotLuot key={van[i].kieu + van[i].tranh.join()} l={van[i]} so={i + 1} xong={(s) => datSai([...sai, s])} tiep={() => { datI(i + 1); len() }} />
}

type Cot = 'tranh' | 'the'
const LOI: Record<Kieu, { hoi: string; cot: string; lech: string }> = {
  'cau-chuyen': { hoi: 'Câu nào nói về bức nào?', cot: 'Câu chuyện', lech: 'Câu này nói về bức khác.' },
  'tac-gia': { hoi: 'Ai vẽ bức nào?', cot: 'Tác giả', lech: 'Bức này do người khác vẽ.' },
  'truong-phai': { hoi: 'Trường phái nào?', cot: 'Trường phái', lech: 'Thử trường phái khác.' },
}

function MotLuot({ l, so, xong, tiep }: { l: Luot; so: number; xong: (sai: string[]) => void; tiep: () => void }) {
  const [chon, datChon] = useState<{ cot: Cot; id: string }>()
  const [cap, datCap] = useState<string[]>([])
  const [sai, datSai] = useState<string[]>([])
  const [tin, datTin] = useState('')
  const dau = useRef<HTMLHeadingElement>(null), kq = useRef<HTMLHeadingElement>(null)
  const het = cap.length === SO_CAP, loi = LOI[l.kieu]
  useEffect(() => { dau.current?.focus({ preventScroll: true }) }, [])
  useEffect(() => { if (het) { scrollTo(0, 0); kq.current?.focus({ preventScroll: true }) } }, [het])

  const cham = (cot: Cot, id: string) => {
    if (cap.includes(id)) return
    if (!chon || chon.cot === cot) { datChon(chon?.id === id ? undefined : { cot, id }); datTin(''); return }
    datChon(undefined)
    if (chon.id === id) {
      const moi = [...cap, id]
      datCap(moi)
      datTin(`Đúng rồi, “${tacPham[id].ten}”.`)
      if (moi.length === SO_CAP) xong(sai)
      return
    }
    // Tính nhầm cho bức tranh, dù người chơi chạm thẻ chữ trước.
    const tranh = cot === 'tranh' ? id : chon.id
    if (!sai.includes(tranh)) datSai([...sai, tranh])
    datTin(`Chưa khớp. ${loi.lech}`)
  }
  const nut = (cot: Cot, id: string) => {
    const so = cap.indexOf(id) + 1
    return (
      <button key={id} className={so ? 'dung' : ''} aria-pressed={chon?.cot === cot && chon.id === id} aria-disabled={so > 0} onClick={() => cham(cot, id)}>
        {cot === 'tranh' ? <O tranh={id} /> : <span>{chuThe(id, l.kieu, kho)}</span>}
        {so > 0 && <b className="so-cap" role="img" aria-label={`Đã ghép, cặp ${so}`}>{so}</b>}
      </button>
    )
  }

  if (het) return (
    <div className="cot than tham-tu">
      <p className="mo-nhat">Lượt {so} trên {SO_LUOT}</p>
      <h1 ref={kq} tabIndex={-1}>{sai.length ? `Đúng ngay ${SO_CAP - sai.length} trên ${SO_CAP} bức` : 'Đúng ngay cả bốn bức'}</h1>
      <ul className="cap-xong">
        {l.tranh.map((id) => {
          const t = tacPham[id]
          return <li key={id}>
            <img src={anh(id, 480)} alt="" width="96" height="96" />
            <div><b>{t.ten}</b><p className="mo-nhat">{hoaSi[t.hoaSi].ten}, {t.nam.hienThi}</p>{l.kieu === 'cau-chuyen' && <p>{t.cauMoDau}</p>}{l.kieu === 'truong-phai' && <p>Trường phái: {truongPhai[t.truongPhai].ten}</p>}{sai.includes(id) && <p className="nham">Bức này bạn ghép nhầm lúc đầu.</p>}</div>
          </li>
        })}
      </ul>
      <div className="day-dinh"><button className="nut" onClick={tiep}>{so < SO_LUOT ? 'Lượt tiếp theo' : 'Xem kết quả'}</button></div>
    </div>
  )

  return (
    <div className="cot than tham-tu">
      <p className="mo-nhat">Lượt {so} trên {SO_LUOT}</p>
      <h1 ref={dau} tabIndex={-1}>{loi.hoi}</h1>
      <p role="status" className="tin-ghep">{tin || (chon ? (chon.cot === 'tranh' ? 'Giờ chạm thẻ hợp với bức này.' : 'Giờ chạm bức hợp với thẻ này.') : 'Chạm một bức tranh hoặc một thẻ.')}</p>
      <div className="ban-ghep">
        <div className="bang-anh" role="group" aria-label="Tranh">{l.tranh.map((id) => nut('tranh', id))}</div>
        <div role="group" aria-label={loi.cot}>{l.the.map((id) => nut('the', id))}</div>
      </div>
      {chon?.cot === 'tranh' && <img className="tranh-giai" src={anh(chon.id, 480)} srcSet={srcSet(chon.id)} sizes="(min-width: 760px) 600px, 100vw" alt="" style={{ '--r': tiLe[chon.id] } as React.CSSProperties} />}
    </div>
  )
}

function TongKet({ sai, lai }: { sai: string[]; lai: () => void }) {
  const tong = SO_LUOT * SO_CAP, dung = tong - sai.length, xemLai = [...new Set(sai)]
  const h1 = useRef<HTMLHeadingElement>(null)
  useEffect(() => { h1.current?.focus({ preventScroll: true }) }, [])
  return (
    <div className="cot than don">
      <h1 ref={h1} tabIndex={-1}>Đúng ngay {dung} trên {tong}</h1>
      {xemLai.length ? <>
        <p>Những bức bạn ghép nhầm lúc đầu, nên xem lại:</p>
        <ul className="ket-an">
          {xemLai.map((id) => <li key={id}><Link to={`/tranh/${id}`}>
            <img src={anh(id, 480)} alt="" width="64" height="64" /><span><b>{tacPham[id].ten}</b><span className="mo-nhat">{hoaSi[tacPham[id].hoaSi].ten}</span></span>
          </Link></li>)}
        </ul>
      </> : <p>Bạn không ghép nhầm bức nào.</p>}
      <div className="hang-nut">
        <button className="nut" onClick={lai}>Chơi ván nữa</button>
        <Link className="nut vien-den" to="/">Về Hôm nay</Link>
      </div>
    </div>
  )
}

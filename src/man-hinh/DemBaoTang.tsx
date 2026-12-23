import { useMemo, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import type { TatCa } from '../luu-tru/kieu.ts'
import * as kho from '../noi-dung/index.ts'
import { anh, loTrinh, luyenMat, tacPham, thoiKy, tiLe, truongPhai } from '../noi-dung/index.ts'
import { minhHoa, thoiKyCua } from '../noi-dung/loc.ts'
import { conNoiDung } from '../on-tap/cau-hoi.ts'
import { nhoTungBuc, type BucNho, type MucNho } from '../on-tap/do-nho.ts'
import { catAnh } from './khung-cat.ts'
import { Cat, diemChinh } from './Tranh.tsx'

const DEN: { muc: MucNho; ten: string; loi: string; trong: string }[] = [
  { muc: 'soi', ten: 'Cần xem lại', loi: 'Những bức có câu bạn chưa nhớ, hoặc đã lâu chưa gặp. Chạm một bức để rọi lại bài.', trong: 'Không có bức nào đang mờ. Đêm nay yên ả.' },
  { muc: 'quen', ten: 'Đang quen', loi: 'Đèn mới bật. Ôn hết các câu của một bức thì đèn sẽ sáng hẳn.', trong: 'Bức nào bạn học cũng đã ôn đủ câu.' },
  { muc: 'on', ten: 'Đã ổn', loi: 'Lần ôn gần nhất, bạn nhớ mọi câu về những bức này.', trong: 'Ôn đủ các câu của một bức và nhớ cả, bức ấy sẽ sáng ở đây.' },
]
const PHAN = { 'chi-tiet': 'chi tiết', 'tac-gia': 'tác giả', 'ky-thuat': 'kỹ thuật', 'cau-chuyen': 'câu chuyện', 'truong-phai': 'trường phái' }
const loiBuc = (b: BucNho) =>
  b.muc === 'soi' ? (b.quen.length ? `Chưa nhớ ${b.quen.map((l) => PHAN[l]).join(', ')}` : 'Lâu rồi chưa gặp lại')
    : b.muc === 'on' ? `Nhớ cả ${b.tong} câu` : b.daHoi ? `Đã ôn ${b.daHoi} trên ${b.tong} câu` : 'Chưa ôn câu nào'

const MOI_LUOT = 12

/** Ba ngọn đèn là ba con số. Chạm một ngọn để xem các bức dưới đèn ấy. */
export function BaNgonDen({ d }: { d: TatCa }) {
  const ds = useMemo(() => nhoTungBuc(d, Date.now(), (t) => conNoiDung(t, kho)).filter((b) => tacPham[b.id]), [d])
  const theo = (m: MucNho) => ds.filter((b) => b.muc === m)
  const [chon, datChon] = useState<MucNho>(() => DEN.find((x) => theo(x.muc).length)?.muc ?? 'soi')
  const [so, datSo] = useState(MOI_LUOT), [vuaDoi, datVuaDoi] = useState(false)
  if (!ds.length) return null
  const den = DEN.find((x) => x.muc === chon)!
  const buc = theo(chon).sort((a, b) => b.quen.length - a.quen.length)
  return (
    <section aria-labelledby="dem">
      <h2 id="dem">Đêm trong bảo tàng</h2>
      <p className="mo-nhat">Bức nào bạn nhớ chắc thì đèn sáng. Bức nào sắp quên thì chìm vào bóng tối.</p>
      <div className="ba-den" role="group" aria-label="Chọn nhóm tranh">
        {DEN.map((x) => (
          <button key={x.muc} className={`den-${x.muc}`} aria-pressed={x.muc === chon} onClick={() => { datChon(x.muc); datSo(MOI_LUOT); datVuaDoi(true) }}>
            <span className="chum" aria-hidden="true" />
            <b>{theo(x.muc).length}</b><span>{x.ten}</span>
          </button>
        ))}
      </div>
      <div className={vuaDoi ? 'phong-toi vua-doi' : 'phong-toi'} key={chon}>
        <p aria-live="polite">{buc.length ? den.loi : den.trong}</p>
        {buc.length > 0 && <ul className={`hang-treo hang-${chon}`}>
          {buc.slice(0, so).map((b) => <li key={b.id}><BucDuoiDen b={b} /></li>)}
          {buc.length > so && <li className="con-nua"><button className="nut vien-den" onClick={() => datSo(so + MOI_LUOT)}>Còn {buc.length - so} bức</button></li>}
        </ul>}
      </div>
    </section>
  )
}

function BucDuoiDen({ b }: { b: BucNho }) {
  const r = Math.min(b.muc === 'soi' ? 1.18 : 1.4, Math.max(0.66, tiLe[b.id])), cao = b.muc === 'soi' ? 250 : 200, diem = diemChinh(b.id)
  const { kieu } = catAnh(tiLe[b.id], diem, r)
  // Chi tiết chính nằm ở đâu trong khung, để đèn pin rọi đúng chỗ.
  const cho = (dau: string, dai: string, x: number) => `${parseFloat(dau) + (parseFloat(dai) * x) / 100}%`
  return (
    <Link to={`/tranh/${b.id}`} style={{ width: Math.round(r * cao) }}>
      <span className="khung-den" style={{ aspectRatio: r }}>
        <img src={anh(b.id, 480)} alt="" decoding="async" style={kieu} />
        {b.muc === 'soi' && <span className="den-pin" style={{ left: cho(kieu.left, kieu.width, diem.x), top: cho(kieu.top, kieu.height, diem.y) }} />}
      </span>
      <b>{tacPham[b.id].ten}</b><span className="mo-nhat">{loiBuc(b)}</span>
    </Link>
  )
}

/** Mỗi thời kỳ một cửa vòm. Học càng nhiều bức của thời ấy, đèn trong phòng càng sáng. */
export function CuaThoiKy({ d }: { d: TatCa }) {
  const xong = new Map(d.tienDo.filter((t) => t.xongLuc).map((t) => [t.id, t.xongLuc!]))
  const nhom = [...thoiKy, { id: undefined, ten: 'Không rõ năm' }]
    .map((k) => {
      const ds = loTrinh.filter((i) => thoiKyCua(tacPham[i]) === k.id)
      return { id: k.id, ten: k.ten, tong: ds.length, hoc: ds.filter((i) => xong.has(i)).sort((a, b) => xong.get(b)! - xong.get(a)!) }
    })
    .filter((k) => k.tong)
  const sang = nhom.filter((k) => k.hoc.length).length
  return (
    <section aria-labelledby="tk">
      <h2 id="tk">{sang ? `Đèn đã sáng ở ${sang} trên ${nhom.length} thời kỳ` : 'Các thời kỳ còn tắt đèn'}</h2>
      <p className="mo-nhat">Học thêm một bức, căn phòng của thời ấy sáng thêm một chút.</p>
      <ul className="hang-treo hang-cua">{nhom.map((k) => {
        const m = k.hoc[0] as string | undefined, p = m ? diemChinh(m) : undefined
        const trong = <>
          <span className={m ? 'cua-vom' : 'cua-vom dong'} style={{ '--sang': m ? 0.45 + 0.55 * (k.hoc.length / k.tong) : 0 } as CSSProperties}>
            {m && <img src={anh(m, 480)} alt="" decoding="async" style={{ objectPosition: `${p!.x}% ${p!.y}%` }} />}
          </span>
          <b>{k.ten}</b><span className="mo-nhat">{k.hoc.length} trên {k.tong} bức</span>
        </>
        return <li key={k.ten}>{k.id ? <Link to={`/kham-pha?thoi-ky=${k.id}`}>{trong}</Link> : <div>{trong}</div>}</li>
      })}</ul>
    </section>
  )
}

interface Nhin { id: string; ten: string; tong: number; dung: number; gan: boolean[] }
const IT_NHAT = 2, HIEN = 3, GAN = 6

export function ConMat({ d }: { d: TatCa }) {
  const nhin: Nhin[] = Object.entries(truongPhai).map(([id, p]) => {
    const l = d.lanOn.filter((x) => x.tranh && luyenMat[x.tranh]?.truongPhai === id).sort((a, b) => a.luc - b.luc).map((x) => x.dung && x.diem > 1)
    return { id, ten: p.ten, tong: l.length, dung: l.filter(Boolean).length, gan: l.slice(-GAN) }
  }).filter((x) => x.tong)
  const ti = (x: Nhin) => x.dung / x.tong
  // Mới đoán một lần thì chưa nói được là quen hay nhầm.
  const du = nhin.filter((x) => x.tong >= IT_NHAT)
  const quen = du.filter((x) => ti(x) >= 0.75).sort((a, b) => ti(b) - ti(a) || b.tong - a.tong).slice(0, HIEN)
  const nham = du.filter((x) => ti(x) < 0.5).sort((a, b) => ti(a) - ti(b) || b.tong - a.tong).slice(0, HIEN)
  const hang = (ten: string, ds: Nhin[], lop: string) => ds.length > 0 && <>
    <h3>{ten}</h3>
    <ul className={`ds-mat ${lop}`}>{ds.map((x) => {
      const m = minhHoa('truong-phai', x.id)
      return <li key={x.id}><Link to={`/kham-pha/truong-phai/${x.id}`}>
        {m && <Cat {...m} khung={1} rong="92px" />}
        <span><b>{x.ten}</b><span className="mo-nhat">Đoán đúng {x.dung} trên {x.tong} tranh lạ</span>
          <span className="bong-den" aria-hidden="true">{x.gan.map((g, i) => <i key={i} className={g ? 'sang' : undefined} />)}</span></span>
      </Link></li>
    })}</ul>
  </>
  return (
    <section aria-labelledby="cm">
      <h2 id="cm">Con mắt của bạn</h2>
      <p className="mo-nhat">Bạn đã trả lời {d.lanOn.length} câu ôn tập. {quen.length || nham.length ? 'Đây là kết quả đoán trường phái qua tranh lạ. Mỗi bóng đèn là một lần đoán gần đây, sáng là đúng.' : nhin.length ? 'Đoán thêm vài bức tranh lạ nữa, app sẽ cho biết trường phái nào bạn đã quen mắt.' : 'Khi ôn tập, app sẽ cho bạn đoán trường phái của tranh lạ. Kết quả hiện ở đây.'}</p>
      {hang('Nhìn là nhận ra', quen, 'mat-sang')}
      {hang('Còn hay nhầm', nham, 'mat-mo')}
      {nhin.length > 0 && <details className="xem-them">
        <summary>Xem cả {nhin.length} trường phái đã đoán</summary>
        <ul className="bang">{nhin.map((x) => <li key={x.id}><span>{x.ten}</span><span>đúng {x.dung} trên {x.tong}</span></li>)}</ul>
      </details>}
    </section>
  )
}

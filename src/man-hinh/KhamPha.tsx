import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Hinh } from '../Hinh.tsx'
import { theoId, useDuLieu } from '../luu-tru/db.ts'
import { hoaSi, kyThuat, loTrinh, soSanh, tacPham, thoiKy, tiLe, truongPhai } from '../noi-dung/index.ts'
import { LOC, locTranh, minhHoa, thoiKyCua, xepSoSanh, type BoLoc, type KhoaLoc } from '../noi-dung/loc.ts'
import { useTen } from './Phu.tsx'
import { Cat, DaHoc, LuoiDang } from './Tranh.tsx'

const MUC = [['tranh', 'Tranh'], ['truong-phai', 'Trường phái'], ['ky-thuat', 'Kỹ thuật'], ['so-sanh', 'So sánh']] as const

export function KhamPha() {
  useTen('Khám phá')
  const [q] = useSearchParams()
  const muc = MUC.find(([m]) => m === q.get('muc'))?.[0] ?? 'tranh'
  return (
    <div className="dem kham-pha">
      <div className="cot">
        <h1>Khám phá</h1>
        <nav className="the-chon" aria-label="Khám phá theo">
          {MUC.map(([m, ten]) => <Link key={m} to={m === 'tranh' ? '/kham-pha' : `?muc=${m}`} replace preventScrollReset aria-current={m === muc ? 'page' : undefined}>{ten}</Link>)}
        </nav>
      </div>
      {muc === 'tranh' ? <LocTranh /> : <div className="cot">{muc === 'truong-phai' ? <DsTruongPhai /> : muc === 'ky-thuat' ? <DsKyThuat /> : <DsSoSanh />}</div>}
    </div>
  )
}

function DsTruongPhai() {
  const ds = Object.entries(truongPhai).sort((a, b) => a[1].nam.tu - b[1].nam.tu)
  return thoiKy.map((k, n) => {
    // Phái ra đời trước mốc đầu tiên thì xếp vào mốc đầu tiên.
    const nhom = ds.filter(([, p]) => (n === 0 || p.nam.tu >= k.tu) && p.nam.tu <= k.den)
    return nhom.length > 0 && (
      <section key={k.id} aria-labelledby={k.id}>
        <h2 id={k.id}>{k.ten}</h2>
        <ul className="ds-bia">{nhom.map(([i, p]) => {
          const m = minhHoa('truong-phai', i)
          return <li key={i}><Link to={`/kham-pha/truong-phai/${i}`}>
            {m && <Cat {...m} khung={2.1} rong="min(92vw, 640px)" />}
            <b>{p.ten}</b><span className="mo-nhat">{p.thoiGian}</span>
          </Link></li>
        })}</ul>
      </section>
    )
  })
}

const DsKyThuat = () => (
  <ul className="ds-o">
    {Object.entries(kyThuat).sort((a, b) => a[1].ten.localeCompare(b[1].ten, 'vi')).map(([i, k]) => {
      const m = minhHoa('ky-thuat', i)
      return <li key={i}><Link to={`/kham-pha/ky-thuat/${i}`}>
        {m && <Cat {...m} khung={1} rong="min(44vw, 312px)" />}
        <b>{k.ten}</b><span className="mo-nhat">{k.nghiaTen ?? k.dauHieu[0]}</span>
      </Link></li>
    })}
  </ul>
)

const DsSoSanh = () => (
  <ul className="ds-cap">
    {xepSoSanh().map((i) => (
      <li key={i}><Link to={`/kham-pha/so-sanh/${i}`}>
        {soSanh[i].tranh.map((t, n) => (
          <span key={t}><Cat id={t} khung={0.9} rong="min(46vw, 320px)" /><b>{truongPhai[soSanh[i].haiBen[n]].ten}</b></span>
        ))}
      </Link></li>
    ))}
  </ul>
)

const NHAN: Record<KhoaLoc, [string, Record<string, string>]> = {
  'truong-phai': ['Trường phái', Object.fromEntries(Object.entries(truongPhai).map(([i, x]) => [i, x.ten]))],
  'ky-thuat': ['Kỹ thuật', Object.fromEntries(Object.entries(kyThuat).map(([i, x]) => [i, x.ten]))],
  'hoa-si': ['Họa sĩ', Object.fromEntries(Object.entries(hoaSi).map(([i, x]) => [i, x.ten]))],
  'thoi-ky': ['Thời kỳ', Object.fromEntries(thoiKy.map((x) => [x.id, x.ten]))],
}

/** Bộ lọc nằm trong địa chỉ trang, nên xem một bức rồi quay lại vẫn còn nguyên. */
function LocTranh() {
  const [q, datQ] = useSearchParams()
  const [d] = useDuLieu()
  const [mo, datMo] = useState(false)
  const b: BoLoc = Object.fromEntries(LOC.flatMap((k) => (q.get(k) ? [[k, q.get(k)]] : [])))
  const dang = LOC.filter((k) => b[k])
  const ds = locTranh(b), td = theoId(d?.tienDo ?? []), daHoc = (i: string) => !!td[i]?.xongLuc
  const doi = (moi: BoLoc) => datQ(Object.fromEntries(Object.entries(moi).filter(([, v]) => v)) as Record<string, string>, { replace: true, preventScrollReset: true })
  const khongNam = loTrinh.filter((i) => !thoiKyCua(tacPham[i]))
  return (
    <>
      <div className="cot">
        <div className="dong-loc">
          <p role="status">{ds.length ? `${ds.length} bức` : 'Không có bức nào khớp cả các điều kiện này.'}</p>
          <button className="nut vien-den nut-loc" aria-expanded={mo} aria-controls="bo-loc" onClick={() => datMo(!mo)}><Hinh ten="loc" />{mo ? 'Đóng' : 'Lọc'}</button>
        </div>
        <div id="bo-loc" className="bo-loc" role="group" aria-label="Lọc tranh" hidden={!mo}>
          {LOC.map((k) => {
            const [ten, chon] = NHAN[k]
            return <label key={k}><span>{ten}</span>
              <select value={b[k] ?? ''} onChange={(e) => doi({ ...b, [k]: e.target.value })}>
                <option value="">Tất cả</option>
                {/* Lựa chọn không còn bức nào thì mờ đi, để không lọc ra trang trống. */}
                {Object.entries(chon).filter(([i]) => locTranh({ [k]: i }).length).map(([i, t]) => <option key={i} value={i} disabled={i !== b[k] && !locTranh({ ...b, [k]: i }).length}>{t}</option>)}
              </select>
            </label>
          })}
        </div>
        {dang.length > 0 && <ul className="the-loc">
          {dang.map((k) => <li key={k}><button aria-label={`Bỏ lọc ${NHAN[k][1][b[k]!] ?? b[k]}`} onClick={() => doi({ ...b, [k]: '' })}>{NHAN[k][1][b[k]!] ?? b[k]}<Hinh ten="dong" /></button></li>)}
        </ul>}
        {dang.length > 0 && <LuoiDang ds={ds} daHoc={daHoc} />}
      </div>
      {!dang.length && thoiKy.map((k) => <Phong key={k.id} id={k.id} ten={k.ten} ds={locTranh({ 'thoi-ky': k.id })} daHoc={daHoc} />)}
      {!dang.length && <Phong id="khong-nam" ten="Không rõ năm" ds={khongNam} daHoc={daHoc} />}
    </>
  )
}

/** Một phòng: bức mở đầu tràn bề ngang, các bức còn lại treo thành một hàng cao bằng nhau. */
function Phong({ id, ten, ds, daHoc }: { id: string; ten: string; ds: string[]; daHoc: (id: string) => boolean }) {
  if (!ds.length) return null
  const [dau, ...con] = ds, t = tacPham[dau]
  return (
    <section className="phong" aria-labelledby={id}>
      <div className="cot dau-phong">
        <h2 id={id}>{ten}</h2>
        {id in NHAN['thoi-ky'][1] ? <Link className="link-dong" to={`?thoi-ky=${id}`} aria-label={`Xem cả ${ds.length} bức, ${ten}`}>Xem cả {ds.length} bức</Link> : <span className="mo-nhat">{ds.length} bức</span>}
      </div>
      <Link className="buc-dau" to={`/tranh/${dau}`}>
        <span className="o-tranh"><Cat id={dau} khung={1.25} rong="min(100vw, 680px)" />{daHoc(dau) && <DaHoc />}</span>
        <span className="cot"><b>{t.ten}</b><span className="mo-nhat">{hoaSi[t.hoaSi].ten}, {t.nam.hienThi}</span></span>
      </Link>
      {con.length > 0 && <div className="cot"><ul className="hang-treo">
        {con.map((i) => {
          const r = Math.min(1.7, Math.max(0.62, tiLe[i]))
          return <li key={i} style={{ width: Math.round(r * 184) }}><Link to={`/tranh/${i}`}>
            <span className="o-tranh"><Cat id={i} khung={r} rong={`${Math.round(r * 184)}px`} />{daHoc(i) && <DaHoc />}</span>
            <b>{tacPham[i].ten}</b><span className="mo-nhat">{hoaSi[tacPham[i].hoaSi].ten}</span>
          </Link></li>
        })}
      </ul></div>}
    </section>
  )
}

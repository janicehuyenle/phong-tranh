import { Link, useSearchParams } from 'react-router'
import { theoId, useDuLieu } from '../luu-tru/db.ts'
import { anh, hoaSi, kyThuat, soSanh, thoiKy, truongPhai } from '../noi-dung/index.ts'
import { LOC, locTranh, type BoLoc, type KhoaLoc } from '../noi-dung/loc.ts'
import { LuoiTranh } from './HomNay.tsx'
import { useTen } from './Phu.tsx'

const MUC = [['tranh', 'Tranh'], ['truong-phai', 'Trường phái'], ['ky-thuat', 'Kỹ thuật'], ['so-sanh', 'So sánh']] as const

export function KhamPha() {
  useTen('Khám phá')
  const [q] = useSearchParams()
  const muc = MUC.find(([m]) => m === q.get('muc'))?.[0] ?? 'tranh'
  return (
    <div className="cot than don-dau">
      <h1>Khám phá</h1>
      <nav className="the-chon" aria-label="Khám phá theo">
        {MUC.map(([m, ten]) => <Link key={m} to={m === 'tranh' ? '/kham-pha' : `?muc=${m}`} replace preventScrollReset aria-current={m === muc ? 'page' : undefined}>{ten}</Link>)}
      </nav>
      {muc === 'tranh' ? <LocTranh /> : muc === 'so-sanh' ? (
        <ul className="ds-chu-de">
          {Object.entries(soSanh).map(([i, s]) => (
            <li key={i}><Link to={`/kham-pha/so-sanh/${i}`}>
              <span className="doi-anh">{s.tranh.map((t) => <img key={t} src={anh(t, 480)} alt="" loading="lazy" />)}</span>
              <span><b>{truongPhai[s.haiBen[0]].ten}</b><b>{truongPhai[s.haiBen[1]].ten}</b></span>
            </Link></li>
          ))}
        </ul>
      ) : <DsChuDe loai={muc} />}
    </div>
  )
}

function DsChuDe({ loai }: { loai: 'truong-phai' | 'ky-thuat' }) {
  const ds = loai === 'truong-phai'
    ? Object.entries(truongPhai).sort((a, b) => a[1].nam.tu - b[1].nam.tu).map(([i, p]) => [i, p.ten, p.thoiGian] as const)
    : Object.entries(kyThuat).sort((a, b) => a[1].ten.localeCompare(b[1].ten, 'vi')).map(([i, k]) => [i, k.ten, k.nghiaTen ?? k.dauHieu[0]] as const)
  return (
    <ul className="ds-chu-de">
      {ds.map(([i, ten, phu]) => {
        const t = locTranh({ [loai]: i })[0]
        return <li key={i}><Link to={`/kham-pha/${loai}/${i}`}>
          {t ? <img src={anh(t, 480)} alt="" loading="lazy" /> : <span className="o-trong" />}
          <span><b>{ten}</b><small>{phu}</small></span>
        </Link></li>
      })}
    </ul>
  )
}

const NHAN: Record<KhoaLoc, [string, [string, string][]]> = {
  'truong-phai': ['Trường phái', Object.entries(truongPhai).map(([i, x]) => [i, x.ten])],
  'ky-thuat': ['Kỹ thuật', Object.entries(kyThuat).map(([i, x]) => [i, x.ten])],
  'hoa-si': ['Họa sĩ', Object.entries(hoaSi).map(([i, x]) => [i, x.ten])],
  'thoi-ky': ['Thời kỳ', thoiKy.map((x) => [x.id, x.ten])],
}

/** Bộ lọc nằm trong địa chỉ trang, nên xem một bức rồi quay lại vẫn còn nguyên. */
function LocTranh() {
  const [q, datQ] = useSearchParams()
  const [d] = useDuLieu()
  const b: BoLoc = Object.fromEntries(LOC.flatMap((k) => (q.get(k) ? [[k, q.get(k)]] : [])))
  const ds = locTranh(b), td = theoId(d?.tienDo ?? [])
  const doi = (moi: BoLoc) => datQ(Object.fromEntries(Object.entries(moi).filter(([, v]) => v)) as Record<string, string>, { replace: true, preventScrollReset: true })
  return (
    <>
      <div className="bo-loc" role="group" aria-label="Lọc tranh">
        {LOC.map((k) => {
          const [ten, chon] = NHAN[k]
          return <label key={k}><span>{ten}</span>
            <select value={b[k] ?? ''} onChange={(e) => doi({ ...b, [k]: e.target.value })}>
              <option value="">Tất cả</option>
              {/* Lựa chọn không còn bức nào thì mờ đi, để không lọc ra trang trống. */}
              {chon.filter(([i]) => locTranh({ [k]: i }).length).map(([i, t]) => <option key={i} value={i} disabled={i !== b[k] && !locTranh({ ...b, [k]: i }).length}>{t}</option>)}
            </select>
          </label>
        })}
      </div>
      <div className="dong-loc">
        <p role="status">{ds.length ? `${ds.length} bức` : 'Không có bức nào khớp cả các điều kiện này.'}</p>
        {Object.keys(b).length > 0 && <button className="nut-phu" onClick={() => doi({})}>Bỏ lọc</button>}
      </div>
      <LuoiTranh ds={ds} them={(i) => (td[i]?.xongLuc ? ' · đã học' : '')} />
    </>
  )
}

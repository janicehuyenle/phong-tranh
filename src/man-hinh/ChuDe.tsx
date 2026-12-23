import type { ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { useDuLieu } from '../luu-tru/db.ts'
import { NutLui } from '../NutLui.tsx'
import { anh, hoaSi, kyThuat, luyenMat, soSanh, tacPham, tiLe, truongPhai } from '../noi-dung/index.ts'
import { laTranhLa, locTranh, minhHoa, soSanhCua } from '../noi-dung/loc.ts'
import { TrinhXem } from '../trinh-xem/TrinhXem.tsx'
import { KhongThay, useTen } from './Phu.tsx'
import { Cat, LuoiDang } from './Tranh.tsx'

function Khung({ ten, phu, bia, ve, children }: { ten: string; phu?: string; bia?: ReactNode; ve: string; children: ReactNode }) {
  useTen(ten)
  return (
    <article className="dem chu-de">
      <div className="tuong dau-trang"><NutLui ve={`/kham-pha?muc=${ve}`} /></div>
      <header>{bia}<div className="cot"><h1>{ten}</h1>{phu && <p className="mo-nhat">{phu}</p>}</div></header>
      <div className="cot than">{children}</div>
    </article>
  )
}

const Nguon = ({ ds }: { ds: { id: string; ten: string; url: string }[] }) => (
  <section aria-labelledby="ng"><h2 id="ng">Nguồn</h2>
    <ul className="nguon">{ds.map((n) => <li key={n.id}><a href={n.url} target="_blank" rel="noreferrer">{n.ten}</a></li>)}</ul>
  </section>
)

const DauHieu = ({ ds }: { ds: string[] }) => <section aria-labelledby="dh"><h2 id="dh">Nhận ra nhờ</h2><ul>{ds.map((x) => <li key={x}>{x}</li>)}</ul></section>

export function TrangTruongPhai() {
  const { id = '' } = useParams()
  return truongPhai[id] ? <TruongPhai key={id} id={id} /> : <KhongThay />
}

function TruongPhai({ id }: { id: string }) {
  const p = truongPhai[id], tranh = locTranh({ 'truong-phai': id }), nham = soSanhCua(id), m = minhHoa('truong-phai', id)
  const kt = [...new Set(tranh.flatMap((i) => tacPham[i].kyThuat))]
  const [d] = useDuLieu()
  // Chỉ hiện tranh lạ đã gặp khi ôn, để những bức còn lại vẫn là tranh lạ.
  const la = [...new Set((d?.lanOn ?? []).map((l) => l.tranh))].filter((i): i is string => !!i && luyenMat[i]?.truongPhai === id)
  const [q] = useSearchParams(), di = useNavigate(), noi = useLocation(), xem = q.get('xem')
  return (
    <Khung ten={p.ten} phu={p.thoiGian} bia={m && <Cat {...m} khung={1.5} rong="min(100vw, 680px)" />} ve="truong-phai">
      <p className="mo-dau">{p.giaiThich}</p>
      <DauHieu ds={p.dauHieu} />
      <section aria-labelledby="vd"><h2 id="vd">Tranh ví dụ</h2>
        {tranh.length ? <LuoiDang ds={tranh} /> : <p className="mo-nhat">Chưa có bài học nào thuộc trường phái này.</p>}
      </section>
      {la.length > 0 && (
        <section aria-labelledby="tl"><h2 id="tl">Tranh lạ bạn đã gặp</h2>
          <ul className="luoi">{la.map((i) => (
            <li key={i}><button onClick={() => di({ search: `?xem=${i}` }, { preventScrollReset: true, state: { tuBai: true } })}>
              <img src={anh(i, 480)} alt="" loading="lazy" width="480" height="480" />
              <b>{luyenMat[i].ten}</b><span className="mo-nhat">{luyenMat[i].tacGia}, {luyenMat[i].nam}</span>
            </button></li>
          ))}</ul>
        </section>
      )}
      {kt.length > 0 && (
        <section aria-labelledby="kt"><h2 id="kt">Kỹ thuật trong các tranh này</h2>
          <ul className="ds-link">{kt.map((k) => <li key={k}><Link to={`/kham-pha/ky-thuat/${k}`}>{kyThuat[k].ten}</Link></li>)}</ul>
        </section>
      )}
      {nham.length > 0 && (
        <section aria-labelledby="dn"><h2 id="dn">Dễ nhầm với</h2>
          <ul className="ds-link">{nham.map((i) => <li key={i}><Link to={`/kham-pha/so-sanh/${i}`}>{truongPhai[soSanh[i].haiBen.find((x) => x !== id)!].ten}</Link></li>)}</ul>
        </section>
      )}
      <Nguon ds={p.nguon} />
      {laTranhLa(xem) && <TrinhXem id={xem} coBanLon={false} chon={-1} doiChon={() => {}} t={{ ...luyenMat[xem], chiTiet: [], xemDenTrang: false }}
        dong={() => (noi.state?.tuBai ? di(-1) : di({ search: '' }, { replace: true, preventScrollReset: true }))} />}
    </Khung>
  )
}

export function TrangKyThuat() {
  const { id = '' } = useParams(), k = kyThuat[id]
  if (!k) return <KhongThay />
  const tranh = locTranh({ 'ky-thuat': id }), m = minhHoa('ky-thuat', id)
  return (
    <Khung key={id} ten={k.ten} phu={k.nghiaTen} bia={m && <Cat {...m} khung={1.5} rong="min(100vw, 680px)" />} ve="ky-thuat">
      <p className="mo-dau">{k.giaiThich}</p>
      <DauHieu ds={k.dauHieu} />
      <section aria-labelledby="vd"><h2 id="vd">Tìm trong tranh</h2>
        {tranh.length ? <ul className="vi-du">{tranh.map((i) => (
          <li key={i}><Link to={`/tranh/${i}`}>
            <img src={anh(i, 960)} alt="" loading="lazy" style={{ '--r': tiLe[i] } as React.CSSProperties} />
            <b>{tacPham[i].ten}</b><span className="mo-nhat">{hoaSi[tacPham[i].hoaSi].ten}</span>
          </Link><p>{tacPham[i].kyThuatTrongTranh[id]}</p></li>
        ))}</ul> : <p className="mo-nhat">Chưa có bài học nào dùng kỹ thuật này.</p>}
      </section>
      <Nguon ds={k.nguon} />
    </Khung>
  )
}

export function TrangSoSanh() {
  const { id = '' } = useParams(), s = soSanh[id]
  if (!s) return <KhongThay />
  const [a, b] = s.haiBen.map((i) => truongPhai[i])
  return (
    <Khung key={id} ten={`${a.ten} và ${b.ten}`} ve="so-sanh">
      <p>{s.viSaoNham}</p>
      <section aria-labelledby="kn"><h2 id="kn">Khác nhau ở đâu</h2>
        <table className="bang-so">
          <thead>
            <tr>{s.tranh.map((t) => <td key={t}><Link to={`/tranh/${t}`} aria-label={`Xem bài ${tacPham[t].ten}`}><img src={anh(t, 480)} alt="" /></Link></td>)}</tr>
            <tr>{s.haiBen.map((p) => <th key={p} scope="col"><Link to={`/kham-pha/truong-phai/${p}`}>{truongPhai[p].ten}</Link></th>)}</tr>
          </thead>
          {s.tieuChi.map((c) => (
            <tbody key={c.ten}>
              <tr><th colSpan={2} scope="rowgroup">{c.ten}</th></tr>
              <tr><td>{c.trai}</td><td>{c.phai}</td></tr>
            </tbody>
          ))}
        </table>
      </section>
      <section aria-labelledby="meo"><h2 id="meo">Mẹo phân biệt</h2><p>{s.meo}</p></section>
      <Nguon ds={s.nguon} />
    </Khung>
  )
}

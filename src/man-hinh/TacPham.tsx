import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { Hinh } from '../Hinh.tsx'
import { datYeuThich, ghiGhiChu, ghiTienDo, useDuLieu } from '../luu-tru/db.ts'
import { NutLui } from '../NutLui.tsx'
import { anh, hoaSi, kyThuat, loTrinh, srcSet, tacPham, tiLe, truongPhai } from '../noi-dung/index.ts'
import { namCua } from '../noi-dung/loc.ts'
import type { Doan, TacPham as Kieu } from '../noi-dung/schema.ts'
import { catO } from '../trinh-xem/phep-tinh.ts'
import { TrinhXem } from '../trinh-xem/TrinhXem.tsx'
import { KhongThay } from './Phu.tsx'

export const NHAN = { 'du-kien': '', 'dien-giai': 'Cách diễn giải', 'giai-thoai': 'Giai thoại' }

export function TrangTacPham() {
  const { id = '' } = useParams()
  return tacPham[id] ? <Trang key={id} id={id} t={tacPham[id]} /> : <KhongThay />
}

function Trang({ id, t }: { id: string; t: Kieu }) {
  const [d] = useDuLieu()
  const [vuaMo, datMo] = useState(false), [thichMoi, datThich] = useState<boolean>()
  const mo = vuaMo || (d && !!d.tienDo.find((x) => x.id === id)?.moLuc) // undefined: đang đọc tiến độ
  const thich = thichMoi ?? !!d?.yeuThich.some((x) => x.id === id)
  const [q] = useSearchParams()
  const di = useNavigate(), noi = useLocation()
  const dau = useRef<HTMLHeadingElement>(null)
  const h = hoaSi[t.hoaSi], tp = truongPhai[t.truongPhai]

  useEffect(() => { document.title = `${t.ten} · Phòng tranh` }, [t])

  const doiThich = () => { datThich(!thich); datYeuThich(id, !thich).catch(() => datThich(thich)) }
  const toiGhiChu = () => {
    const o = document.getElementById('o-ghi-chu')
    o?.focus({ preventScroll: true })
    o?.scrollIntoView({ block: 'center' })
  }

  // Trình xem nằm trong địa chỉ trang, nên vuốt lùi trên điện thoại sẽ đóng nó thay vì rời bài.
  const xem = q.get('xem'), chon = xem === null ? null : t.chiTiet.findIndex((c) => c.id === xem)
  const moXem = (i: number, thay = false) =>
    di({ search: `?xem=${t.chiTiet[i]?.id ?? 'toan-canh'}` }, { replace: thay, preventScrollReset: true, state: thay ? noi.state : { tuBai: true } })
  const dongXem = () => (noi.state?.tuBai ? di(-1) : di({ search: '' }, { replace: true, preventScrollReset: true }))

  const moLoiGiai = () => {
    datMo(true)
    ghiTienDo(id, { moLuc: Date.now() }).catch(() => {})
    requestAnimationFrame(() => { dau.current?.focus({ preventScroll: true }); dau.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }) })
  }
  const sau = tacPham[loTrinh[loTrinh.indexOf(id) + 1]]

  return (
    <article style={{ '--tuong': t.mauTuong } as React.CSSProperties}>
      <div className="tuong dau-trang">
        <NutLui ve="/" />
        <button className="nut-tron" disabled={!d} onClick={doiThich} aria-pressed={thich} aria-label="Yêu thích"><Hinh ten="tim" day={thich} /></button>
        <button className="nut-tron" disabled={!d} onClick={toiGhiChu} aria-label="Viết ghi chú"><Hinh ten="but" /></button>
      </div>
      <header className="tuong">
        <button className="tranh" onClick={() => moXem(-1)} aria-label={`Phóng to tranh ${t.ten}`} style={{ '--r': tiLe[id] } as React.CSSProperties}>
          <img src={anh(id, 960)} srcSet={srcSet(id)} sizes="(min-width: 760px) 720px, 100vw" alt={t.anh.moTa} fetchPriority="high" />
        </button>
        <div className="cot">
          <h1>{t.ten}</h1>
          {t.tenGoc !== t.ten && <p className="phu"><span lang={t.ngonNguGoc}>{t.tenGoc}</span></p>}
          <p>{h.ten}, {t.nam.hienThi}</p>
        </div>
      </header>

      <div className="cot than">
        <section className="quan-sat" aria-labelledby="qs">
          <h2 id="qs">Nhìn trước đã</h2>
          <p className="mo-nhat">Dành nửa phút ngắm tranh. Chưa cần đúng hay sai.</p>
          <ol>
            {t.quanSat.map((c) => (
              <li key={c.hoi}><p>{c.hoi}</p><details><summary>Gợi ý</summary><p>{c.goiY}</p></details></li>
            ))}
          </ol>
          {mo === false && (
            <div className="hang-nut">
              <button className="nut" onClick={moLoiGiai}>Xem lời giải</button>
              <button className="nut-phu" onClick={moLoiGiai}>Bỏ qua</button>
            </div>
          )}
        </section>

        {mo && <>
          <section aria-labelledby="ct">
            <h2 id="ct" ref={dau} tabIndex={-1}>Nhìn thật gần</h2>
            <ul className="chi-tiet">
              {t.chiTiet.map((c, i) => (
                <li key={c.id}><button onClick={() => moXem(i)}>
                  <span className="o" style={{ backgroundImage: `url(${anh(id, 960)})`, ...catO(c, tiLe[id], 1) }} />
                  <span><b>{c.ten}</b><small>Chạm để phóng to</small></span>
                </button></li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="cc">
            <h2 id="cc">Câu chuyện</h2>
            <p className="mo-dau">{t.cauMoDau}</p>
            <CacDoan ds={t.cauChuyen} />
          </section>

          <section aria-labelledby="yn">
            <h2 id="yn">Ý nghĩa và biểu tượng</h2>
            <CacDoan ds={t.yNghia} />
          </section>

          <section aria-labelledby="kt">
            <h2 id="kt">Kỹ thuật</h2>
            {t.kyThuat.map((k) => (
              <div className="ky-thuat" key={k}>
                <h3><Link className="link-tieu-de" to={`/kham-pha/ky-thuat/${k}`}>{kyThuat[k].ten}</Link></h3>
                {kyThuat[k].nghiaTen && <p className="mo-nhat">{kyThuat[k].nghiaTen}</p>}
                <p>{kyThuat[k].giaiThich}</p>
                <p><b>Trong bức này:</b> {t.kyThuatTrongTranh[k]}</p>
              </div>
            ))}
            <h3><Link className="link-tieu-de" to={`/kham-pha/truong-phai/${t.truongPhai}`}>Trường phái: {tp.ten}</Link></h3>
            <p className="mo-nhat">{tp.thoiGian}</p>
            <p>{tp.giaiThich}</p>
            <p><b>Nhận ra nhờ:</b></p>
            <ul>{tp.dauHieu.map((d) => <li key={d}>{d}</li>)}</ul>
          </section>

          <section aria-labelledby="hs">
            <h2 id="hs">{h.ten}</h2>
            <p className="mo-nhat">{namCua(h)}{h.sinhTai && `, sinh tại ${h.sinhTai}`}</p>
            <CacDoan ds={h.tieuSu} />
          </section>

          <CauHoiNhanh id={id} c={t.cauHoiNhanh} />
        </>}

        {d && <GhiChu id={id} dau={d.ghiChu.find((g) => g.id === id)?.chu ?? ''} />}

        {mo && <>

          <section aria-labelledby="tt">
            <h2 id="tt">Thông tin và nguồn</h2>
            {t.kichThuoc && <SoVoiNguoi id={id} co={t.kichThuoc} />}
            <dl>
              {t.kichThuoc && <><dt>Kích thước (cao × rộng)</dt><dd>{so(t.kichThuoc.cao)} × {so(t.kichThuoc.rong)} cm</dd></>}
              <dt>Chất liệu</dt><dd>{t.chatLieu}</dd>
              <dt>Đang ở</dt><dd>{t.noiTrungBay}</dd>
              <dt>Nguồn bài viết</dt><dd><ul className="nguon">{t.nguon.map((n) => <li key={n.id}><a href={n.url} target="_blank" rel="noreferrer">{n.ten}</a></li>)}</ul></dd>
              <dt>Nguồn ảnh</dt><dd><a className="link-dong" href={t.anh.nguon} target="_blank" rel="noreferrer">{t.anh.ghiCong}</a> {t.anh.giayPhep === 'CC0' ? 'CC0' : 'Phạm vi công cộng'}</dd>
            </dl>
          </section>
          {sau && <Link className="nut rong" to={`/tranh/${loTrinh[loTrinh.indexOf(id) + 1]}`}>Bức tiếp theo: {sau.ten}</Link>}
        </>}
      </div>
      {chon !== null && <TrinhXem id={id} t={t} chon={chon} doiChon={(i) => moXem(i, true)} dong={dongXem} />}
    </article>
  )
}

function GhiChu({ id, dau }: { id: string; dau: string }) {
  const [chu, datChu] = useState(dau), [tin, datTin] = useState('')
  const luu = (c: string) => {
    datChu(c)
    ghiGhiChu(id, c).then(() => datTin('Đã lưu trên máy này.'), () => datTin('Chưa lưu được. Bộ nhớ có thể đã đầy.'))
  }
  return (
    <section className="ghi-chu" aria-labelledby="gc">
      <h2 id="gc">Ghi chú của bạn</h2>
      <textarea id="o-ghi-chu" aria-labelledby="gc" rows={3} value={chu} onChange={(e) => luu(e.target.value)} placeholder="Điều bạn muốn nhớ về bức này" />
      <p role="status" className="mo-nhat">{tin}</p>
    </section>
  )
}

const so = (n: number) => String(n).replace('.', ',')

export const CacDoan = ({ ds }: { ds: Doan[] }) => ds.map((d) => {
  const nhan = [NHAN[d.loai], d.canKiemTra && 'Cần kiểm tra'].filter(Boolean).join(' · ')
  return <div className="doan" key={d.chu}>{nhan && <span className={`nhan ${d.canKiemTra ? 'can' : ''}`}>{nhan}</span>}<p>{d.chu}</p></div>
})

function CauHoiNhanh({ id, c }: { id: string; c: Kieu['cauHoiNhanh'] }) {
  const [pa] = useState(() => [c.dung, ...c.sai].map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]))
  const [chon, datChon] = useState<string>()
  const traLoi = (p: string) => {
    if (chon) return
    datChon(p)
    ghiTienDo(id, { xongLuc: Date.now(), dungLanDau: p === c.dung }).catch(() => {})
  }
  return (
    <section aria-labelledby="ch">
      <h2 id="ch">Bạn còn nhớ không?</h2>
      <p id="ch-hoi">{c.hoi}</p>
      <div className="phuong-an" role="group" aria-labelledby="ch-hoi">
        {pa.map((p) => {
          const kq = chon && (p === c.dung ? 'dung' : p === chon ? 'sai' : '')
          return <button key={p} className={kq || ''} aria-disabled={!!chon} onClick={() => traLoi(p)}>
            <span>{p}</span>{kq && <b>{kq === 'dung' ? 'Đáp án đúng' : 'Bạn chọn'}</b>}
          </button>
        })}
      </div>
      <p aria-live="polite">{chon && <><b>{chon === c.dung ? 'Đúng rồi.' : 'Chưa đúng.'}</b> {c.giaiThich}</>}</p>
    </section>
  )
}

/** Tranh đặt cạnh người cao 165 cm, đúng tỉ lệ thật. */
function SoVoiNguoi({ id, co: { cao, rong } }: { id: string; co: NonNullable<Kieu['kichThuoc']> }) {
  const H = Math.max(cao, 172), W = 50 + 24 + rong
  return (
    <figure className="so-sanh">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Tranh đặt cạnh một người cao 165 cm. Tranh cao ${so(cao)} cm, rộng ${so(rong)} cm.`}>
        <path transform={`translate(0 ${H - 165})`} fill="currentColor" d="M25 1a11 11 0 1 1 0 22 11 11 0 0 1 0-22zM25 25c12 0 17 6 18 17l3 42c0 5-6 6-7 1l-4-30v104c0 8-9 8-9 0V95h-2v64c0 8-9 8-9 0V55l-4 30c-1 5-7 4-7-1l3-42c1-11 6-17 18-17z" />
        <image href={anh(id, 480)} x="74" y={Math.max(0, Math.min(H - cao, H - 145 - cao / 2))} width={rong} height={cao} preserveAspectRatio="xMidYMid slice" />
      </svg>
      <figcaption className="mo-nhat">Cạnh một người cao 165 cm</figcaption>
    </figure>
  )
}

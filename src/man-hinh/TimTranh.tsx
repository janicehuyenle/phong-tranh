import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useDuLieu } from '../luu-tru/db.ts'
import { anh, hoaSi, srcSet, tacPham, tiLe } from '../noi-dung/index.ts'
import * as kho from '../noi-dung/index.ts'
import { catO } from '../trinh-xem/phep-tinh.ts'
import { chiHuong, taoVan, trung, type Cau, type Diem } from '../tro-choi/tim-tranh.ts'
import { CanhTro } from './PhongTro.tsx'

export function TimTranh() {
  const [d] = useDuLieu()
  useEffect(() => { document.title = 'Tìm trong tranh · Phòng tranh' }, [])
  return d ? <Van daHoc={new Set(d.tienDo.filter((t) => t.xongLuc).map((t) => t.id))} /> : <div className="cot than don" />
}

function Van({ daHoc }: { daHoc: Set<string> }) {
  const [van, datVan] = useState(() => taoVan(kho, daHoc))
  const [batDau, datBatDau] = useState(false)
  const [thay, datThay] = useState<boolean[]>([])
  const [i, datI] = useState(0)
  const len = () => scrollTo(0, 0)

  if (!batDau) return (
    <div className="cot than don">
      <CanhTro den="/tim-trong-tranh" />
      <h1>Tìm trong tranh</h1>
      <p>App nói tên một chi tiết, bạn tìm xem nó nằm ở đâu trong tranh. Chạm vào chỗ đó, nhìn ô phóng to cho chắc, rồi bấm chốt.</p>
      <p>Chốt sai lần đầu, app chỉ hướng để tìm tiếp. Sai lần nữa thì app khoanh chỗ đúng.</p>
      <p className="mo-nhat">Một ván có {van.length} chi tiết, khoảng 4 phút. Trò này không tính vào lịch ôn.{van.some((c) => !daHoc.has(c.tranh)) && ' Bạn mới học ít bức nên sẽ có cả tranh chưa học, cứ nhìn kỹ là tìm được.'}</p>
      <button className="nut" onClick={() => { datBatDau(true); len() }}>Bắt đầu tìm</button>
    </div>
  )
  if (i >= van.length) return <TongKet van={van} thay={thay} lai={() => { datVan(taoVan(kho, daHoc, Math.random, van.map((c) => c.tranh))); datThay([]); datI(0); len() }} />
  return <MotCau key={`${van[i].tranh}:${van[i].chiTiet}`} c={van[i]} so={i + 1} tong={van.length} xong={(t) => datThay([...thay, t])} tiep={() => { datI(i + 1); len() }} />
}

const BUOC: Record<string, [number, number]> = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }
const kep = (v: number) => Math.min(100, Math.max(0, v))

function MotCau({ c, so, tong, xong, tiep }: { c: Cau; so: number; tong: number; xong: (thayNgay: boolean) => void; tiep: () => void }) {
  const [diem, datDiem] = useState<Diem>()
  const [saiRoi, datSaiRoi] = useState(false)
  const [kq, datKq] = useState<string>()
  const [tin, datTin] = useState('')
  const dau = useRef<HTMLHeadingElement>(null), loi = useRef<HTMLDivElement>(null), khung = useRef<HTMLButtonElement>(null)
  const t = tacPham[c.tranh], ct = t.chiTiet[c.chiTiet], r = tiLe[c.tranh]
  useEffect(() => { dau.current?.focus({ preventScroll: true }) }, [])
  useEffect(() => { if (kq) { loi.current?.focus({ preventScroll: true }); loi.current?.scrollIntoView({ block: 'nearest' }) } }, [kq])

  const ketThuc = (chu: string, thayNgay: boolean) => { datKq(chu); datTin(''); xong(thayNgay) }
  const chot = () => {
    if (!diem) return
    const rong = khung.current!.clientWidth
    if (trung(diem, ct, r, rong)) ketThuc(saiRoi ? 'Đúng rồi, tìm ra ở lần thứ hai.' : 'Đúng rồi, thấy ngay lần đầu.', !saiRoi)
    else if (saiRoi) ketThuc('Chưa đúng, không sao. Nó nằm trong ô được khoanh.', false)
    else { datSaiRoi(true); datTin(`Chưa phải. Tìm ${chiHuong(diem, ct, r, rong)} thử xem.`) }
  }

  return (
    <div className="cot than tham-tu">
      <p className="mo-nhat">Chi tiết {so} trên {tong} · {t.ten}</p>
      <h1 ref={dau} tabIndex={-1}>Tìm: {ct.ten}</h1>
      <p role="status" className="tin">{tin}</p>
      <button ref={khung} className="tim-tranh" style={{ '--r': r } as React.CSSProperties} aria-disabled={!!kq}
        aria-label={`${t.anh.moTa} Chạm vào chỗ có chi tiết, hoặc dùng phím mũi tên để dời điểm chọn.`}
        onClick={(e) => {
          if (kq || !e.detail) return
          const o = e.currentTarget.getBoundingClientRect()
          datDiem({ x: kep(((e.clientX - o.left) / o.width) * 100), y: kep(((e.clientY - o.top) / o.height) * 100) })
        }}
        onKeyDown={(e) => {
          const b = BUOC[e.key]
          if (kq || !b) return
          e.preventDefault()
          datDiem(diem ? { x: kep(diem.x + b[0]), y: kep(diem.y + b[1]) } : { x: 50, y: 50 })
        }}>
        <img src={anh(c.tranh, 960)} srcSet={srcSet(c.tranh)} sizes="(min-width: 760px) 640px, 100vw" alt="" draggable={false} />
        {diem && <span className="diem-chon" style={{ left: `${diem.x}%`, top: `${diem.y}%` }} />}
        {kq && <span className="o-dung" style={{ left: `${ct.x}%`, top: `${ct.y}%`, width: `${100 / ct.phong}%` }} />}
      </button>
      {kq ? <>
        <div ref={loi} tabIndex={-1} className="loi-tim"><p><b>{kq}</b></p><p>{ct.loi}</p></div>
        <div className="day-dinh"><button className="nut" onClick={tiep}>{so < tong ? 'Chi tiết tiếp theo' : 'Xem kết quả'}</button></div>
      </> : (
        <div className="day-dinh thanh-tim">
          {diem ? <>
            <span className="kinh-lup" role="img" aria-label="Chỗ bạn vừa chọn, phóng to" style={{ backgroundImage: `url(${anh(c.tranh, 1800)}), url(${anh(c.tranh, 480)})`, ...catO({ ...diem, phong: 4 }, r, 1) }} />
            <button className="nut" onClick={chot}>Chính là chỗ này</button>
          </> : <p>Chạm vào tranh để chọn chỗ.</p>}
          <button className="nut-phu" onClick={() => ketThuc('Nó nằm trong ô được khoanh.', false)}>Chỉ cho tôi</button>
        </div>
      )}
    </div>
  )
}

function TongKet({ van, thay, lai }: { van: Cau[]; thay: boolean[]; lai: () => void }) {
  const h1 = useRef<HTMLHeadingElement>(null)
  useEffect(() => { h1.current?.focus({ preventScroll: true }) }, [])
  const xemLai = [...new Set(van.filter((_, i) => !thay[i]).map((c) => c.tranh))]
  return (
    <div className="cot than don">
      <h1 ref={h1} tabIndex={-1}>Thấy ngay {thay.filter(Boolean).length} trên {van.length}</h1>
      {xemLai.length ? <>
        <p>Những bức có chi tiết bạn chưa thấy ngay, nên xem lại:</p>
        <ul className="ket-an">
          {xemLai.map((id) => <li key={id}><Link to={`/tranh/${id}`}>
            <img src={anh(id, 480)} alt="" width="64" height="64" /><span><b>{tacPham[id].ten}</b><span className="mo-nhat">{hoaSi[tacPham[id].hoaSi].ten}</span></span>
          </Link></li>)}
        </ul>
      </> : <p>Bạn tìm ra mọi chi tiết ngay lần đầu.</p>}
      <div className="hang-nut">
        <button className="nut" onClick={lai}>Chơi ván nữa</button>
        <Link className="nut vien-den" to="/">Về Hôm nay</Link>
      </div>
    </div>
  )
}

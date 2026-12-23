import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useDuLieu } from '../luu-tru/db.ts'
import { anh, hoaSi, srcSet, tacPham, tiLe } from '../noi-dung/index.ts'
import * as kho from '../noi-dung/index.ts'
import { catO } from '../trinh-xem/phep-tinh.ts'
import { CHE, SO_VU, taoVan, tinhDiem, type ManhMoi, type VuAn } from '../tro-choi/tham-tu.ts'
import { CanhTro } from './PhongTro.tsx'
import { O } from './PhuongAn.tsx'
import { CacDoan, NHAN } from './TacPham.tsx'

export function ThamTu() {
  const [d] = useDuLieu()
  useEffect(() => { document.title = 'Thám tử tranh · Phòng tranh' }, [])
  return d ? <Van daHoc={new Set(d.tienDo.filter((t) => t.xongLuc).map((t) => t.id))} /> : <div className="cot than don" />
}

function Van({ daHoc }: { daHoc: Set<string> }) {
  const [van, datVan] = useState(() => taoVan(kho, daHoc))
  const [batDau, datBatDau] = useState(false)
  const [diem, datDiem] = useState<number[]>([])
  const [i, datI] = useState(0)
  const len = () => scrollTo(0, 0)

  if (!batDau) return (
    <div className="cot than don">
      <CanhTro den="/tham-tu" />
      <h1>Thám tử tranh</h1>
      <p>Mỗi vụ án có sáu bức tranh bị tình nghi. Đọc manh mối và tìm đúng bức được nhắc tới. Tên tranh và tên họa sĩ đã bị bôi đen.</p>
      <p>Có năm manh mối, mở dần từng cái. Phá án càng sớm càng nhiều điểm, cao nhất là 5. Đoán sai thì mất một điểm.</p>
      <p className="mo-nhat">Một ván có {SO_VU} vụ, khoảng 5 phút. Trò này không tính vào lịch ôn.{daHoc.size < SO_VU && ' Bạn mới học ít bức nên sẽ có cả tranh chưa học, cứ nhìn tranh và suy luận.'}</p>
      <button className="nut" onClick={() => { datBatDau(true); len() }}>Bắt đầu điều tra</button>
    </div>
  )
  if (i >= van.length) return <TongKet van={van} diem={diem} lai={() => { datVan(taoVan(kho, daHoc, Math.random, van.map((v) => v.tranh))); datDiem([]); datI(0); len() }} />
  return <Vu key={van[i].tranh} v={van[i]} so={i + 1} xong={(n) => datDiem([...diem, n])} tiep={() => { datI(i + 1); len() }} />
}

function Vu({ v, so, xong, tiep }: { v: VuAn; so: number; xong: (diem: number) => void; tiep: () => void }) {
  const [mo, datMo] = useState(1)
  const [loai, datLoai] = useState<string[]>([])
  const [saiCuoi, datSaiCuoi] = useState(0)
  const [chon, datChon] = useState<string>()
  const [diem, datDiem] = useState<number>()
  const [tin, datTin] = useState('')
  const dau = useRef<HTMLHeadingElement>(null), kq = useRef<HTMLHeadingElement>(null)
  const t = tacPham[v.tranh], h = hoaSi[t.hoaSi], het = mo >= v.manhMoi.length
  useEffect(() => { dau.current?.focus({ preventScroll: true }) }, [])
  useEffect(() => { if (diem) { scrollTo(0, 0); kq.current?.focus({ preventScroll: true }) } }, [diem])

  const doan = () => {
    if (!chon) return
    if (chon === v.tranh) {
      const n = tinhDiem(mo, saiCuoi)
      datDiem(n); xong(n)
      return
    }
    datLoai([...loai, chon]); datChon(undefined)
    if (het) { datSaiCuoi(saiCuoi + 1); datTin(`Không phải “${tacPham[chon].ten}”.`) }
    else { datMo(mo + 1); datTin(`Không phải “${tacPham[chon].ten}”. Một manh mối mới vừa mở.`) }
  }

  if (diem) return (
    <div className="cot than tham-tu">
      <p className="mo-nhat">Vụ {so} trên {SO_VU}</p>
      <h1 ref={kq} tabIndex={-1}>Phá án rồi, được {diem} điểm</h1>
      <img className="tranh-giai" src={anh(v.tranh, 960)} srcSet={srcSet(v.tranh)} sizes="(min-width: 760px) 600px, 100vw" alt={t.anh.moTa} style={{ '--r': tiLe[v.tranh] } as React.CSSProperties} />
      <h2>{t.ten}</h2>
      <p className="mo-nhat">{h.ten}, {t.nam.hienThi}</p>
      <p className="mo-dau">{t.cauMoDau}</p>
      <CacDoan ds={v.doan} />
      <Link className="link-dong" to={`/tranh/${v.tranh}`}>{v.daHoc ? 'Xem lại bài học' : 'Bạn chưa học bức này, vào học'}</Link>
      <div className="day-dinh"><button className="nut" onClick={tiep}>{so < SO_VU ? 'Vụ tiếp theo' : 'Xem kết quả'}</button></div>
    </div>
  )

  return (
    <div className="cot than tham-tu">
      <p className="mo-nhat">Vụ {so} trên {SO_VU} · Phá án lúc này được {tinhDiem(mo, saiCuoi)} điểm</p>
      <h1 ref={dau} tabIndex={-1}>Bức nào được nhắc tới?</h1>
      <ol className="ho-so" aria-live="polite">
        {v.manhMoi.slice(0, mo).map((m) => <Moi key={m.ten} m={m} tranh={v.tranh} />)}
      </ol>
      {!het && <button className="nut vien-den" onClick={() => { datMo(mo + 1); datTin('') }}>Mở thêm manh mối, bớt 1 điểm</button>}
      <p role="status" className="tin">{tin}</p>
      <h2 id="np">Nghi phạm</h2>
      <p className="mo-nhat">Chạm vào một bức để nhìn kỹ hơn.</p>
      <div className="nghi-pham bang-anh" role="group" aria-labelledby="np">
        {v.nghiPham.map((i) => {
          const bo = loai.includes(i)
          return <button key={i} aria-pressed={chon === i} aria-disabled={bo} onClick={() => { if (!bo) datChon(chon === i ? undefined : i) }}>
            <O tranh={i} />{bo && <span>Đã loại</span>}
          </button>
        })}
      </div>
      {chon && <>
        <img className="tranh-giai" src={anh(chon, 480)} srcSet={srcSet(chon)} sizes="(min-width: 760px) 600px, 100vw" alt="" style={{ '--r': tiLe[chon] } as React.CSSProperties} />
        <div className="day-dinh"><button className="nut" onClick={doan}>Chính là bức này</button></div>
      </>}
    </div>
  )
}

function Moi({ m, tranh }: { m: ManhMoi; tranh: string }) {
  if ('chiTiet' in m) {
    // Bức chưa học có thể chưa có ảnh lớn khi mất mạng; lớp dưới là ảnh nhỏ luôn có sẵn.
    const nen = `url(${anh(tranh, 1800)}), url(${anh(tranh, 480)})`
    return <li><b>{m.ten}</b><span className="o-anh" role="img" aria-label="Một chi tiết được phóng to từ bức tranh cần tìm" style={{ backgroundImage: nen, ...catO(tacPham[tranh].chiTiet[m.chiTiet], tiLe[tranh], 1) }} /></li>
  }
  const nhan = m.loai && NHAN[m.loai]
  return (
    <li><b>{m.ten}</b>{nhan && <span className="nhan">{nhan}</span>}
      <p>{m.chu.split(CHE).flatMap((x, i) => (i ? [<span key={i} className="boi-den" role="img" aria-label="đã bôi đen" />, x] : [x]))}</p>
    </li>
  )
}

function TongKet({ van, diem, lai }: { van: VuAn[]; diem: number[]; lai: () => void }) {
  const tong = diem.reduce((a, b) => a + b, 0), toiDa = van.length * 5
  const h1 = useRef<HTMLHeadingElement>(null)
  useEffect(() => { h1.current?.focus({ preventScroll: true }) }, [])
  return (
    <div className="cot than don">
      <h1 ref={h1} tabIndex={-1}>{tong} trên {toiDa} điểm</h1>
      <p>{tong >= toiDa * 0.8 ? 'Thám tử lão luyện. Bạn nhận ra tranh chỉ từ vài dòng hồ sơ.' : tong >= toiDa * 0.5 ? 'Thám tử vững tay. Đọc lại các bức điểm thấp để lần sau phá án sớm hơn.' : 'Khép được cả năm vụ. Đọc lại câu chuyện của các bức dưới đây rồi thử ván nữa.'}</p>
      <ul className="ket-an">
        {van.map((v, i) => <li key={v.tranh}><Link to={`/tranh/${v.tranh}`}>
          <img src={anh(v.tranh, 480)} alt="" width="64" height="64" /><span><b>{tacPham[v.tranh].ten}</b><span className="mo-nhat">{diem[i]} điểm</span></span>
        </Link></li>)}
      </ul>
      <div className="hang-nut">
        <button className="nut" onClick={lai}>Chơi ván nữa</button>
        <Link className="nut vien-den" to="/">Về Hôm nay</Link>
      </div>
    </div>
  )
}

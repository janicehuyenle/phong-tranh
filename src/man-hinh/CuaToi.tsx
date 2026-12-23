import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { docTatCa, thayTatCa, useDuLieu } from '../luu-tru/db.ts'
import type { TatCa } from '../luu-tru/kieu.ts'
import { docSaoLuu, taoSaoLuu } from '../luu-tru/sao-luu.ts'
import { hoaSi, loTrinh, tacPham, tiLe } from '../noi-dung/index.ts'
import { giuAnh, tinhTrang, type TinhTrang } from '../ngoai-tuyen/giu-anh.ts'
import { BucTuong } from './BucTuong.tsx'
import { BaNgonDen, ConMat, CuaThoiKy } from './DemBaoTang.tsx'
import { useTen } from './Phu.tsx'
import { Cat } from './Tranh.tsx'

const soBuc = (d: TatCa) => d.tienDo.filter((t) => t.xongLuc && tacPham[t.id]).length

export function CuaToi() {
  const [d, tai] = useDuLieu()
  useTen('Của tôi')
  if (!d) return <div className="dem" />

  const n = soBuc(d)
  const thich = [...d.yeuThich].sort((a, b) => b.luc - a.luc).map((y) => y.id).filter((i) => tacPham[i])
  const ghiChu = d.ghiChu.filter((g) => tacPham[g.id]).sort((a, b) => b.suaLuc - a.suaLuc)

  return (
    <div className="dem kham-pha cua-toi">
      <div className="cot">
        <h1>{n ? `${n} bức trên tường` : 'Bức tường còn trống'}</h1>
        <p className="mo-nhat">{!n ? 'Học xong bức nào, bức ấy được treo lên đây.' : n < loTrinh.length ? 'Kéo ngang để xem, chạm vào một bức để đọc nhãn.' : 'Bạn đã học hết các bài đang có. Kéo ngang để xem lại.'}</p>
      </div>
      <BucTuong d={d} />
      <div className="cot">
        <BaNgonDen d={d} />
        <CuaThoiKy d={d} />
        <ConMat d={d} />
        <section aria-labelledby="yt">
          <h2 id="yt">Yêu thích</h2>
          {thich.length ? <ul className="hang-treo">{thich.map((i) => {
            const r = Math.min(1.7, Math.max(0.62, tiLe[i])), w = Math.round(r * 184)
            return <li key={i} style={{ width: w }}><Link to={`/tranh/${i}`}>
              <Cat id={i} khung={r} rong={`${w}px`} />
              <b>{tacPham[i].ten}</b><span className="mo-nhat">{hoaSi[tacPham[i].hoaSi].ten}</span>
            </Link></li>
          })}</ul> : <p className="mo-nhat">Chạm hình trái tim ở đầu bài học để giữ bức tranh ở đây.</p>}
        </section>
        <section aria-labelledby="gc">
          <h2 id="gc">Ghi chú</h2>
          {ghiChu.length ? <ul className="so-tay">{ghiChu.map((g) => <li key={g.id}>
            <Link to={`/tranh/${g.id}`}><Cat id={g.id} khung={1} rong="64px" /><b>{tacPham[g.id].ten}</b></Link>
            <p>{g.chu}</p>
          </li>)}</ul> : <p className="mo-nhat">Chạm hình cây bút ở đầu bài học để viết ghi chú.</p>}
        </section>
        <section className="cai-dat" aria-label="Sao lưu và cài đặt">
          <SaoLuu d={d} xong={tai} />
          <MatMang />
          <ChonNen />
        </section>
      </div>
    </div>
  )
}

/** Một mục cài đặt, gập lại cho gọn. */
const Muc = ({ ten, tom, children }: { ten: string; tom: string; children: ReactNode }) => (
  <details><summary><h2>{ten}</h2><span className="mo-nhat">{tom}</span></summary><div>{children}</div></details>
)

const ngay = (x: string | number) => new Date(x).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric' })
const tomTat = (d: TatCa) => `${soBuc(d)} bức đã học, ${d.lanOn.length} câu đã ôn, ${d.yeuThich.length} yêu thích, ${d.ghiChu.length} ghi chú`

function SaoLuu({ d, xong }: { d: TatCa; xong: () => Promise<void> }) {
  const [tin, datTin] = useState('')
  const [cho, datCho] = useState<ReturnType<typeof docSaoLuu>>()
  const o = useRef<HTMLInputElement>(null)

  const xuat = async () => {
    datTin('')
    try {
      // Đọc lại từ kho để file luôn mới nhất, và để báo lỗi thay vì xuất ra file rỗng.
      const ten = `phong-tranh-${new Date().toLocaleDateString('sv-SE')}.json`
      const f = new File([taoSaoLuu(await docTatCa())], ten, { type: 'application/json' })
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) {
        await navigator.share({ files: [f] })
      } else {
        const u = URL.createObjectURL(f), a = document.createElement('a')
        a.href = u; a.download = ten; a.click()
        setTimeout(() => URL.revokeObjectURL(u), 60_000)
      }
      datTin('Đã xuất file sao lưu.')
    } catch (e) {
      if ((e as Error).name !== 'AbortError') datTin('Chưa xuất được. Hãy thử lại.')
    }
  }
  const chonFile = async (f?: File) => {
    datTin(''); datCho(undefined)
    if (!f) return
    try { datCho(docSaoLuu(await f.text())) } catch (e) { datTin((e as Error).message) }
  }
  const nhap = async () => {
    try { await thayTatCa(cho!.duLieu); await xong(); datTin('Đã khôi phục từ bản sao lưu.') }
    catch { datTin('Chưa nhập được. Dữ liệu cũ vẫn còn nguyên.') }
    datCho(undefined)
  }
  return (
    <Muc ten="Sao lưu" tom="xuất, nhập file">
      <p>Mọi thứ bạn học chỉ nằm trên máy này. Thỉnh thoảng hãy xuất một file và cất vào ứng dụng Tệp hoặc iCloud.</p>
      <div className="hang-nut">
        <button className="nut" onClick={xuat}>Xuất file</button>
        <button className="nut-phu vien" onClick={() => o.current!.click()}>Nhập file</button>
        <input ref={o} type="file" accept="application/json,.json" hidden aria-label="Chọn file sao lưu" onChange={(e) => { void chonFile(e.target.files?.[0]); e.target.value = '' }} />
      </div>
      {cho && (
        <div className="xac-nhan" role="group" aria-label="Xác nhận nhập file">
          <p><b>Bản sao lưu ngày {ngay(cho.xuatLuc)}:</b> {tomTat(cho.duLieu)}.</p>
          <p><b>Máy này đang có:</b> {tomTat(d)}.</p>
          <p>Nhập file sẽ thay toàn bộ dữ liệu trên máy này và không hoàn tác được.</p>
          <div className="hang-nut">
            <button className="nut" onClick={nhap}>Thay dữ liệu</button>
            <button className="nut-phu" onClick={() => datCho(undefined)}>Hủy</button>
          </div>
        </div>
      )}
      <p role="status" className="tin">{tin}</p>
    </Muc>
  )
}

const mb = (b: number) => `${(b / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: b < 1e7 ? 1 : 0 })} MB`

function MatMang() {
  const [t, dat] = useState<TinhTrang>()
  useEffect(() => {
    let con = true
    const tinh = () => tinhTrang().then((x) => { if (con) dat(x) }, () => {})
    void tinh()
    void giuAnh().then(tinh)
    navigator.serviceWorker?.ready.then(tinh, () => {})
    return () => { con = false }
  }, [])
  if (!t) return null
  const du = t.app && t.hoc[0] === t.hoc[1] && t.ke[0] === t.ke[1]
  return (
    <Muc ten="Khi mất mạng" tom={du ? 'sẵn sàng' : 'đang tải bài'}>
      <p role="status">{du ? 'Sẵn sàng. Bạn vẫn học và ôn được khi không có mạng.' : 'Đang tải bài về máy. Hãy giữ app mở thêm một lát khi có mạng.'}</p>
      <ul className="bang">
        {t.hoc[1] > 0 && <li><span>Bài đã học</span><span>{t.hoc[0]} trên {t.hoc[1]}</span></li>}
        {t.ke[1] > 0 && <li><span>Bài kế tiếp</span><span>{t.ke[0]} trên {t.ke[1]}</span></li>}
        {t.dungLuong !== undefined && <li><span>Đang chiếm</span><span>{mb(t.dungLuong)}</span></li>}
      </ul>
    </Muc>
  )
}

const NEN = [['', 'Theo máy'], ['sang', 'Sáng'], ['toi', 'Tối']] as const

function ChonNen() {
  const [nen, datNen] = useState(document.documentElement.dataset.nen ?? '')
  const doi = (n: string) => {
    datNen(n)
    if (n) document.documentElement.dataset.nen = n
    else delete document.documentElement.dataset.nen
    try { if (n) localStorage.setItem('phong-tranh:nen', n); else localStorage.removeItem('phong-tranh:nen') } catch { /* máy chặn lưu trữ */ }
  }
  return (
    <Muc ten="Màu nền" tom={NEN.find(([v]) => v === nen)?.[1].toLowerCase() ?? ''}>
      <p>Áp dụng cho bài học, ôn tập và trò chơi. Hôm nay, Khám phá và Của tôi luôn nền tối.</p>
      <div className="chon-nen" role="radiogroup" aria-label="Màu nền">
        {NEN.map(([v, t]) => <label key={v}><input type="radio" name="nen" checked={nen === v} onChange={() => doi(v)} /><span>{t}</span></label>)}
      </div>
    </Muc>
  )
}

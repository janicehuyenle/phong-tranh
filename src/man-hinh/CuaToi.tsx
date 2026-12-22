import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { docTatCa, thayTatCa, useDuLieu } from '../luu-tru/db.ts'
import type { TatCa } from '../luu-tru/kieu.ts'
import { docSaoLuu, taoSaoLuu } from '../luu-tru/sao-luu.ts'
import { loTrinh, luyenMat, tacPham, truongPhai } from '../noi-dung/index.ts'
import { giuAnh, tinhTrang, type TinhTrang } from '../ngoai-tuyen/giu-anh.ts'
import { LuoiTranh } from './HomNay.tsx'

const soBuc = (d: TatCa) => d.tienDo.filter((t) => t.xongLuc && tacPham[t.id]).length

export function CuaToi() {
  const [d, tai] = useDuLieu()
  useEffect(() => { document.title = 'Của tôi · Phòng tranh' }, [])
  if (!d) return <div className="cot than don"><h1>Của tôi</h1></div>

  const thich = [...d.yeuThich].sort((a, b) => b.luc - a.luc).map((y) => y.id).filter((i) => tacPham[i])
  const ghiChu = d.ghiChu.filter((g) => tacPham[g.id]).sort((a, b) => b.suaLuc - a.suaLuc)
  const nhin = Object.entries(truongPhai).map(([id, p]) => {
    const l = d.lanOn.filter((x) => x.tranh && luyenMat[x.tranh]?.truongPhai === id)
    return { id, ten: p.ten, tong: l.length, dung: l.filter((x) => x.dung && x.diem > 1).length }
  }).filter((x) => x.tong)

  return (
    <div className="cot than don-dau">
      <h1>Của tôi</h1>
      <section aria-labelledby="td">
        <h2 id="td">Tiến độ</h2>
        <p>Đã học {soBuc(d)} trên {loTrinh.length} bức. Đã trả lời {d.lanOn.length} câu ôn tập.</p>
        {nhin.length > 0 && <>
          <h3 className="cach">Đoán trường phái qua tranh lạ</h3>
          <ul className="bang">{nhin.map((x) => <li key={x.id}><span>{x.ten}</span><span>đúng {x.dung} trên {x.tong}</span></li>)}</ul>
        </>}
      </section>
      <section aria-labelledby="yt">
        <h2 id="yt">Yêu thích</h2>
        {thich.length ? <LuoiTranh ds={thich} /> : <p className="mo-nhat">Chạm hình trái tim ở đầu bài học để giữ bức tranh ở đây.</p>}
      </section>
      <section aria-labelledby="gc">
        <h2 id="gc">Ghi chú</h2>
        {ghiChu.length ? <ul className="ds-ghi-chu">{ghiChu.map((g) => <li key={g.id}><Link to={`/tranh/${g.id}`}>{tacPham[g.id].ten}</Link><p>{g.chu}</p></li>)}</ul>
          : <p className="mo-nhat">Chạm hình cây bút ở đầu bài học để viết ghi chú.</p>}
      </section>
      <SaoLuu d={d} xong={tai} />
      <MatMang />
      <ChonNen />
    </div>
  )
}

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
    <section aria-labelledby="sl">
      <h2 id="sl">Sao lưu</h2>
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
    </section>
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
    <section aria-labelledby="mm">
      <h2 id="mm">Khi mất mạng</h2>
      <p role="status">{du ? 'Sẵn sàng. Bạn vẫn học và ôn được khi không có mạng.' : 'Đang tải bài về máy. Hãy giữ app mở thêm một lát khi có mạng.'}</p>
      <ul className="bang">
        {t.hoc[1] > 0 && <li><span>Bài đã học</span><span>{t.hoc[0]} trên {t.hoc[1]}</span></li>}
        {t.ke[1] > 0 && <li><span>Bài kế tiếp</span><span>{t.ke[0]} trên {t.ke[1]}</span></li>}
        {t.dungLuong !== undefined && <li><span>Đang chiếm</span><span>{mb(t.dungLuong)}</span></li>}
      </ul>
    </section>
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
    <section aria-labelledby="mn">
      <h2 id="mn">Màu nền</h2>
      <div className="chon-nen" role="radiogroup" aria-labelledby="mn">
        {NEN.map(([v, t]) => <label key={v}><input type="radio" name="nen" checked={nen === v} onChange={() => doi(v)} /><span>{t}</span></label>)}
      </div>
    </section>
  )
}

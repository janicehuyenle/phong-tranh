import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useMoiTienDo } from '../luu-tru/db.ts'
import { loTrinh } from '../noi-dung/index.ts'

const useTen = (t: string) => useEffect(() => { document.title = `${t} · Phòng tranh` }, [t])

export function SapCo({ ten, loi }: { ten: string; loi: string }) {
  useTen(ten)
  return <div className="cot than don"><h1>{ten}</h1><p className="nhan">Sắp có</p><p>{loi}</p><Link className="nut" to="/">Về bài hôm nay</Link></div>
}

export function KhongThay() {
  useTen('Không tìm thấy')
  return <div className="cot than don"><h1>Không tìm thấy trang này</h1><p>Có thể bức tranh đã đổi địa chỉ.</p><Link className="nut" to="/">Về Hôm nay</Link></div>
}

const NEN = [['', 'Theo máy'], ['sang', 'Sáng'], ['toi', 'Tối']] as const

export function CuaToi() {
  useTen('Của tôi')
  const td = useMoiTienDo()
  const [nen, datNen] = useState(document.documentElement.dataset.nen ?? '')
  const doi = (n: string) => {
    datNen(n)
    if (n) document.documentElement.dataset.nen = n
    else delete document.documentElement.dataset.nen
    try { if (n) localStorage.setItem('phong-tranh:nen', n); else localStorage.removeItem('phong-tranh:nen') } catch { /* máy chặn lưu trữ */ }
  }
  return (
    <div className="cot than don">
      <h1>Của tôi</h1>
      <p>Đã học {loTrinh.filter((i) => td?.[i]?.xongLuc).length} trên {loTrinh.length} bức.</p>
      <fieldset className="chon-nen">
        <legend>Màu nền</legend>
        {NEN.map(([v, t]) => <label key={v}><input type="radio" name="nen" checked={nen === v} onChange={() => doi(v)} /><span>{t}</span></label>)}
      </fieldset>
      <p className="nhan">Sắp có</p>
      <p>Tranh yêu thích, ghi chú, xuất và nhập dữ liệu.</p>
    </div>
  )
}

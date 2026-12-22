import { useEffect } from 'react'
import { Link } from 'react-router'

export const useTen = (t: string) => useEffect(() => { document.title = `${t} · Phòng tranh` }, [t])

export function KhongThay() {
  useTen('Không tìm thấy')
  return <div className="cot than don"><h1>Không tìm thấy trang này</h1><p>Có thể bức tranh đã đổi địa chỉ.</p><Link className="nut" to="/">Về Hôm nay</Link></div>
}

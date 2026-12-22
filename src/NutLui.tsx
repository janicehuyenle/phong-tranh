import { useLocation, useNavigate } from 'react-router'
import { Hinh } from './Hinh.tsx'

/** Quay lại trang vừa xem. Nếu mở thẳng từ link thì về trang cho sẵn. */
export function NutLui({ ve }: { ve: string }) {
  const di = useNavigate(), noi = useLocation()
  return <button className="nut-tron" aria-label="Quay lại" onClick={() => (noi.key === 'default' ? di(ve) : di(-1))}><Hinh ten="lui" /></button>
}

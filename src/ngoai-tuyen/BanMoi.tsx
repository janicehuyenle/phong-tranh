import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { registerSW } from 'virtual:pwa-register'

/** Đăng ký chế độ offline, và báo khi có bản mới. */
export function BanMoi() {
  const [co, datCo] = useState(false), [dang, datDang] = useState(false)
  const capNhat = useRef<() => Promise<void>>(undefined)
  const { pathname } = useLocation()

  useEffect(() => {
    let r: ServiceWorkerRegistration | undefined
    capNhat.current = registerSW({ onNeedRefresh: () => datCo(true), onRegisteredSW: (_, x) => { r = x } })
    // App ở màn hình chính thường chỉ ngủ chứ không tắt, nên mỗi lần mở lại thì hỏi xem có bản mới không.
    const hoi = () => { if (!document.hidden && navigator.onLine) r?.update().catch(() => {}) }
    document.addEventListener('visibilitychange', hoi)
    return () => document.removeEventListener('visibilitychange', hoi)
  }, [])

  const bam = () => {
    datDang(true)
    void capNhat.current?.()
    // Bình thường trang tự tải lại ngay. Phòng khi trình duyệt không báo đã đổi bản.
    setTimeout(() => location.reload(), 4000)
  }
  // Chỉ hiện ở trang chính, để không cắt ngang lúc đang học, đang ôn hoặc đang viết ghi chú.
  const hien = co && ['/', '/kham-pha', '/cua-toi'].includes(pathname)
  return <div role="status" className={hien ? 'cho-ban-moi' : undefined}>{hien && <button className="ban-moi" onClick={bam} disabled={dang}>{dang ? 'Đang cập nhật…' : 'Có bản mới, chạm để cập nhật'}</button>}</div>
}

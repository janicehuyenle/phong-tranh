import '@fontsource/alegreya-sans/vietnamese-400.css'
import '@fontsource/alegreya-sans/latin-400.css'
import '@fontsource/alegreya-sans/latin-ext-400.css'
import '@fontsource/alegreya-sans/vietnamese-700.css'
import '@fontsource/alegreya-sans/latin-700.css'
import '@fontsource/alegreya/vietnamese-700.css'
import '@fontsource/alegreya/latin-700.css'
import '@fontsource/alegreya/vietnamese-500.css'
import '@fontsource/alegreya/latin-500.css'
import './kieu.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createHashRouter, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { Hinh } from './Hinh.tsx'
import { TrangKyThuat, TrangSoSanh, TrangTruongPhai } from './man-hinh/ChuDe.tsx'
import { DongThoiGian } from './man-hinh/DongThoiGian.tsx'
import { GhepDoi } from './man-hinh/GhepDoi.tsx'
import { HomNay } from './man-hinh/HomNay.tsx'
import { CuaToi } from './man-hinh/CuaToi.tsx'
import { KhamPha } from './man-hinh/KhamPha.tsx'
import { OnTap } from './man-hinh/OnTap.tsx'
import { BanMoi } from './ngoai-tuyen/BanMoi.tsx'
import { giuAnh } from './ngoai-tuyen/giu-anh.ts'
import { KhongThay } from './man-hinh/Phu.tsx'
import { ThamTu } from './man-hinh/ThamTu.tsx'
import { TimTranh } from './man-hinh/TimTranh.tsx'
import { TrangTacPham } from './man-hinh/TacPham.tsx'

const MUC = [['/', 'hom', 'Hôm nay'], ['/kham-pha', 'kham', 'Khám phá'], ['/on-tap', 'on', 'Ôn tập'], ['/cua-toi', 'toi', 'Của tôi']] as const

const Khung = () => (
  <>
    <main><Outlet /></main>
    <BanMoi />
    <nav className="duoi" aria-label="Chính">
      {MUC.map(([to, h, t]) => <NavLink key={to} to={to} end={to === '/'}><Hinh ten={h} /><span>{t}</span></NavLink>)}
    </nav>
    {/* Trang mở thẳng đều có key "default"; dùng địa chỉ để không lẫn vị trí cuộn của nhau. */}
    <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname + l.search : l.key)} />
  </>
)

const router = createHashRouter([{
  element: <Khung />,
  errorElement: <KhongThay />,
  children: [
    { path: '/', element: <HomNay /> },
    { path: '/tranh/:id', element: <TrangTacPham /> },
    { path: '/kham-pha', element: <KhamPha /> },
    { path: '/kham-pha/truong-phai/:id', element: <TrangTruongPhai /> },
    { path: '/kham-pha/ky-thuat/:id', element: <TrangKyThuat /> },
    { path: '/kham-pha/so-sanh/:id', element: <TrangSoSanh /> },
    { element: <div className="dem phong-choi"><Outlet /></div>, children: [
      { path: '/on-tap', element: <OnTap /> },
      { path: '/tham-tu', element: <ThamTu /> },
      { path: '/ghep-doi', element: <GhepDoi /> },
      { path: '/tim-trong-tranh', element: <TimTranh /> },
      { path: '/dong-thoi-gian', element: <DongThoiGian /> },
    ] },
    { path: '/cua-toi', element: <CuaToi /> },
    { path: '*', element: <KhongThay /> },
  ],
}])

// Xin trình duyệt đừng tự xóa dữ liệu học khi máy gần đầy.
navigator.storage?.persist?.().catch(() => {})

// Tải dần ảnh của các bài cần có khi mất mạng: lúc mở app, khi chuyển trang và khi có mạng lại.
if (import.meta.env.PROD) {
  setTimeout(giuAnh, 3000)
  router.subscribe((s) => { if (s.navigation.state === 'idle') void giuAnh() })
  addEventListener('online', () => void giuAnh())
}

createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={router} /></StrictMode>)

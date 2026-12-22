import { createUseGesture, dragAction, pinchAction, wheelAction } from '@use-gesture/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Hinh } from '../Hinh.tsx'
import { anh, tiLe } from '../noi-dung/index.ts'
import type { TacPham } from '../noi-dung/schema.ts'
import { gioiHan, phongTai, S_MAX, TOAN_CANH, toiChiTiet, vuaKhung, type The } from './phep-tinh.ts'

const useGesture = createUseGesture([dragAction, pinchAction, wheelAction])

interface Props {
  id: string
  t: Pick<TacPham, 'ten' | 'chiTiet' | 'xemDenTrang'> & { anh: { moTa: string } }
  /** Có bản ảnh lớn nhất để phóng sâu không. */
  coBanLon?: boolean
  /** Vị trí chi tiết đang xem, -1 là toàn cảnh. */
  chon: number
  doiChon: (i: number) => void
  dong: () => void
}

export function TrinhXem({ id, t, chon, doiChon, dong, coBanLon = true }: Props) {
  const hop = useRef<HTMLDialogElement>(null)
  const khung = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const the = useRef<The>(TOAN_CANH)
  const chonRef = useRef(chon)
  const daCham = useRef(false) // người xem đã tự kéo hoặc phóng
  const chamTruoc = useRef({ luc: 0, x: 0, y: 0 })
  const [hienChu, datHienChu] = useState(true)
  const [denTrang, datDenTrang] = useState(false)
  const [phongTo, datPhongTo] = useState(false)
  const [src, datSrc] = useState(() => anh(id, 960))
  const banLon = useRef<'chua' | 'dang' | 'xong'>('chua')

  const doKhung = () => {
    const r = khung.current!.getBoundingClientRect(), k = { w: r.width, h: r.height }
    return { r, k, tranh: vuaKhung(k, tiLe[id]) }
  }

  /** Ghi thẳng vào style để ngón tay không phải chờ React vẽ lại. */
  const ve = (m: The, muot: boolean) => {
    the.current = m
    const e = img.current
    if (!e) return
    e.style.transition = muot && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'transform .45s cubic-bezier(.25,.8,.3,1)' : 'none'
    e.style.transform = `translate(-50%,-50%) translate(${m.x}px,${m.y}px) scale(${m.s})`
    datPhongTo(m.s > 1.01)
    const { tranh } = doKhung()
    if (tranh.w * m.s * devicePixelRatio > 1800 && coBanLon && banLon.current === 'chua') taiBanLon()
  }
  const chot = (m: The, muot = true) => { const { k, tranh } = doKhung(); ve(gioiHan(m, k, tranh), muot) }

  const doiAnh = async (co: 1800 | 'lon') => {
    const i = new Image()
    i.src = anh(id, co)
    await i.decode()
    if (img.current) datSrc(i.src)
  }
  const taiBanLon = () => {
    banLon.current = 'dang'
    doiAnh('lon').then(() => { banLon.current = 'xong' }, () => { banLon.current = 'chua' })
  }

  const denChon = (muot: boolean) => {
    const c = t.chiTiet[chonRef.current], { k, tranh } = doKhung()
    ve(c ? toiChiTiet(c, k, tranh) : TOAN_CANH, muot)
  }

  useLayoutEffect(() => {
    const d = hop.current!
    if (!d.open) d.showModal()
    doiAnh(1800).catch(() => {}).finally(() => { if (banLon.current === 'xong') datSrc(anh(id, 'lon')) })
    const cu = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    // Safari trên iPhone có cử chỉ phóng cả trang, phải chặn riêng.
    const chan = (e: Event) => e.preventDefault()
    d.addEventListener('gesturestart', chan)
    d.addEventListener('gesturechange', chan)
    return () => {
      document.documentElement.style.overflow = cu
      d.removeEventListener('gesturestart', chan)
      d.removeEventListener('gesturechange', chan)
      d.close()
    }
  }, [])

  useEffect(() => {
    chonRef.current = chon
    daCham.current = false
    denChon(true)
  }, [chon])

  useEffect(() => {
    const q = new ResizeObserver(() => {
      const { tranh } = doKhung(), e = img.current!
      e.style.width = `${tranh.w}px`
      e.style.height = `${tranh.h}px`
      if (daCham.current) chot(the.current, false)
      else denChon(false)
    })
    q.observe(khung.current!)
    return () => q.disconnect()
  }, [])

  const diem = (x: number, y: number) => { const { r } = doKhung(); return [x - r.left - r.width / 2, y - r.top - r.height / 2] as const }
  const phongTaiDiem = (s: number, px = 0, py = 0) => { daCham.current = true; chot(phongTai(the.current, Math.min(S_MAX, Math.max(1, s)), px, py)) }

  useGesture({
    onDrag: ({ tap, event, xy: [x, y], offset: _o, delta: [dx, dy], velocity: [vx, vy], direction: [hx, hy], last, pinching, cancel }) => {
      if (pinching) return cancel()
      if (tap) {
        const luc = event.timeStamp, cu = chamTruoc.current
        if (luc - cu.luc < 320 && Math.hypot(x - cu.x, y - cu.y) < 40) {
          chamTruoc.current.luc = 0
          const s = the.current.s
          if (s > 1.2) { daCham.current = true; chot(TOAN_CANH) } else phongTaiDiem(3, ...diem(x, y))
        } else chamTruoc.current = { luc, x, y }
        return
      }
      if (the.current.s <= 1.01) return
      daCham.current = true
      const m = the.current
      if (last) chot({ ...m, x: m.x + vx * hx * 160, y: m.y + vy * hy * 160 })
      else chot({ ...m, x: m.x + dx, y: m.y + dy }, false)
    },
    onPinch: ({ origin: [ox, oy], movement: [ms], first, last, memo, delta }) => {
      daCham.current = true
      const [px, py] = diem(ox, oy)
      const g = first || !memo ? { s: the.current.s / (first ? ms : 1), px, py } : memo
      // Theo cả độ phóng lẫn chuyển động của hai ngón; cho quá tay một chút rồi nảy về.
      const keo = { ...the.current, x: the.current.x + (px - g.px), y: the.current.y + (py - g.py) }
      const m = phongTai(keo, Math.min(S_MAX * 1.15, Math.max(0.75, g.s * ms)), px, py)
      if (last) chot(m)
      else if (delta[0] || px !== g.px || py !== g.py) ve(m, false)
      return { s: g.s, px, py }
    },
    onWheel: ({ event, delta: [, dy], ctrlKey }) => {
      if (ctrlKey) return
      event.preventDefault()
      daCham.current = true
      chot(phongTai(the.current, Math.min(S_MAX, Math.max(1, the.current.s * Math.exp(-dy / 400))), ...diem(event.clientX, event.clientY)), false)
    },
  }, {
    target: khung,
    eventOptions: { passive: false },
    drag: { filterTaps: true, tapsThreshold: 6, pointer: { keys: false } },
  })

  const c = t.chiTiet[chon], n = t.chiTiet.length
  const chuyen = (d: number) => doiChon(((chon + 1 + d + n + 1) % (n + 1)) - 1)

  return (
    <dialog ref={hop} className="xem" aria-label={`Xem gần: ${t.ten}`} onCancel={(e) => { e.preventDefault(); dong() }}
      onKeyDown={(e) => {
        const m = the.current, b = 60
        const phim: Record<string, () => void> = {
          '+': () => phongTaiDiem(m.s * 1.5), '=': () => phongTaiDiem(m.s * 1.5), '-': () => phongTaiDiem(m.s / 1.5), '0': () => phongTaiDiem(1),
          ArrowLeft: () => chot({ ...m, x: m.x + b }), ArrowRight: () => chot({ ...m, x: m.x - b }),
          ArrowUp: () => chot({ ...m, y: m.y + b }), ArrowDown: () => chot({ ...m, y: m.y - b }),
        }
        if (phim[e.key]) { e.preventDefault(); daCham.current = true; phim[e.key]() }
      }}>
      <div className="xem-khung" ref={khung}>
        <img ref={img} src={src} alt={t.anh.moTa} draggable={false} className={denTrang ? 'den-trang' : ''} />
      </div>
      <button className="nut-tron xem-dong" onClick={dong} aria-label="Đóng"><Hinh ten="dong" /></button>
      <div className="xem-day">
        {hienChu && (
          <div className="xem-loi" aria-live="polite">
            <h2>{c ? c.ten : 'Toàn cảnh'}</h2>
            <p>{c ? c.loi : 'Dùng hai ngón để phóng, một ngón để kéo. Chạm đúp để phóng nhanh.'}</p>
          </div>
        )}
        <div className="xem-nut">
          {n > 0 && <button className="nut-tron" onClick={() => chuyen(-1)} aria-label="Chi tiết trước"><Hinh ten="lui" /></button>}
          <button className="nut-tron" onClick={() => phongTaiDiem(the.current.s / 1.6)} disabled={!phongTo} aria-label="Thu nhỏ"><Hinh ten="tru" /></button>
          <button className="nut-chu" onClick={() => datHienChu(!hienChu)} aria-expanded={hienChu}>{hienChu ? 'Ẩn chữ' : 'Hiện chữ'}</button>
          {t.xemDenTrang && <button className="nut-tron" onClick={() => datDenTrang(!denTrang)} aria-pressed={denTrang} aria-label="Xem đen trắng"><Hinh ten="denTrang" /></button>}
          <button className="nut-tron" onClick={() => phongTaiDiem(the.current.s * 1.6)} aria-label="Phóng to"><Hinh ten="cong" /></button>
          {n > 0 && <button className="nut-tron" onClick={() => chuyen(1)} aria-label="Chi tiết tiếp theo"><Hinh ten="toiSau" /></button>}
        </div>
      </div>
    </dialog>
  )
}

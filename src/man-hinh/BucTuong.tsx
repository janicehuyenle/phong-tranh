import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { Hinh } from '../Hinh.tsx'
import type { TatCa } from '../luu-tru/kieu.ts'
import { anh, hoaSi, loTrinh, tacPham, tiLe } from '../noi-dung/index.ts'
import { DAU, KHE, khungRieng, xepTuong, type Khung } from './xep-tuong.ts'

const ngay = (x: number) => new Date(x).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric' })
const thang = (x: number) => { const d = new Date(x); return `Tháng ${d.getMonth() + 1} năm ${d.getFullYear()}` }
const dat = (k: Khung): CSSProperties => ({ left: `calc(var(--dau) + ${k.x}cqh)`, top: `${k.y}cqh`, width: `${k.rong}cqh`, height: `${k.cao}cqh` })
const muot = (): ScrollBehavior => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth')

// Chỗ đang đứng, giữ lại để mở một bài rồi quay về vẫn thấy đúng bức đó. Học thêm bức mới thì đứng lại ở cuối tường.
let choCu: { tuong: string; trai: number } | undefined

/** Mảng tường treo các bức đã học theo thứ tự học. Kéo ngang để xem, chạm một bức để đọc nhãn. */
export function BucTuong({ d }: { d: TatCa }) {
  const keo = useRef<HTMLDivElement>(null), nhan = useRef<HTMLDivElement>(null)
  const [chon, datChon] = useState<string>()
  const { hoc, ke, luc, soLan } = useMemo(() => {
    const luc: Record<string, number | undefined> = {}, mo: Record<string, number | undefined> = {}, soLan: Record<string, number | undefined> = {}
    for (const t of d.tienDo) { luc[t.id] = t.xongLuc; mo[t.id] = t.moLuc }
    // Thẻ trường phái không gắn với một bức nên không tính.
    for (const l of d.lanOn) { const [loai, id] = l.the.split(':'); if (loai !== 'truong-phai') soLan[id] = (soLan[id] ?? 0) + 1 }
    const chua = loTrinh.filter((i) => !luc[i])
    return {
      luc, soLan,
      hoc: loTrinh.filter((i) => luc[i]).sort((a, b) => luc[a]! - luc[b]!),
      // Giống trang Hôm nay: bài đang xem dở được đưa lên trước.
      ke: (chua.filter((i) => mo[i]).sort((a, b) => mo[b]! - mo[a]!)[0] ?? chua[0]) as string | undefined,
    }
  }, [d])
  const { khung, dai } = useMemo(() => xepTuong(hoc.map((i) => tiLe[i])), [hoc])
  const trong = !hoc.length
  const kKe = ke ? khungRieng(tiLe[ke], trong ? 0 : dai + 3, trong ? 44 : 33) : undefined
  const sau = kKe && kKe.x + kKe.rong + KHE * 2
  const tuong = `${hoc.length}:${hoc.at(-1)}:${ke}`

  /** Chỗ thấy cả các bức mới học lẫn bài kế tiếp. */
  const cuoi = () => {
    const k = keo.current!, b = k.querySelector<HTMLElement>('.ke-tiep')
    return trong ? 0 : b ? Math.max(0, b.offsetLeft - k.clientWidth * 0.64) : k.scrollWidth
  }
  useLayoutEffect(() => {
    datChon(undefined)
    keo.current!.scrollLeft = choCu?.tuong === tuong ? choCu.trai : cuoi()
  }, [tuong]) // eslint-disable-line react-hooks/exhaustive-deps

  const dong = (veTranh = false) => {
    if (veTranh) keo.current!.querySelector<HTMLElement>('[aria-expanded=true]')?.focus({ preventScroll: true })
    datChon(undefined)
  }
  const di = (trai: number) => { dong(); keo.current!.scrollTo({ left: trai, behavior: muot() }) }
  const cham = (id: string, o: HTMLElement) => {
    if (id === chon) return dong()
    datChon(id)
    keo.current!.scrollTo({ left: o.offsetLeft + o.offsetWidth / 2 - keo.current!.clientWidth / 2, behavior: muot() })
  }
  useLayoutEffect(() => { if (chon) nhan.current!.focus({ preventScroll: true }) }, [chon])

  const buc = (id: string, k: Khung, them = '') => (
    <button key={id} className={`treo ${them}${chon === id ? ' chon' : ''}`} style={dat(k)} aria-expanded={chon === id} aria-label={`${tacPham[id].ten}, ${hoaSi[tacPham[id].hoaSi].ten}${id === ke ? ', bài kế tiếp' : ''}`} onClick={(e) => { e.stopPropagation(); cham(id, e.currentTarget) }}>
      <img src={anh(id, 480)} alt="" decoding="async" draggable={false} />
    </button>
  )
  const oTrong = (x: number, y: number, rong: number, cao: number) => <span className="treo-trong" style={dat({ x, y, rong, cao })} />
  const t = chon ? tacPham[chon] : undefined, n = chon ? soLan[chon] ?? 0 : 0
  return (
    <>
      <div className={`canh-tuong${trong ? ' tuong-trong' : ''}${t ? ' dang-xem' : ''}`} onKeyDown={(e) => { if (e.key === 'Escape') dong(true) }}>
        <div className="keo-tuong" ref={keo} role="region" aria-label="Tường tranh đã học, xếp theo ngày học" onScroll={(e) => { choCu = { tuong, trai: e.currentTarget.scrollLeft } }}>
          <div className="mang-tuong" onClick={() => dong()} style={{
            width: trong ? '100%' : `${sau ? sau + 48 : dai + DAU - KHE}cqh`,
            '--dau': trong && kKe ? `calc(50cqw - ${kKe.rong / 2}cqh)` : '0px',
          } as CSSProperties}>
            {hoc.map((id, i) => buc(id, khung[i]))}
            {ke && kKe && <>
              {buc(ke, kKe, 'ke-tiep')}
              {oTrong(sau!, 7, 22, 27)}{oTrong(sau!, 38, 22, 33)}
              {trong ? <>{oTrong(-KHE * 2 - 24, 9, 24, 30)}{oTrong(-KHE * 2 - 24, 43, 24, 28)}</> : oTrong(sau! + 22 + KHE, 15, 22, 43)}
            </>}
            {/* Người xem đứng yên khi tường trôi. Chữ ở chân tường viết sau để không bị che. */}
            <svg className="nguoi-xem" viewBox="0 0 80 220" aria-hidden="true">
              <ellipse cx="40" cy="208" rx="30" ry="4.5" fill="#0009" />
              <path fill="#0f0807" d="M40 3c4 0 6 2.500 6 5 5 2 8 6 8 13 0 6-2 10-6 13l.5 6c9 2 14 6 15.500 14l5 36c1 7-1 13-4 20-1.500 3-5 2-4.500-1l1.500-19-3-19 3 38c1 12 2 26 2 37-4 2-8 3-11 3l-1 46c0 5 3 8 2 11-3 1.500-8 1-9-1l-3-53h-2l-3 53c-1 2-6 2.500-9 1-1-3 2-6 2-11l-1-46c-3 0-7-1-11-3 0-11 1-25 2-37l3-38-3 19 1.500 19c.5 3-3 4-4.500 1-3-7-5-13-4-20l5-36c1.500-8 6.500-12 15.500-14l.5-6c-4-3-6-7-6-13 0-7 3-11 8-13 0-2.500 2-5 6-5zM59 96h13l2 24H57z" />
              <path fill="none" stroke="#ffdf9a" strokeOpacity=".45" strokeWidth="1.3" strokeLinecap="round" d="M27 24c-1-8 2-13 7-15.500M53 24c1-8-2-13-7-15.500M31 41c-9 2-13.500 6-15 14l-4.500 32M49 41c9 2 13.500 6 15 14l4.500 32" />
            </svg>
            {hoc.map((id, i) => {
              const moi = !i || thang(luc[id]!) !== thang(luc[hoc[i - 1]]!)
              // Tháng ghi dưới cột có bức đầu tiên của tháng đó. Cột đã ghi rồi thì thôi, để chữ không đè nhau.
              const dauCot = moi && !hoc.slice(0, i).some((h, j) => khung[j].x > khung[i].x - 30 && (!j || thang(luc[h]!) !== thang(luc[hoc[j - 1]]!)))
              return dauCot && <span key={id} className="moc-tuong" style={{ left: `${khung[i].x}cqh` }}>{thang(luc[id]!)}</span>
            })}
            {kKe && <span className="moc-tuong" style={{ left: `calc(var(--dau) + ${kKe.x}cqh)` }}>{trong ? 'Bài đầu tiên' : 'Bài kế tiếp'}</span>}
          </div>
        </div>
        {t && chon && (
          <div className="nhan-tranh" key={chon} ref={nhan} tabIndex={-1} role="group" aria-label={`Nhãn tranh ${t.ten}`}>
            <b>{t.ten}</b>
            <span>{hoaSi[t.hoaSi].ten}, {t.nam.hienThi}</span>
            <span>{luc[chon] ? `Bạn học ngày ${ngay(luc[chon])}, ${n ? `đã trả lời ${n} câu ôn` : 'chưa ôn lần nào'}` : trong ? 'Bài đầu tiên của bạn' : 'Bài kế tiếp của bạn'}</span>
            <Link to={`/tranh/${chon}`}>{luc[chon] ? 'Mở lại bài' : 'Bước vào xem'}</Link>
            <button aria-label="Đóng nhãn" onClick={() => dong(true)}><Hinh ten="dong" /></button>
          </div>
        )}
      </div>
      {hoc.length > 6 && <div className="cot nhanh-tuong"><button onClick={() => di(0)}>Về bức đầu tiên</button><button onClick={() => di(cuoi())}>Tới bức mới nhất</button></div>}
    </>
  )
}

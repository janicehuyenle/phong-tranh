import { anh, tacPham, tiLe } from '../noi-dung/index.ts'
import type { CauHoi } from '../on-tap/cau-hoi.ts'
import { catO } from '../trinh-xem/phep-tinh.ts'

/** Các phương án trả lời, bằng chữ hoặc bằng ảnh. Trả lời rồi thì chỉ giữ đáp án đúng và phương án đã chọn. */
export function PhuongAn({ c, chon, traLoi, nhan }: { c: CauHoi; chon?: string; traLoi: (id: string) => void; nhan: string }) {
  return (
    <div className={`phuong-an ${c.chonAnh ? 'bang-anh' : ''}`} role="group" aria-labelledby={nhan}>
      {c.phuongAn.filter((p) => !chon || p.id === c.dung || p.id === chon).map((p) => {
        const m = chon && (p.id === c.dung ? 'dung' : 'sai')
        return <button key={p.id} className={m || ''} aria-disabled={!!chon} onClick={() => traLoi(p.id)}>
          {p.tranh && <O tranh={p.tranh} chiTiet={p.chiTiet} />}
          {(!p.tranh || chon) && <span>{p.ten}</span>}{m && <b>{m === 'dung' ? 'Đáp án đúng' : 'Bạn chọn'}</b>}
        </button>
      })}
    </div>
  )
}

export function O({ tranh, chiTiet }: { tranh: string; chiTiet?: number }) {
  const t = tacPham[tranh], r = tiLe[tranh]
  if (chiTiet !== undefined) {
    const ct = t.chiTiet[chiTiet]
    return <span className="o-anh" role="img" aria-label={ct.ten} style={{ backgroundImage: `url(${anh(tranh, 1800)})`, ...catO(ct, r, 1) }} />
  }
  // Tranh cuộn quá dài thì cắt bớt, nếu không chỉ còn một vệt mảnh.
  return <img className="o-anh" src={anh(tranh, 480)} alt={t.anh.moTa} style={{ objectFit: r > 2.2 || r < 0.45 ? 'cover' : 'contain' }} />
}

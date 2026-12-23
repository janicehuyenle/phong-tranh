import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { ghiLanOn, useDuLieu } from '../luu-tru/db.ts'
import type { LanOn, TatCa, The } from '../luu-tru/kieu.ts'
import { anh, hoaSi, kyThuat, luyenMat, srcSet, tacPham, tiLe, truongPhai } from '../noi-dung/index.ts'
import * as kho from '../noi-dung/index.ts'
import { namCua, timSoSanh } from '../noi-dung/loc.ts'
import { conNoiDung, taoCauHoi, type CauHoi } from '../on-tap/cau-hoi.ts'
import { chamThe, DIEM, ngayHoc, theHomNay, type Diem } from '../on-tap/lich.ts'
import { catO } from '../trinh-xem/phep-tinh.ts'
import { TrinhXem } from '../trinh-xem/TrinhXem.tsx'
import { PhongTro } from './PhongTro.tsx'
import { PhuongAn } from './PhuongAn.tsx'
import { CacDoan } from './TacPham.tsx'

export function OnTap() {
  const [d] = useDuLieu()
  useEffect(() => { document.title = 'Ôn tập · Phòng tranh' }, [])
  return d ? <Phien d={d} /> : <div className="cot than don" />
}

/** Một lượt ôn. Danh sách thẻ chốt lúc mở; kết quả được ghi ngay khi trả lời nên rời đi giữa chừng không mất. */
function Phien({ d }: { d: TatCa }) {
  const [hang] = useState(() => theHomNay(d.the, d.lanOn, Date.now(), (t) => conNoiDung(t, kho)))
  const [lanOn, datLanOn] = useState(d.lanOn)
  const [i, datI] = useState(0)
  const daHoc = new Set(d.tienDo.filter((t) => t.xongLuc).map((t) => t.id))
  if (i >= hang.length) return <Xong d={{ ...d, lanOn }} vuaOn={hang.length > 0} />
  return (
    <Cau key={i} the={hang[i]} so={i + 1} tong={hang.length} tao={() => taoCauHoi(hang[i], kho, lanOn, daHoc)}
      ghi={(l) => datLanOn((c) => [...c.filter((x) => x.id !== l.id), l])}
      tiep={() => { datI(i + 1); scrollTo(0, 0) }} />
  )
}

function Xong({ d, vuaOn }: { d: TatCa; vuaOn: boolean }) {
  const luc = Date.now(), nay = d.lanOn.filter((l) => l.luc >= ngayHoc(luc))
  const daOn = new Set(nay.map((l) => l.the)), conLai = d.the.some((t) => t.han < ngayHoc(luc, 1) && !daOn.has(t.id) && conNoiDung(t, kho))
  const h1 = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (vuaOn) h1.current?.focus() }, [])
  return (
    <div className="dem on-xong">
      <div className="cot">
        <h1 ref={h1} tabIndex={-1}>{nay.length ? 'Ôn xong rồi' : d.the.length ? 'Hôm nay không có thẻ' : 'Chưa có gì để ôn'}</h1>
        {nay.length > 0 && <>
          <p>Hôm nay bạn đã ôn {nay.length} thẻ, đúng {nay.filter((l) => l.dung).length}.</p>
          <p className="bong-den" aria-hidden="true">{[...nay].sort((a, b) => a.luc - b.luc).map((l) => <i key={l.id} className={l.dung ? 'sang' : undefined} />)}</p>
        </>}
        <p className="mo-nhat">{d.the.length
          ? conLai ? 'Các thẻ còn lại sẽ dời sang ngày mai.' : 'Mỗi thẻ sẽ trở lại vào lúc bạn sắp quên.'
          : 'Học xong một bức, hôm sau bạn sẽ gặp lại nó ở đây: nhận ra tranh từ một chi tiết, nhớ tác giả, nhớ câu chuyện, nhận kỹ thuật, rồi đoán trường phái của một bức hoàn toàn lạ.'}</p>
        <section aria-labelledby="tro">
          <h2 id="tro">Bảo tàng còn mở cửa</h2>
          <p className="mo-nhat">Bốn trò để chơi với tranh. Chơi bao nhiêu ván cũng được, không tính vào lịch ôn.</p>
          <PhongTro />
        </section>
      </div>
    </div>
  )
}

const MUC_NHO: [Diem, string][] = [[DIEM.quen, 'Đoán mò'], [DIEM.kho, 'Khó'], [DIEM.nho, 'Nhớ'], [DIEM.de, 'Dễ']]

interface PropsCau { the: The; so: number; tong: number; tao: () => CauHoi; ghi: (l: LanOn) => void; tiep: () => void }

function Cau({ the, so, tong, tao, ghi, tiep }: PropsCau) {
  const [c] = useState(tao)
  const [chon, datChon] = useState<string>()
  const [kq, datKq] = useState<{ diem: Diem; the: The }>()
  const [hong, datHong] = useState(false)
  const lan = useRef({ id: '', luc: 0 })
  const ketQua = useRef<HTMLParagraphElement>(null)
  const [q] = useSearchParams()
  const di = useNavigate(), noi = useLocation()

  const la = the.loai === 'truong-phai', t = la ? undefined : tacPham[c.tranh], l = la ? luyenMat[c.tranh] : undefined
  const dung = chon === c.dung

  // Luôn tính từ thẻ gốc, nên đổi mức nhớ chỉ thay kết quả chứ không ôn hai lần.
  const cham = (diem: Diem, laDung: boolean) => {
    const moi = chamThe(the, diem, lan.current.luc)
    const lo: LanOn = { ...lan.current, the: the.id, diem, dung: laDung, ...(la && { tranh: c.tranh }) }
    datKq({ diem, the: moi })
    ghi(lo)
    ghiLanOn(moi, lo).then(() => datHong(false), () => datHong(true))
  }
  const traLoi = (p: string) => {
    if (chon) return
    datChon(p)
    const luc = Date.now()
    lan.current = { id: `${luc}-${Math.random().toString(36).slice(2, 8)}`, luc }
    cham(p === c.dung ? DIEM.nho : DIEM.quen, p === c.dung)
  }
  useEffect(() => { if (chon) ketQua.current?.focus({ preventScroll: true }) }, [chon])

  const ngay = kq && Math.max(1, Math.round((ngayHoc(kq.the.han) - ngayHoc(lan.current.luc)) / 864e5))
  const moTa = c.chiTiet !== undefined && !chon ? 'Một chi tiết được phóng to từ bức tranh cần đoán' : (t ?? l)!.anh.moTa
  const xem = q.has('xem') && !c.chonAnh

  return (
    <div className="on-tap">
      <div className="tuong khung-hoi" style={{ '--tuong': t && chon ? t.mauTuong : '#2f2a2b' } as React.CSSProperties}>
        <div className="tien-trinh" role="progressbar" aria-label="Tiến trình ôn" aria-valuemin={0} aria-valuemax={tong} aria-valuenow={so - 1}>
          <span style={{ width: `${((so - 1 + (chon ? 1 : 0)) / tong) * 100}%` }} />
        </div>
        {!c.chonAnh && (t && c.chiTiet !== undefined && !chon
          ? <div className="o-doan" role="img" aria-label={moTa} style={{ backgroundImage: `url(${anh(c.tranh, 1800)})`, ...catO(t.chiTiet[c.chiTiet], tiLe[c.tranh], 1) }} />
          : <button className="tranh nho" onClick={() => di({ search: '?xem=1' }, { preventScrollReset: true, state: { tuBai: true } })} aria-label="Phóng to tranh" style={{ '--r': tiLe[c.tranh] } as React.CSSProperties}>
              <img src={anh(c.tranh, 960)} srcSet={srcSet(c.tranh)} sizes="(min-width: 760px) 600px, 100vw" alt={moTa} />
            </button>)}
      </div>

      <div className="cot">
        <p className="mo-nhat">Câu {so} trên {tong}{la && (c.gapLai ? ' · Bạn đã gặp bức này rồi' : ' · Tranh lạ')}</p>
        <h1 className="hoi" id="hoi">{c.hoi}</h1>
        {t && !c.chonAnh && the.loai !== 'chi-tiet' ? <p className="mo-nhat">{t.ten}</p> : null}
        {c.trich && <blockquote className="trich">{c.trich}</blockquote>}
        <PhuongAn c={c} chon={chon} traLoi={traLoi} nhan="hoi" />

        {chon && <>
          <p ref={ketQua} tabIndex={-1} className="ket-qua"><b>{dung ? 'Đúng rồi.' : 'Chưa đúng, không sao.'}</b></p>
          <LoiGiai the={the} c={c} chon={chon} />
          {dung && (
            <fieldset className="chon-nen muc-nho">
              <legend>Bạn nhớ tới mức nào?</legend>
              {MUC_NHO.map(([v, ten]) => <label key={v}><input type="radio" name="muc" checked={kq?.diem === v} onChange={() => cham(v, true)} /><span>{ten}</span></label>)}
            </fieldset>
          )}
          <p className="mo-nhat" aria-live="polite">{hong ? 'Máy không lưu được kết quả này. Có thể bộ nhớ đã đầy hoặc bạn đang duyệt ẩn danh.' : ngay === 1 ? 'Gặp lại vào ngày mai.' : `Gặp lại sau ${ngay} ngày.`}</p>
          <div className="day-dinh"><button className="nut" onClick={tiep}>{so < tong ? 'Câu tiếp theo' : 'Xong'}</button></div>
        </>}
      </div>
      {xem && <TrinhXem id={c.tranh} coBanLon={!la} chon={-1} doiChon={() => {}}
        t={{ ten: chon ? (t ?? l)!.ten : 'tranh đang hỏi', anh: { moTa }, chiTiet: [], xemDenTrang: false }}
        dong={() => (noi.state?.tuBai ? di(-1) : di({ search: '' }, { replace: true, preventScrollReset: true }))} />}
    </div>
  )
}

export function LoiGiai({ the, c, chon }: { the: The; c: CauHoi; chon: string }) {
  if (the.loai === 'truong-phai') {
    const cap = chon !== c.dung && timSoSanh(chon, c.dung)
    const l = luyenMat[c.tranh], p = truongPhai[c.dung], nham = chon !== c.dung && truongPhai[chon]
    return (
      <div className="loi-giai">
        <h2>{l.ten}</h2>
        <p>{l.tacGia}, {l.nam}</p>
        <p><b>Nhận ra {p.ten} nhờ:</b></p>
        <ul>{l.viSao.map((v) => <li key={v}>{v}</li>)}</ul>
        {l.luuY && <p>{l.luuY}</p>}
        {nham && <p><b>Còn {nham.ten}</b> thường có: {nham.dauHieu.map((x) => x[0].toLowerCase() + x.slice(1)).join('; ')}.</p>}
        {cap && <Link className="link-dong" to={`/kham-pha/so-sanh/${cap}`}>So sánh hai trường phái này</Link>}
        <details><summary>Nguồn</summary><ul className="nguon">
          {l.nguon.map((n) => <li key={n.id}><a href={n.url} target="_blank" rel="noreferrer">{n.ten}</a></li>)}
          <li><a href={l.anh.nguon} target="_blank" rel="noreferrer">Ảnh: {l.anh.ghiCong}</a></li>
        </ul></details>
      </div>
    )
  }
  const t = tacPham[the.muc], h = hoaSi[t.hoaSi], so = c.chiTiet ?? c.phuongAn.find((p) => p.id === c.dung)?.chiTiet, ct = so === undefined ? undefined : t.chiTiet[so]
  return (
    <div className="loi-giai">
      <h2>{t.ten}</h2>
      <p>{h.voDanh ? `${h.ten}, ${t.nam.hienThi}` : `${h.ten} (${namCua(h)}), tranh vẽ ${t.nam.hienThi}`}</p>
      {c.chonAnh && <img className="tranh-giai" src={anh(the.muc, 960)} srcSet={srcSet(the.muc)} sizes="(min-width: 760px) 600px, 100vw" alt={t.anh.moTa} style={{ '--r': tiLe[the.muc] } as React.CSSProperties} />}
      {ct && <p><b>{ct.ten}.</b> {ct.loi}</p>}
      {the.loai === 'tac-gia' && <p>{h.tieuSu[0].chu}</p>}
      {the.loai === 'cau-chuyen' && (c.giaiThich ? <p>{c.giaiThich}</p> : <CacDoan ds={t.cauChuyen.slice(0, 1)} />)}
      {the.loai === 'ky-thuat' && <><p>{kyThuat[c.dung].giaiThich}</p><p><b>Trong bức này:</b> {t.kyThuatTrongTranh[c.dung]}</p></>}
      <Link className="link-dong" to={`/tranh/${the.muc}`}>Xem lại bài học</Link>
    </div>
  )
}

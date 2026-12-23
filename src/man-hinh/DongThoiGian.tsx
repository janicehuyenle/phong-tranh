import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useDuLieu } from '../luu-tru/db.ts'
import { anh, hoaSi, srcSet, tacPham, truongPhai } from '../noi-dung/index.ts'
import * as kho from '../noi-dung/index.ts'
import { chen, choDung, SO_DAT, taoVan } from '../tro-choi/dong-thoi-gian.ts'
import { CanhTro } from './PhongTro.tsx'

export function DongThoiGian() {
  const [d] = useDuLieu()
  useEffect(() => { document.title = 'Dòng thời gian · Phòng tranh' }, [])
  return d ? <Van daHoc={new Set(d.tienDo.filter((t) => t.xongLuc).map((t) => t.id))} /> : <div className="cot than don" />
}

function Van({ daHoc }: { daHoc: Set<string> }) {
  const [van, datVan] = useState(() => taoVan(kho, daHoc))
  const [batDau, datBatDau] = useState(false)
  const [i, datI] = useState(1)
  const [sai, datSai] = useState<string[]>([])
  const len = () => scrollTo(0, 0)

  if (!batDau) return (
    <div className="cot than don">
      <CanhTro den="/dong-thoi-gian" />
      <h1>Dòng thời gian</h1>
      <p>Có sẵn một bức đã ghi năm. Mỗi lần bạn nhận thêm một bức, hãy đoán nó được vẽ trước hay sau, rồi chạm vào chỗ hợp trên hàng.</p>
      <p>Không cần nhớ đúng năm. Nhìn cách vẽ, quần áo, đồ vật và đoán trường phái là đủ.</p>
      <p className="mo-nhat">Một ván đặt {SO_DAT} bức, mỗi bức một thế kỷ, khoảng 2 phút. Trò này không tính vào lịch ôn.{van.some((t) => !daHoc.has(t)) && ' Bạn mới học ít bức nên sẽ có cả tranh chưa học, cứ nhìn tranh và suy luận.'}</p>
      <button className="nut" onClick={() => { datBatDau(true); len() }}>Bắt đầu xếp</button>
    </div>
  )
  // Bức nào đặt xong cũng về đúng chỗ, nên hàng luôn đúng thứ tự.
  const hang = van.slice(0, i).reduce<string[]>((h, t) => chen(t, h, kho), [])
  if (i >= van.length) return <TongKet hang={hang} sai={sai} lai={() => { datVan(taoVan(kho, daHoc, Math.random, van)); datSai([]); datI(1); len() }} />
  return <MotBuc key={van[i]} id={van[i]} hang={hang} so={i} xong={(dung) => { if (!dung) datSai([...sai, van[i]]) }} tiep={() => { datI(i + 1); len() }} />
}

function The({ id, lop, dau, them }: { id: string; lop?: string; dau?: string; them?: string }) {
  const t = tacPham[id]
  return <div className={lop ? `the-nam ${lop}` : 'the-nam'}>
    <img src={anh(id, 480)} alt="" width="64" height="64" />
    <div><b className="nam">{t.nam.hienThi}</b><span>{t.ten}</span>{dau && <span className="dau">{dau}</span>}{them && <span>{them}</span>}</div>
  </div>
}

function MotBuc({ id, hang, so, xong, tiep }: { id: string; hang: string[]; so: number; xong: (dung: boolean) => void; tiep: () => void }) {
  const [chon, datChon] = useState<number>()
  const h1 = useRef<HTMLHeadingElement>(null), cho = useRef<HTMLLIElement>(null)
  const t = tacPham[id], tp = truongPhai[t.truongPhai], cd = choDung(id, hang, kho), roi = chon !== undefined, dung = chon === cd
  useEffect(() => { h1.current?.focus({ preventScroll: true }) }, [roi])
  useEffect(() => { if (roi) cho.current?.scrollIntoView({ block: 'start' }) }, [roi])

  const dat = (c: number) => { datChon(c); xong(c === cd) }
  const ten = (i: string) => `${tacPham[i].ten}, ${tacPham[i].nam.hienThi}`
  const khe = (c: number) => {
    const truoc = hang[c - 1], sau = hang[c]
    const nhan = !truoc ? `Đặt trước ${ten(sau)}` : !sau ? `Đặt sau ${ten(truoc)}` : `Đặt giữa ${ten(truoc)} và ${ten(sau)}`
    return <li key={`khe-${c}`}><button className="khe" aria-label={nhan} onClick={() => dat(c)}>{!truoc ? 'Trước bức này' : !sau ? 'Sau bức này' : 'Đặt vào giữa'}</button></li>
  }

  return (
    <div className="cot than tham-tu">
      <p className="mo-nhat">Bức {so} trên {SO_DAT}</p>
      <div className={roi ? 'buc-dat roi' : 'buc-dat'}>
        <img src={anh(id, 480)} srcSet={srcSet(id)} sizes="(min-width: 760px) 600px, 100vw" alt="" />
        <h1 ref={h1} tabIndex={-1}>{!roi ? 'Bức này vẽ lúc nào?' : dung ? 'Đúng chỗ rồi' : 'Chưa đúng chỗ'}</h1>
        <p><b>{t.ten}</b>, {hoaSi[t.hoaSi].ten}</p>
      </div>
      {!roi ? (
        <ol className="hang-nam" aria-label="Hàng tranh, từ xưa đến nay">
          {hang.flatMap((i, c) => [khe(c), <li key={i}><The id={i} /></li>])}
          {khe(hang.length)}
        </ol>
      ) : <>
        <ol className="hang-nam" aria-label="Hàng tranh, từ xưa đến nay">
          {chen(id, hang, kho).map((i) => i === id
            ? <li key={i} ref={cho}><The id={i} lop={dung ? 'dung' : 'sai'} dau={dung ? 'Bạn đặt đúng' : `Chỗ đúng là ở đây. Bạn đã đặt ${chon! < cd ? 'sớm' : 'muộn'} hơn.`} them={`${tp.ten}: ${tp.thoiGian}.`} /></li>
            : <li key={i}><The id={i} /></li>)}
        </ol>
        <div className="day-dinh"><button className="nut" onClick={tiep}>{so < SO_DAT ? 'Bức tiếp theo' : 'Xem kết quả'}</button></div>
      </>}
    </div>
  )
}

function TongKet({ hang, sai, lai }: { hang: string[]; sai: string[]; lai: () => void }) {
  const h1 = useRef<HTMLHeadingElement>(null)
  useEffect(() => { h1.current?.focus({ preventScroll: true }) }, [])
  return (
    <div className="cot than don">
      <h1 ref={h1} tabIndex={-1}>Đặt đúng {SO_DAT - sai.length} trên {SO_DAT} bức</h1>
      <p>Đây là cả hàng, từ xưa đến nay. Chạm một bức để xem lại bài.</p>
      <ol className="hang-nam">
        {hang.map((i) => <li key={i}><Link to={`/tranh/${i}`}><The id={i} lop={sai.includes(i) ? 'sai' : undefined} dau={sai.includes(i) ? 'Bạn đặt nhầm bức này' : undefined} /></Link></li>)}
      </ol>
      <div className="hang-nut">
        <button className="nut" onClick={lai}>Chơi ván nữa</button>
        <Link className="nut vien-den" to="/">Về Hôm nay</Link>
      </div>
    </div>
  )
}

import { useEffect } from 'react'
import { Link } from 'react-router'
import { useMoiTienDo } from '../luu-tru/db.ts'
import { anh, hoaSi, loTrinh, srcSet, tacPham, tiLe } from '../noi-dung/index.ts'

export function HomNay() {
  const td = useMoiTienDo()
  useEffect(() => { document.title = 'Phòng tranh' }, [])
  if (!td) return <div className="tuong dau-hom" />
  const xong = loTrinh.filter((i) => td[i]?.xongLuc), id = loTrinh.find((i) => !td[i]?.xongLuc), t = id && tacPham[id]
  return (
    <>
      <header className="tuong dau-hom" style={{ '--tuong': t ? t.mauTuong : '#5c1a2e' } as React.CSSProperties}>
        <div className="cot"><h1>{t ? 'Hôm nay xem gì?' : 'Bạn đã xem hết'}</h1></div>
        {t && (
          <Link to={`/tranh/${id}`} className="moi-gio">
            <img src={anh(id, 960)} srcSet={srcSet(id)} sizes="(min-width: 760px) 520px, 88vw" alt="" style={{ '--r': tiLe[id] } as React.CSSProperties} />
            <b>{t.ten}</b><span>{hoaSi[t.hoaSi].ten}</span><span className="nut sang">{td[id]?.moLuc ? 'Xem tiếp' : 'Bắt đầu'}</span>
          </Link>
        )}
      </header>
      <section className="cot than" aria-labelledby="tat-ca">
        <h2 id="tat-ca">Lộ trình</h2>
        <p className="mo-nhat">Đã học {xong.length} trên {loTrinh.length} bức</p>
        <ul className="luoi">
          {loTrinh.map((i) => (
            <li key={i}><Link to={`/tranh/${i}`}>
              <img src={anh(i, 480)} alt="" loading="lazy" width="480" height="480" />
              <b>{tacPham[i].ten}</b><span className="mo-nhat">{hoaSi[tacPham[i].hoaSi].ten}{td[i]?.xongLuc ? ' · đã học' : ''}</span>
            </Link></li>
          ))}
        </ul>
      </section>
    </>
  )
}

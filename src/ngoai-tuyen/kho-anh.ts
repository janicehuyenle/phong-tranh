// Dùng chung cho app và service worker, nên không được import gì ở đây.

/** Ảnh trong kho này được dùng mãi mà không hỏi lại máy chủ. Thay ảnh của một bức đã phát hành thì tăng số. */
export const KHO_ANH = 'anh-1'

export interface KhoAnh {
  /** Tìm trong máy theo địa chỉ. */
  tim(url: string): Promise<Response | undefined>
  /** Tải qua mạng, lỗi nếu mất mạng. */
  tai(url: string): Promise<Response>
  cat(url: string, r: Response): Promise<void>
}

/** Có trong máy thì dùng luôn. Chưa có thì tải. Mất mạng thì đưa cỡ khác của cùng bức tranh, ưu tiên cỡ lớn. */
export async function layAnh(url: string, k: KhoAnh): Promise<Response> {
  const co = await k.tim(url)
  if (co) return co
  let r: Response | undefined, loi: unknown
  try { r = await k.tai(url) } catch (e) { loi = e }
  if (r?.ok) {
    // Bản "lon" nặng 1–4 MB, chỉ để phóng to nên không giữ lại.
    if (!url.endsWith('/lon.webp')) await k.cat(url, r.clone()).catch(() => {})
    return r
  }
  for (const c of [1800, 960, 480]) {
    const khac = await k.tim(url.replace(/[^/]+\.webp$/, `${c}.webp`))
    if (khac) return khac
  }
  if (r) return r
  throw loi
}

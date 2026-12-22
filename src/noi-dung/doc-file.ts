import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'
import type { DuLieuTho } from './kiem-tra.ts'

const doc = (f: string) => {
  try { return parse(readFileSync(f, 'utf8')) as unknown }
  catch (e) { throw new Error(`Không đọc được ${f}. Thường do thụt lề sai hoặc thiếu dấu ngoặc kép.\n${(e as Error).message}`) }
}
const docThuMuc = (d: string) => existsSync(d)
  ? Object.fromEntries(readdirSync(d).filter((f) => f.endsWith('.yaml')).sort().map((f) => [f.slice(0, -5), doc(join(d, f))]))
  : {}

export const docNoiDung = (goc: string): DuLieuTho => ({
  tacPham: docThuMuc(join(goc, 'tac-pham')),
  hoaSi: docThuMuc(join(goc, 'hoa-si')),
  truongPhai: docThuMuc(join(goc, 'truong-phai')),
  kyThuat: docThuMuc(join(goc, 'ky-thuat')),
  luyenMat: docThuMuc(join(goc, 'luyen-mat')),
  soSanh: docThuMuc(join(goc, 'so-sanh')),
  loTrinh: doc(join(goc, 'lo-trinh.yaml')),
  thoiKy: doc(join(goc, 'thoi-ky.yaml')),
})

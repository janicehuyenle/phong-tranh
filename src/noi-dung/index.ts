import duLieu from 'virtual:noi-dung'
import type { NoiDung } from './schema.ts'

const nd = duLieu as NoiDung & { tiLe: Record<string, number> }
export const { tacPham, hoaSi, truongPhai, kyThuat, luyenMat, soSanh, loTrinh, thoiKy, tiLe } = nd
export const anh = (id: string, co: 480 | 960 | 1800 | 'lon') => `./anh/${id}/${co}.webp`
export const srcSet = (id: string) => ([480, 960, 1800] as const).map((w) => `${anh(id, w)} ${w}w`).join(', ')

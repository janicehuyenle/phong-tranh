// Biểu tượng nét đơn giản, luôn đi kèm chữ hoặc nhãn cho trình đọc màn hình.
const V = {
  hom: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z',
  kham: 'M4 5h7v6H4zM13 5h7v10h-7zM4 13h7v6H4zM13 17h7v2h-7z',
  on: 'M5 12a7 7 0 1 0 2.4-5.3M5 4v4h4',
  toi: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1-4 4-6 8-6s7 2 8 6',
  lui: 'm14 5-7 7 7 7',
  toiSau: 'm10 5 7 7-7 7',
  dong: 'M6 6l12 12M18 6 6 18',
  cong: 'M12 5v14M5 12h14',
  tru: 'M5 12h14',
  het: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  tim: 'M12 20C6 15.5 3.5 12.3 3.5 9A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.5 2c0 3.3-2.5 6.5-8.5 11z',
  but: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
  loc: 'M4 7h16M7 12h10M10 17h4',
  denTrang: 'M12 4a8 8 0 1 0 0 16zM12 4a8 8 0 0 1 0 16',
}
export const Hinh = ({ ten, day }: { ten: keyof typeof V; day?: boolean }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill={day ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={V[ten]} /></svg>
)

import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import sharp from 'sharp'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { docNoiDung } from './src/noi-dung/doc-file.ts'
import { kiemTra } from './src/noi-dung/kiem-tra.ts'

/** Đọc và kiểm tra noi-dung/ rồi đóng gói thành module "virtual:noi-dung". */
function noiDung(): Plugin {
  const ten = 'virtual:noi-dung', that = '\0' + ten
  return {
    name: 'noi-dung',
    resolveId: (id) => (id === ten ? that : undefined),
    async load(id) {
      if (id !== that) return
      const { loi, noiDung: nd } = kiemTra(docNoiDung('noi-dung'), (i) => existsSync(`public/anh/${i}/480.webp`))
      if (loi.length) this.error('Nội dung có lỗi:\n' + loi.join('\n'))
      const tiLe: Record<string, number> = {}
      for (const i of [...Object.keys(nd.tacPham), ...Object.keys(nd.luyenMat)]) {
        const m = await sharp(`public/anh/${i}/960.webp`).metadata()
        tiLe[i] = m.width / m.height
      }
      return `export default ${JSON.stringify({ ...nd, tiLe })}`
    },
    configureServer(s) {
      s.watcher.add(resolve('noi-dung'))
      s.watcher.on('all', (_, f) => {
        if (!f.startsWith(resolve('noi-dung'))) return
        const m = s.moduleGraph.getModuleById(that)
        if (m) s.moduleGraph.invalidateModule(m)
        s.ws.send({ type: 'full-reload' })
      })
    },
  }
}

export default defineConfig({ base: './', plugins: [react(), noiDung(), VitePWA({
  strategies: 'injectManifest', srcDir: 'src', filename: 'sw.ts',
  registerType: 'prompt', injectRegister: false, manifest: false,
  // Tải sẵn khung app, chữ và ảnh nhỏ. Ảnh lớn do src/ngoai-tuyen/giu-anh.ts chọn theo tiến độ.
  injectManifest: { globPatterns: ['index.html', 'assets/*.{js,css,woff2}', '*.{png,svg,webmanifest}', 'anh/*/480.webp'] },
})] })

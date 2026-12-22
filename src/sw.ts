/// <reference lib="webworker" />
import { cleanupOutdatedCaches, matchPrecache, precacheAndRoute, type PrecacheEntry } from 'workbox-precaching'
import { registerRoute } from 'workbox-routing'
import { KHO_ANH, layAnh } from './ngoai-tuyen/kho-anh.ts'

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: (PrecacheEntry | string)[] }

// Khung app, chữ và ảnh nhỏ của mọi bức: tải một lần, luôn có sẵn.
cleanupOutdatedCaches()
precacheAndRoute(self.__WB_MANIFEST, { ignoreURLParametersMatching: [/.*/] })

registerRoute(({ url, sameOrigin }) => sameOrigin && /\/anh\/[^/]+\/[^/]+\.webp$/.test(url.pathname), ({ url }) => layAnh(url.origin + url.pathname, {
  tim: async (u) => (await (await caches.open(KHO_ANH)).match(u)) ?? matchPrecache(u),
  tai: (u) => fetch(u),
  cat: async (u, r) => (await caches.open(KHO_ANH)).put(u, r),
}))

// Bản mới chờ người học bấm "Cập nhật", hoặc chờ tới lần mở app sau.
self.addEventListener('message', (e) => { if (e.data?.type === 'SKIP_WAITING') void self.skipWaiting() })

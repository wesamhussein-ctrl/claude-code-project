/* يجعل التطبيق يعمل بدون إنترنت بعد أول فتح. غيّر رقم النسخة مع كل تحديث ترفعه. */
const V = 'adalati-13';
const FILES = ['./', 'index.html', 'config.js', 'css/app.css', 'js/engine.js', 'js/motion.js', 'js/en.js', 'js/data.js', 'js/privacy.js', 'js/app.js', 'vendor/three.min.js', 'vendor/nacl-fast.min.js', 'model.json', 'manifest.webmanifest', 'icons/icon-192.png', 'fonts/lalezar-arabic-400-normal.woff2', 'fonts/lalezar-latin-400-normal.woff2', 'fonts/readex-pro-arabic-wght-normal.woff2', 'fonts/readex-pro-latin-wght-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('adalati-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request)));
});

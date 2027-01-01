// 한자랑 놀자 오프라인 저장 장치
// 처음 열 때 파일을 기기에 저장해 두고, 다음부터는 저장해 둔 것으로 바로 엶.
// 새 버전은 이 파일(sw.js)이 바뀌면 통째로 받아 두고, 화면의 '새 버전이 있어요 [바꾸기]'를 누르거나 앱을 완전히 닫았다 열 때 바뀜.
// 그래서 index.html·friends만 올리고 sw.js를 빼면 새 버전으로 바뀌지 않음.
const V = 'hanja-app-v27.01.02.01.29';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-48.png', './splash/0e0802.webp', './splash/3a54d9.webp', './splash/5ab0ff.webp', './splash/815633.webp', './splash/93140d.webp', './splash/a17b00.webp', './splash/dongle.woff2'];
// 캐릭터 그림: 몇 장이 빠져 있어도 앱은 열리도록 따로 저장함
const PICS = ['./licenses/ofl-dongle.txt', './licenses/ARPHICPL.TXT', './licenses/HANZI-WRITER-LICENSE.txt', './licenses/LIBHANGUL-HANJA-LICENSE.txt', './licenses/LGPL-3.txt', './licenses/IDS-LICENSE.txt', './snd/fx-start.wav'].concat('u4e00 u4e03 u4e09 u4e0a u4e0b u4e2d u4e5d u4e8c u4e94 u4eba u5144 u5148 u5165 u516b u516d u51fa u5317 u5341 u5343 u5357 u53e3 u53f3 u540d u56db u571f u5916 u5927 u5929 u5973 u5b50 u5c0f u5c71 u5ddd u5de6 u5df1 u5e74 u5fc3 u65e5 u6708 u6728 u6771 u6797 u6bcd u6c34 u706b u7236 u725b u72ac u7389 u751f u7537 u767d u767e u76ee u77f3 u7f8a u8033 u897f u8db3 u9580 u99ac u9b5a'.split(' ').map(u => `./old/${u}.webp`), 'tiger rabbit bear cat dog mouse ox dragon snake horse sheep monkey chicken pig frog dino penguin turtle'.split(' ').flatMap(f => [1, 2, 3, 4, 5].map(n => `./friends/${f}-${n}.webp`)));
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' }))).then(() => Promise.allSettled(PICS.map(u => c.add(new Request(u, { cache: 'reload' })))))));
});
self.addEventListener('message', e => {
  // 'skip': [바꾸기]를 누름. 'same:버전': 열려 있는 화면이 이미 이 버전
  if (e.data === 'skip' || e.data === 'same:' + V.replace('hanja-app-', '')) self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k==='hanja-app'||k.startsWith('hanja-app-v')) && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(c => c.match(req, { ignoreSearch: true }).then(hit => {
    if (hit) return hit;
    return fetch(req).then(res => { if (res && res.ok) c.put(req, res.clone()); return res; }).catch(err => { if (req.mode === 'navigate') return c.match('./index.html'); throw err; });
  })));
});

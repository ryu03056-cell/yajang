// 야장 결함 마킹 - 오프라인 캐시
// 앱을 업데이트하면 아래 버전 이름을 바꿔 주세요 (예: yajang-v28-ipad-2)
const CACHE = 'yajang-v40d-ipad-1'; // IPAD-V37-PWA: v37 앱 (pwa/는 yajang-v10)
const SHELL = [
  './', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
  './PretendardVariable.woff2' // V34-TYPE: 글꼴을 앱과 같이 저장 (구글 글꼴 연결은 뺌)
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(SHELL.map(u => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).pathname.includes('/tpl/')) return; // V40D-TPLNET: 빈 양식은 캐시하지 않는다(앱이 받아서 기기 저장소에 따로 둔다. 캐시하면 바뀐 양식을 못 본다)
  if (req.mode === 'navigate') {
    // 화면(index.html)은 인터넷이 되면 최신 버전, 안 되면 저장된 버전
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // 나머지(엑셀 모듈, 글꼴, 아이콘)는 저장된 것 먼저
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return r;
  })));
});

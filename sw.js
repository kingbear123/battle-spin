/* 토이 배틀 아레나 — 오프라인 실행용 서비스 워커
   - 게임 파일: 인터넷이 되면 항상 새 버전을 받아 오고(업데이트 자동 반영), 안 되면 저장해 둔 것으로 실행
   - 글씨체(구글 폰트): 한 번 받으면 저장해 두고 계속 사용
   게임 파일 목록이 바뀌면 VERSION 숫자를 올려 주세요. */
const VERSION = 'v2';
const CACHE = 'toy-arena-' + VERSION;
const CORE = [
  './',
  'index.html',
  'questions.js',
  'manifest.json',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('toy-arena-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // 글씨체: 저장된 것 먼저
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') c.put(req, res.clone());
      return res;
    }));
    return;
  }

  // 게임 파일: 인터넷 먼저, 안 되면 저장된 것
  if (url.origin === self.location.origin) {
    e.respondWith(
      fetch(req, { cache: 'no-cache' })  // 브라우저 캐시를 건너뛰고 서버에 새 버전이 있는지 확인
        .then(res => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
          return res;
        })
        .catch(async () => (await caches.match(req, { ignoreSearch: true })) ||
          (req.mode === 'navigate' ? caches.match('index.html') : Response.error()))
    );
  }
});

// 트리오짐 일지 앱: 화면 파일만 저장해 두고(인터넷이 느릴 때 빨리 열기), 기록 저장(구글 서버)은 항상 인터넷으로 해요.
const CACHE = "trio-v2";
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // 구글 서버·유튜브는 건드리지 않음
  // 2026-12-21: 화면 파일(.html)은 폰에 저장된 옛 파일 대신 항상 새로 받아요 (고친 게 바로 보이게)
  const page = e.request.mode === "navigate" || u.pathname.endsWith("/") || u.pathname.endsWith(".html");
  e.respondWith(fetch(page ? new Request(e.request.url, { cache: "no-cache", credentials: "same-origin" }) : e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: u.pathname.endsWith("/") || u.pathname.endsWith(".html") })));
});
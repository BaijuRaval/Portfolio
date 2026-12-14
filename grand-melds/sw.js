const CACHE = 'grand-melds-v1';
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./dist/bundle.js",
  "./assets/bg_felt.png",
  "./assets/card_back.png",
  "./assets/felt_tile.png",
  "./assets/audio/bgm_lounge.mp3",
  "./assets/audio/card_discard.wav",
  "./assets/audio/card_draw.wav",
  "./assets/audio/card_select.wav",
  "./assets/audio/card_shuffle.wav",
  "./assets/audio/invalid_buzz.wav",
  "./assets/audio/meld_chime.wav",
  "./assets/audio/ui_click.wav",
  "./assets/audio/win_fanfare.wav",
  "./assets/fonts/Spectral-Bold.ttf",
  "./assets/fonts/VarelaRound-Regular.ttf",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-192.png",
  "./icons/maskable-512.png"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, {ignoreSearch: true}).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
      return res;
    }).catch(() => req.mode === 'navigate' ? caches.match('./index.html') : undefined))
  );
});

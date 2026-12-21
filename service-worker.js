// OneSignal must never be able to break the whole worker: if its CDN is
// blocked/unreachable (ad-blockers, filtered networks), an uncaught
// importScripts() failure would abort the install and take the offline
// cache and the audio Range handling down with it.
try {
  importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");
} catch (e) {
  console.warn('OneSignal SW SDK failed to load (push disabled for this run):', e);
}
// ============================================================
// Service Worker v41 — offline site + cached girl-voice audio
// 2026-12-18: audio is no longer bypassed. Full audio files are
// kept in a persistent cache (survives shell version bumps) and
// Range requests are answered from that cache, so playback is
// instant after the first download and works fully offline.
// First play of an uncached file still streams its Range from
// the network immediately (fast start). The full file is NOT
// downloaded a second time here: the page's background loader
// (offline-audio.js) fills the cache, one file at a time, and
// pauses itself while audio is playing.
// 2026-12-19: shell cache bumped to v43; guarded importScripts;
// removed the delayed (6s) duplicate full download on Range miss.
// ============================================================

const CACHE_NAME = 'korean-app-v48';
const AUDIO_CACHE = 'luna-audio-v1';
const BASE = '/Website/';

const LOCAL_ASSETS = [
  BASE + 'index.html',
  BASE + 'daily-challenge.html',
  BASE + 'sync.html',
  BASE + 'offline-audio.js',
  BASE + 'ga-offline.js',
  BASE + 'style.css',
  BASE + 'script.js',
  BASE + 'app-patches.js',
  BASE + 'web-adapter.js',
  BASE + 'data.js',
  BASE + 'data2.js',
  BASE + 'data3.js',
  BASE + 'data4.js',
  BASE + 'manifest.json',
  BASE + 'offline.html',
  BASE + 'icon-192-v2.png',
  BASE + 'icon-512-v2.png',
  BASE + 'chat.html',
  BASE + 'privacy-policy.html',
  BASE + 'reading-menu.html',
  BASE + 'reading-system.html',
  BASE + 'reading-data.js',
  BASE + 'listening-system.html',
  BASE + 'listening-data.js',
  BASE + 'listening-engine.js',
  BASE + 'writing-system.html',
  BASE + 'writing-data.js',
  BASE + 'writing-engine.js'
];

const EXTERNAL_ASSETS = [
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-solid-900.woff2',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-regular-400.woff2',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-brands-400.woff2',
  'https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;900&family=Fredoka:wght@400;600;700&display=swap',
  'https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;900&family=Noto+Sans+KR:wght@400;500;700&display=swap',
  'https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;900&display=swap'
];

// ========== Install: precache the whole site shell ==========
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      await Promise.allSettled(
        LOCAL_ASSETS.map(url =>
          cache.add(new Request(url, { cache: 'reload' })).catch(err => console.warn('precache failed:', url, err))
        )
      );
      await Promise.allSettled(
        EXTERNAL_ASSETS.map(url =>
          fetch(url, { mode: 'cors' })
            .then(res => { if (res.ok || res.type === 'opaque') return cache.put(url, res); })
            .catch(err => console.warn('external precache failed:', url, err))
        )
      );
    })
  );
  self.skipWaiting();
});

// ========== Activate: drop old shell caches, KEEP the audio cache ==========
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key !== CACHE_NAME && key !== AUDIO_CACHE)
            .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// ========== Audio cache (persistent) ==========
const blobMemory = new Map(); // url -> Blob (last few, avoids re-reading cache per Range)
function rememberBlob(url, blob) {
  blobMemory.delete(url);
  blobMemory.set(url, blob);
  while (blobMemory.size > 4) blobMemory.delete(blobMemory.keys().next().value);
}

async function audioFromCache(request, url) {
  const cache = await caches.open(AUDIO_CACHE);
  const cached = await cache.match(url.href, { ignoreSearch: true });
  if (!cached) return null;
  const range = request.headers.get('range');
  if (!range) return cached;
  let blob = blobMemory.get(url.href);
  if (!blob) {
    blob = await cached.blob();
    rememberBlob(url.href, blob);
  }
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  if (!m) return new Response(blob, { status: 200, headers: { 'Content-Type': cached.headers.get('Content-Type') || 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Length': String(blob.size) } });
  let start, end;
  if (m[1] === '' && m[2] !== '') {           // suffix range: last N bytes
    const suffix = parseInt(m[2], 10);
    start = Math.max(0, blob.size - suffix);
    end = blob.size - 1;
  } else {
    start = m[1] === '' ? 0 : parseInt(m[1], 10);
    end = m[2] === '' ? blob.size - 1 : Math.min(parseInt(m[2], 10), blob.size - 1);
  }
  if (start > end || start >= blob.size) {
    return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + blob.size } });
  }
  const slice = blob.slice(start, end + 1);
  return new Response(slice, {
    status: 206,
    headers: {
      'Content-Type': cached.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': 'bytes ' + start + '-' + end + '/' + blob.size,
      'Accept-Ranges': 'bytes',
      'Content-Length': String(slice.size)
    }
  });
}

// Fill the full file into the audio cache. Fills run one at a
// time so background downloads never fight playback bandwidth.
let fillChain = Promise.resolve();
const filling = new Set();
function fillAudioCache(url) {
  if (filling.has(url.href)) return fillChain;
  filling.add(url.href);
  const job = async () => {
    try {
      const cache = await caches.open(AUDIO_CACHE);
      if (await cache.match(url.href, { ignoreSearch: true })) return true;
      const res = await fetch(url.href, { mode: 'cors', credentials: 'omit' });
      if (res && res.status === 200) {
        await cache.put(url.href, res.clone());
        return true;
      }
    } catch (e) { /* offline or CORS: playback still streams online */ }
    return false;
  };
  fillChain = fillChain.then(job, job).then(ok => { filling.delete(url.href); return ok; });
  return fillChain;
}

function isAudio(url) {
  return /\.(mp3|wav|ogg|m4a|aac)$/i.test(url.pathname);
}

// ========== Fetch ==========
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Never touch third-party traffic (ads, push, analytics).
  // Allowlist only: fonts/icons CDNs. Ad hosts rotate, so default-deny.
  const ALLOWED_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com'];
  if (url.origin !== self.location.origin && !ALLOWED_HOSTS.includes(url.hostname)) {
    return;
  }

  // 1) Audio — cache-first with Range slicing; fast network
  //    start + background fill on first play.
  if (isAudio(url)) {
    event.respondWith((async () => {
      const hit = await audioFromCache(request, url);
      if (hit) return hit;
      if (request.headers.has('range')) {
        // Uncached + Range: stream straight from the network. No second
        // full download is scheduled here (offline-audio.js fills the cache).
        try { return await fetch(request); }
        catch (e) { return new Response('', { status: 504 }); }
      }
      const ok = await fillAudioCache(url);
      if (ok) {
        const filled = await audioFromCache(request, url);
        if (filled) return filled;
      }
      try { return await fetch(request); }
      catch (e) { return new Response('', { status: 504 }); }
    })());
    return;
  }

  // 2) Pages — network first (fresh content), cache after 3s
  //    or on failure, so offline/slow opens are instant.
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const network = fetch(request).then(res => {
        if (res && res.status === 200) cache.put(request, res.clone());
        return res;
      });
      const timeout = new Promise(r => setTimeout(() => r(null), 3000));
      try {
        const res = await Promise.race([network, timeout]);
        if (res) return res;
      } catch (e) { /* fall through to cache */ }
      const cached = await cache.match(request, { ignoreSearch: true }) ||
                     await cache.match(BASE + 'index.html') ||
                     await cache.match(BASE + 'offline.html');
      if (cached) return cached;
      return network;
    })());
    return;
  }

  // 3) Fonts / Font Awesome — cache first (needed offline).
  if (url.hostname.includes('fonts.googleapis.com') ||
      url.hostname.includes('fonts.gstatic.com') ||
      url.hostname.includes('cdnjs.cloudflare.com')) {
    event.respondWith(
      caches.match(request).then(cached => {
        if (cached) return cached;
        return fetch(request, { mode: 'cors' }).then(response => {
          if (response && (response.status === 200 || response.type === 'opaque')) {
            caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
          }
          return response;
        }).catch(() => new Response('', { status: 408 }));
      })
    );
    return;
  }

  // 4) Everything else same-origin (JS/CSS/data/images) —
  //    stale-while-revalidate: instant from cache, refreshed
  //    in the background; install precache keeps it current.
  if (url.origin === self.location.origin) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request, { ignoreSearch: true });
      const network = fetch(request).then(res => {
        if (res && res.status === 200) cache.put(request, res.clone());
        return res;
      }).catch(() => null);
      if (cached) {
        event.waitUntil(network);
        return cached;
      }
      const res = await network;
      return res || new Response('', { status: 504 });
    })());
  }
});

// Luna Korean — background girl-voice audio download for offline use.
// Invisible: no UI change. Downloads each audio file once, slowly and
// sequentially, into the service worker's persistent audio cache so
// playback is instant and the whole site works without internet.
// Skips entirely on Data Saver or slow (2G/3G) connections.
// 2026-12-19: the loader now yields to playback — it does not start the
// next file while any audio element is playing/buffering/seeking, and
// resumes ~5s after audio activity stops. (A file already in flight
// finishes; the pause takes effect between files.)
(function () {
  if (window.__lunaOfflineAudioStarted) return;
  window.__lunaOfflineAudioStarted = true;
  if (!('serviceWorker' in navigator) || !('caches' in window)) return;

  // ---- Playback activity tracking (no UI, no change to how audio plays) ----
  var GRACE_MS = 5000;           // resume this long after the last audio activity
  var POLL_MS = 1000;            // re-check interval while audio is playing
  var MEDIA_EVENTS = ['play', 'playing', 'waiting', 'seeking', 'seeked', 'pause',
                      'ended', 'stalled', 'error', 'emptied', 'abort'];
  var lastActivity = 0;
  var active = new Set();        // media elements that may be playing right now
  var watched = typeof WeakSet === 'function' ? new WeakSet() : null;

  function isMedia(el) { return !!el && typeof el.paused === 'boolean'; }

  function onMedia(e) {
    var el = e && e.target;
    if (!isMedia(el)) return;    // ignore e.g. <img> errors seen in capture phase
    lastActivity = Date.now();
    active.add(el);
  }

  function watch(el) {
    if (!watched || watched.has(el)) return;
    watched.add(el);
    for (var i = 0; i < MEDIA_EVENTS.length; i++) el.addEventListener(MEDIA_EVENTS[i], onMedia);
  }

  try {
    // Elements in the page: media events don't bubble, but the capture phase sees them.
    for (var k = 0; k < MEDIA_EVENTS.length; k++) document.addEventListener(MEDIA_EVENTS[k], onMedia, true);
    // Detached `new Audio()` elements never reach document, so also see play() calls.
    if (window.HTMLMediaElement && HTMLMediaElement.prototype && HTMLMediaElement.prototype.play) {
      var origPlay = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        try { watch(this); active.add(this); lastActivity = Date.now(); } catch (e) {}
        return origPlay.apply(this, arguments);
      };
    }
  } catch (e) { /* tracking is best-effort; the loader still works without it */ }

  // 0 when idle, otherwise ms to wait before checking again.
  function busyFor() {
    var playing = false;
    active.forEach(function (el) {
      if (el.paused || el.ended || el.error) active.delete(el);
      else playing = true;
    });
    if (playing) return POLL_MS;
    var left = GRACE_MS - (Date.now() - lastActivity);
    return left > 0 ? left : 0;
  }

  var FILES = [
    'slang-audio.mp3',
    'listening-audio.mp3',
    'challenge-audio.mp3',
    'challenge-sentence-audio.mp3',
  ];
  for (var s = 0; s <= 39; s++) FILES.push('story-audio/story' + s + '.mp3');
  for (var w = 1; w <= 8; w++) FILES.push('luna-words-' + w + '.mp3');
  for (var n = 1; n <= 12; n++) FILES.push('luna-sents-' + n + '.mp3');

  var state = { done: 0, total: FILES.length, failed: 0, finished: false };
  window.__lunaOfflineAudio = state;
  function save() {
    try {
      localStorage.setItem('luna-offline-audio-v1', JSON.stringify({
        done: state.done, total: state.total, failed: state.failed,
        finished: state.finished, updated: Date.now()
      }));
    } catch (e) {}
  }

  function connectionOk() {
    if (!navigator.onLine) return false;
    var c = navigator.connection;
    if (c) {
      if (c.saveData) return false;
      if (c.type === 'cellular') return false;
      if (c.effectiveType && /^(slow-2g|2g|3g)$/.test(c.effectiveType)) return false;
    }
    return true;
  }

  function waitVisible() {
    if (!document.hidden) return Promise.resolve();
    return new Promise(function (resolve) {
      document.addEventListener('visibilitychange', function h() {
        if (!document.hidden) {
          document.removeEventListener('visibilitychange', h);
          resolve();
        }
      });
    });
  }

  // Wait until the page is visible AND no audio is playing (+ grace period).
  async function gate() {
    for (;;) {
      await waitVisible();
      var ms = busyFor();
      if (ms <= 0) return;
      await new Promise(function (resolve) {
        setTimeout(resolve, Math.min(Math.max(ms, 250), POLL_MS));
      });
    }
  }

  // Never bulk-download on a study page, or on a phone that can't say whether it
  // is on Wi-Fi or mobile data. Clips still load one by one as they are played.
  function bulkAllowed() {
    if (/daily-challenge/.test(location.pathname)) return false;
    var c = navigator.connection;
    if (!(c && c.type) && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)) return false;
    return true;
  }

  async function run() {
    if (!bulkAllowed() || !connectionOk()) return;
    try {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) {
        await new Promise(function (resolve) {
          var t = setTimeout(resolve, 8000);
          navigator.serviceWorker.addEventListener('controllerchange', function h() {
            clearTimeout(t);
            navigator.serviceWorker.removeEventListener('controllerchange', h);
            resolve();
          });
        });
      }
      if (!navigator.serviceWorker.controller) return; // next visit will cache
      if (navigator.storage && navigator.storage.persist) {
        navigator.storage.persist().catch(function () {});
      }
      var cache = await caches.open('luna-audio-v1');
      for (var i = 0; i < FILES.length; i++) {
        await gate();
        if (!connectionOk()) return; // resumes on a later visit
        var abs = new URL(FILES[i], document.baseURI).href;
        try {
          var hit = await cache.match(abs, { ignoreSearch: true });
          if (!hit) {
            var res = await fetch(abs, { credentials: 'omit' });
            if (res && res.body) { try { await res.body.cancel(); } catch (e) {} }
            hit = await cache.match(abs, { ignoreSearch: true });
            if (!hit) { state.failed++; save(); continue; }
          }
          state.done++;
        } catch (e) {
          state.failed++;
        }
        save();
      }
      state.finished = state.failed === 0;
      save();
    } catch (e) { /* silent: runtime caching still covers played audio */ }
  }

  function start() {
    if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 8000 });
    else setTimeout(run, 3000);
  }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();

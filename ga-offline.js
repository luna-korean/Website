// Luna GA offline queue — 2026-12-18
// Records page_view (open) + user_engagement (time used) on the device,
// then sends them to Google Analytics as soon as there is internet.
// Works on the website, the web app (PWA) and inside the offline APK.
// Only opens + duration are recorded, not every tap.
(function () {
  'use strict';
  var CFG = window.LUNA_GA || {};
  var ID = CFG.id || 'G-HXDL0DSDGH';
  var APP = CFG.app || 'site'; // 'site' | 'app'
  var QKEY = 'luna-ga-queue-v1';
  var CIDKEY = 'luna-ga-cid-v1';
  var MAXQ = 500;
  var MAXAGE = 30 * 24 * 3600 * 1000; // keep queued events up to 30 days

  // Inside a Luna page's frame: let the parent record it, so there is only one queue and one sender.
  try {
    if (window.parent !== window && window.parent.lunaGAView) {
      window.parent.lunaGAView(CFG.location || location.href.split('#')[0], CFG.title || document.title);
      return;
    }
  } catch (e) {}

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  // Stable anonymous id so GA can tell new vs returning visitors.
  var cid = read(CIDKEY);
  if (!cid) {
    cid = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
      : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
          var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
          return v.toString(16);
        });
    store(CIDKEY, cid);
  }

  function platform() {
    if (location.protocol === 'file:') return APP + '-apk';
    if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) return APP + '-installed';
    return APP + '-web';
  }
  function localDate(t) {
    var d = new Date(t), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function queue() {
    try { return JSON.parse(read(QKEY) || '[]'); } catch (e) { return []; }
  }
  function save(q) { store(QKEY, JSON.stringify(q.slice(-MAXQ))); }

  function enqueue(name, params) {
    var now = Date.now();
    var q = queue().filter(function (e) { return now - e.t < MAXAGE; });
    var p = params || {};
    p.event_date = localDate(now);          // real day it happened, even if sent later
    p.luna_platform = platform();
    p.was_offline = navigator.onLine ? 0 : 1;
    q.push({ t: now, name: name, params: p });
    save(q);
    flush();
  }

  // ---- sending ----
  var sending = false, gtagReady = false;
  function ensureGtag(cb) {
    if (gtagReady) return cb();
    window.dataLayer = window.dataLayer || [];
    if (!window.gtag) window.gtag = function () { window.dataLayer.push(arguments); };
    var done = false;
    var finish = function () {
      if (done) return; done = true;
      window.gtag('js', new Date());
      window.gtag('config', ID, { send_page_view: false, client_id: cid });
      gtagReady = true; cb();
    };
    if (document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
      // Site already loads gtag.js; just add our config (no auto page_view).
      return finish();
    }
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    s.onload = finish;
    s.onerror = function () { /* stay queued, retry later */ };
    document.head.appendChild(s);
    setTimeout(function () { if (!done && navigator.onLine) finish(); }, 4000);
  }

  function flush() {
    if (sending || !navigator.onLine) return;
    if (!queue().length) return;
    sending = true;
    ensureGtag(function () {
      var q = queue();
      if (!q.length) { sending = false; return; }
      var ev = q[0], settled = false;
      var next = function (ok) {
        if (settled) return; settled = true;
        if (ok) { var rest = queue(); rest.shift(); save(rest); }
        sending = false;
        if (ok && queue().length) flush();
      };
      var params = {};
      for (var k in ev.params) params[k] = ev.params[k];
      params.send_to = ID;
      params.event_callback = function () { next(true); };
      params.event_timeout = 3000;
      try { window.gtag('event', ev.name, params); }
      catch (e) { next(false); return; }
      setTimeout(function () { next(false); }, 3500); // no callback = keep for retry
    });
  }

  // Views of screens that do not load their own page (home sections and stories).
  window.lunaGAView = function (url, title) { enqueue('page_view', { page_title: title, page_location: url }); };

  // ---- what we record: open + time used ----
  var startedAt = Date.now(), visibleSince = document.hidden ? null : Date.now(), engaged = 0;
  enqueue('page_view', {
    page_title: CFG.title || document.title,
    page_location: CFG.location || (location.protocol === 'file:' ? 'https://luna-app-1-sooty.vercel.app/' : location.href.split('#')[0])
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (visibleSince) { engaged += Date.now() - visibleSince; visibleSince = null; }
      reportEngagement();
    } else { visibleSince = Date.now(); flush(); }
  });
  window.addEventListener('pagehide', function () {
    if (visibleSince) { engaged += Date.now() - visibleSince; visibleSince = null; }
    reportEngagement();
  });
  var reported = 0;
  function reportEngagement() {
    var delta = engaged - reported;
    if (delta < 1000) return;
    reported = engaged;
    enqueue('user_engagement', { engagement_time_msec: delta });
  }

  window.addEventListener('online', flush);
  setInterval(flush, 30000);
  flush();
})();

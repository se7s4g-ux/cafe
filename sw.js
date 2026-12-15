function arOnly(s){ s=(s==null?'':String(s)); var p=s.split('|').map(function(x){return x.trim();}).filter(function(x){return x.length>0;}); if(p.length<2) return s; var a=p.filter(function(x){return /[\u0600-\u06FF]/.test(x);}); return a.length?a.join(' - '):p[0]; }
// Service worker: installable app + order alerts that arrive with the screen locked (Web Push).
// The push itself carries no data: we wake, ask the backend for the last 3 minutes of
// orders using this device's own token, and show the notification.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function () {});

function cfgOpen() { return caches.open('cafe-cfg'); }
function cfgPut(k, v) { return cfgOpen().then(function (c) { return c.put('/' + k, new Response(String(v))); }); }
function cfgGet(k) { return cfgOpen().then(function (c) { return c.match('/' + k); }).then(function (r) { return r ? r.text() : ''; }); }

self.addEventListener('message', function (e) {
  var d = e.data || {};
  if (d.ntok && d.api) e.waitUntil(cfgPut('dev', String(d.ntok) + '\n' + String(d.api)));
  if (typeof d.icon === 'string' && /^(data:image\/|https:\/\/)/.test(d.icon) && d.icon.length < 200000) e.waitUntil(cfgPut('icon', d.icon));
});

self.addEventListener('push', function (e) {
  // A hint only. Foreground Staff still reads its own authenticated list.
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(function (pages) {
    pages.forEach(function (page) {
      if (page.visibilityState === 'visible') page.postMessage({ type: 'ov-orders-changed' });
    });
  }).catch(function () {}));
  e.waitUntil((async function () {
    var items = [], dev = '';
    try { dev = await cfgGet('dev'); } catch (err) {}
    var parts = dev.split('\n'), ntok = parts[0] || '', api = parts[1] || '';
    try {
      if (ntok && api) {
        var r = await fetch(api + (api.indexOf('?') >= 0 ? '&' : '?') + 'api=pend&n=' + encodeURIComponent(ntok), { cache: 'no-store' });
        var j = await r.json();
        if (j && j.ok && j.items) items = j.items;
      }
    } catch (err) {}
    var icon = '';
    try { icon = await cfgGet('icon'); } catch (err) {}
    if (!icon) icon = self.registration.scope + 'icon-192.png';
    var shown = 0;
    for (var i = 0; i < items.length; i++) {
      var x = items[i], title, body = 'افتح شاشة الطلبات';
      if (x.type === 'order') title = '🛎 طلب جديد — طاولة ' + x.table;
      else if (x.type === 'waiter') title = '🔔 نداء نادل — طاولة ' + x.table;
      else title = '🧾 طلب فاتورة — طاولة ' + x.table;
      if (x.type === 'order' && x.items && x.items.length) body = x.items.map(function (it) { return it.q + '× ' + arOnly(it.n); }).join('، ') + ' — ' + x.total;
      else if (x.type === 'bill' && x.items && x.items[0]) body = 'الدفع: ' + arOnly(x.items[0].n);
      try {
        await self.registration.showNotification(title, { body: body, icon: icon, tag: 'r-' + x.id, renotify: true, requireInteraction: true, vibrate: [300, 120, 300, 120, 300], lang: 'ar', dir: 'rtl', data: { url: './' } });
        shown++;
      } catch (err) {}
    }
    if (!shown) {
      try { await self.registration.showNotification('طلب جديد', { body: 'افتح شاشة الطلبات', icon: icon, tag: 'r-new', renotify: true, requireInteraction: true, vibrate: [300, 120, 300], lang: 'ar', dir: 'rtl', data: { url: './' } }); } catch (err) {}
    }
    try { await cfgPut('last', String(Date.now()) + '|' + items.length + '|' + shown); } catch (err) {}
  })());
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(function (l) { return l.length ? l[0].focus() : self.clients.openWindow('./'); }));
});

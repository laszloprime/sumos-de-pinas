/* Sumos de Piñas — service worker (PWA, actualizaciones automáticas) */
'use strict';
var VERSION = 'pwa-5';
var PREFIX = 'sumos-3d-';
var CACHE = PREFIX + VERSION;
var SCOPE = new URL(self.registration.scope).pathname;
var INDEX = SCOPE + 'index.html';
var PRECACHE = ['./', './index.html', './manifest.webmanifest', './pwa.js', './src/style.css', './src/main.js', './src/models.js', './src/stages.js', './src/moves.js', './lib/three.module.min.js', './lib/RoomEnvironment.js', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];
// Rutas de este scope que maneja OTRO service worker (la versión 3D tiene el suyo)
var EXCLUDE = [];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(PRECACHE.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf(PREFIX) === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function isCode(req, url) {
  if (req.mode === 'navigate' || req.destination === 'document' || req.destination === 'script' || req.destination === 'style') return true;
  return /\.(html?|js|mjs|css|webmanifest|json)$/i.test(url.pathname) || url.pathname.slice(-1) === '/';
}

// Red primero (revalidando con el servidor); si no hay red, lo último guardado.
function networkFirst(req) {
  return caches.open(CACHE).then(function (cache) {
    return fetch(req, { cache: 'no-cache' }).then(function (res) {
      if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    }).catch(function () {
      return cache.match(req).then(function (hit) {
        if (hit) return hit;
        return cache.match(req, { ignoreSearch: true }).then(function (hit2) {
          if (hit2) return hit2;
          if (req.mode === 'navigate') return cache.match(INDEX).then(function (i) { return i || cache.match('./'); });
        });
      }).then(function (r) { return r || Response.error(); });
    });
  });
}

// Caché primero para recursos pesados (imágenes, audio, fuentes), actualizando en segundo plano.
function cacheFirst(req) {
  return caches.open(CACHE).then(function (cache) {
    return cache.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
        return res;
      }).catch(function () { return hit || Response.error(); });
      return hit || net;
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf(SCOPE) !== 0) return;
  for (var i = 0; i < EXCLUDE.length; i++) if (url.pathname.indexOf(EXCLUDE[i]) === 0) return;
  if (/\/sw\.js$/.test(url.pathname)) return; // el navegador gestiona el propio SW
  e.respondWith(isCode(req, url) ? networkFirst(req) : cacheFirst(req));
});

self.addEventListener('message', function (e) { if (e.data === 'skipWaiting') self.skipWaiting(); });

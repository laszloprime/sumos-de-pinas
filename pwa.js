/* Sumos de Piñas — PWA: instalación, actualizaciones automáticas y etiqueta de versión */
(function () {
  'use strict';
  var APP_VERSION = 'v1.3';
  var IS_3D = /\/3d\/?/.test(location.pathname.replace(/index\.html$/, ''));

  // --- estilos: áreas seguras (notch), etiqueta de versión y aviso de actualización ---
  var css = ''
    + '#pwaVer{position:fixed;right:calc(6px + env(safe-area-inset-right,0px));bottom:calc(3px + env(safe-area-inset-bottom,0px));z-index:50;'
    + 'font:700 11px/1 "Trebuchet MS",Arial,sans-serif;color:rgba(255,255,255,.55);pointer-events:none;text-shadow:0 1px 2px #000;letter-spacing:.5px}'
    + '#pwaToast{position:fixed;left:50%;top:calc(4px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:10000;'
    + 'background:#ffd23f;color:#2a0d12;border:2px solid #3a0e12;border-radius:999px;padding:4px 10px;font:900 12px/1.2 "Trebuchet MS",Arial,sans-serif;max-width:70vw;white-space:nowrap;'
    + 'box-shadow:0 2px 0 #3a0e12,0 3px 10px rgba(0,0,0,.5);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'
    + '#pwaToast:active{transform:translateX(-50%) translateY(2px)}'
    + '#pwaToast.mini{padding:2px 7px;font-size:11px;opacity:.85}'
    + '#pwaToast.hidden{display:none}';
  if (IS_3D) {
    // La interfaz 3D es HTML: la metemos dentro de las áreas seguras (los controles usan getBoundingClientRect, así que siguen bien)
    css += '#ui{top:env(safe-area-inset-top,0px)!important;right:env(safe-area-inset-right,0px)!important;'
      + 'bottom:env(safe-area-inset-bottom,0px)!important;left:env(safe-area-inset-left,0px)!important}';
  }
  var st = document.createElement('style'); st.id = 'pwaStyle'; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  function ready(fn) { if (document.body) fn(); else document.addEventListener('DOMContentLoaded', fn); }

  // --- etiqueta de versión: solo en la pantalla principal ---
  ready(function () {
    var v = document.createElement('div'); v.id = 'pwaVer'; v.textContent = APP_VERSION + (IS_3D ? ' 3D' : '');
    document.body.appendChild(v);
    if (IS_3D) {
      var t = document.getElementById('title');
      var upd = function () { v.style.display = (!t || t.classList.contains('show')) ? '' : 'none'; };
      if (t && window.MutationObserver) new MutationObserver(upd).observe(t, { attributes: true, attributeFilter: ['class'] });
      upd();
    } else if (window.__game) {
      var u2 = function () { try { v.style.display = (window.__game.scene === 'title') ? '' : 'none'; } catch (_) {} requestAnimationFrame(u2); };
      u2();
    }
  });

  // --- aviso "nueva actualización": arriba al centro, chico; nunca durante una pelea; se achica solo a los ~6 s ---
  var pending = false, toastEl = null, miniT = 0;
  function screen() {
    try {
      if (IS_3D) return window.__game ? window.__game.state : 'loading';
      return window.__game ? window.__game.scene : 'title';
    } catch (_) { return 'title'; }
  }
  function allowed() {
    var s = screen();
    // solo en título, selección de luchador o resultado (la clásica muestra el resultado en 'match')
    return s === 'title' || s === 'chars' || s === 'result' || s === 'ending' || (!IS_3D && s === 'match');
  }
  function place() {
    if (!toastEl) return;
    var ok = pending && allowed();
    toastEl.classList.toggle('hidden', !ok);
  }
  function toast() {
    pending = true;
    ready(function () {
      if (!toastEl) {
        var b = document.createElement('button'); b.id = 'pwaToast'; b.type = 'button';
        b.textContent = '¡Nueva actualización! Tocá para recargar';
        b.addEventListener('click', function (e) { e.stopPropagation(); location.reload(); });
        b.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        b.addEventListener('touchstart', function (e) { e.stopPropagation(); }, { passive: true });
        document.body.appendChild(b);
        toastEl = b;
        miniT = setTimeout(function () { if (!toastEl) return; toastEl.classList.add('mini'); toastEl.textContent = '↻ Actualizar'; toastEl.setAttribute('aria-label', 'Nueva actualización: tocá para recargar'); }, 6000);
      }
      place();
    });
  }
  setInterval(place, 400);
  window.__pwaToast = toast;

  // --- service worker ---
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  var hadController = !!navigator.serviceWorker.controller;
  var reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    // solo si ya había un SW antes (es decir, es una actualización, no la primera instalación)
    if (!hadController) { hadController = true; return; }
    toast();
  });
  function start() {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      var check = function () { try { reg.update().catch(function () {}); } catch (_) {} };
      check();
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') check(); });
      window.addEventListener('pageshow', check);
      window.addEventListener('focus', check);
      setInterval(check, 15 * 60 * 1000);
      reg.addEventListener('updatefound', function () {
        var nw = reg.installing; if (!nw) return;
        nw.addEventListener('statechange', function () {
          if ((nw.state === 'installed' || nw.state === 'activated') && navigator.serviceWorker.controller) toast();
        });
      });
      if (reg.waiting && navigator.serviceWorker.controller) toast();
    }).catch(function (e) { if (window.console) console.warn('SW', e); });
  }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();

/* League portal click-through prototype: made-up data, nothing saves. */
window.PROTO_CFG={"homes":{"teacher":{"en":"teacher.en.teach.html"},"admin":{"en":"admin.en.admin.html"},"parent":{"en":"parent.en.p.html"}},"lang":"en","splash":{"shine":{"html":"\u003cbutton type=\"button\" class=\"splash a-shine\" id=\"splash\" aria-label=\"League Academy\">\u003cspan class=\"mark\">\u003cspan class=\"lg\">\u003cimg src=\"assets/logo-gold.png\" alt=\"\">\u003ci class=\"sheen\">\u003c/i>\u003c/span>\u003ci class=\"bar\">\u003cb>\u003c/b>\u003c/i>\u003c/span>\u003c/button>\n  ","js":"(function(){var s=document.getElementById('splash'),b=document.body;if(!s)return;b.classList.add('has-splash');\n  var t=setTimeout(go,1650);\n  function go(){clearTimeout(t);if(s.classList.contains('out'))return;s.classList.add('out');b.classList.add('ready');document.removeEventListener('keydown',go);setTimeout(done,600)}\n  function done(){if(s.parentNode)s.parentNode.removeChild(s);var m=document.querySelector('main');if(m){m.setAttribute('tabindex','-1');m.focus({preventScroll:true})}}\n  s.addEventListener('click',go);document.addEventListener('keydown',go);\n  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){clearTimeout(t);t=setTimeout(go,600)}\n  if(history.replaceState)history.replaceState(null,'',location.pathname+location.search.replace(/[?&]hello=1/,'').replace(/^&/,'?'))})();"},"rise":{"html":"\u003cbutton type=\"button\" class=\"splash a-rise\" id=\"splash\" aria-label=\"League Academy\">\u003cspan class=\"mark\">\u003cimg class=\"crest\" src=\"assets/crest-gold.png\" alt=\"\">\u003ci class=\"rule\">\u003c/i>\u003cspan class=\"wm\">\u003cimg src=\"assets/wordmark-gold.png\" alt=\"\">\u003c/span>\u003c/span>\u003c/button>\n  ","js":"(function(){var s=document.getElementById('splash'),b=document.body;if(!s)return;b.classList.add('has-splash');\n  var t=setTimeout(go,1600);\n  function go(){clearTimeout(t);if(s.classList.contains('out'))return;s.classList.add('out');b.classList.add('ready');document.removeEventListener('keydown',go);setTimeout(done,600)}\n  function done(){if(s.parentNode)s.parentNode.removeChild(s);var m=document.querySelector('main');if(m){m.setAttribute('tabindex','-1');m.focus({preventScroll:true})}}\n  s.addEventListener('click',go);document.addEventListener('keydown',go);\n  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){clearTimeout(t);t=setTimeout(go,600)}\n  if(history.replaceState)history.replaceState(null,'',location.pathname+location.search.replace(/[?&]hello=1/,'').replace(/^&/,'?'))})();"},"doors":{"html":"\u003cbutton type=\"button\" class=\"splash a-doors\" id=\"splash\" aria-label=\"League Academy\">\u003cspan class=\"door-l\">\u003cspan class=\"dl-logo\">\u003c/span>\u003c/span>\u003cspan class=\"door-r\">\u003cspan class=\"dl-logo\">\u003c/span>\u003c/span>\u003c/button>\n  ","js":"(function(){var s=document.getElementById('splash'),b=document.body;if(!s)return;b.classList.add('has-splash');\n  var t=setTimeout(go,1250);\n  function go(){clearTimeout(t);if(s.classList.contains('out'))return;s.classList.add('out');b.classList.add('ready');document.removeEventListener('keydown',go);setTimeout(done,850)}\n  function done(){if(s.parentNode)s.parentNode.removeChild(s);var m=document.querySelector('main');if(m){m.setAttribute('tabindex','-1');m.focus({preventScroll:true})}}\n  s.addEventListener('click',go);document.addEventListener('keydown',go);\n  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){clearTimeout(t);t=setTimeout(go,600)}\n  if(history.replaceState)history.replaceState(null,'',location.pathname+location.search.replace(/[?&]hello=1/,'').replace(/^&/,'?'))})();"}},"looks":["pop","notion","glass"],"bar":[{"key":"notion","ko":"노션","en":"Notion"},{"key":"glass","ko":"글라스","en":"Glass"}],"start":"notion","anims":["shine","rise","doors"]};
/* Runs in every page of the static prototype. window.PROTO_CFG (homes, opening animations) is written above by the exporter;
   window.__P (this page: role, lang, look, other-language file) is set inline in the page's <head>. */
(function () {
  'use strict';
  var CFG = window.PROTO_CFG || {}, P = window.__P || {};
  var LOOKS = CFG.looks || ['pop', 'midnight', 'toybox'], BAR = CFG.bar || [{ key: 'midnight', ko: '미드나잇', en: 'Midnight' }, { key: 'toybox', ko: '토이박스', en: 'Toy box' }], START = CFG.start || 'midnight', ANIMS = CFG.anims || ['shine', 'rise', 'doors'];
  var SAVE_MSG = 'Prototype: nothing saves';
  var OFF_MSG = 'Not in this prototype';
  var KEY = 'leagueProto';

  // ---------- storage may throw in the artifact frame: keep pages working and remember choices in window.name ----------
  var realStorage = true;
  function memStore() {
    var d = {};
    return { getItem: function (k) { return Object.prototype.hasOwnProperty.call(d, k) ? d[k] : null; }, setItem: function (k, v) { d[k] = String(v); },
      removeItem: function (k) { delete d[k]; }, clear: function () { d = {}; }, key: function (i) { return Object.keys(d)[i] || null; },
      get length() { return Object.keys(d).length; } };
  }
  ['localStorage', 'sessionStorage'].forEach(function (n) {
    try { var s = window[n]; s.setItem('__proto', '1'); s.removeItem('__proto'); }
    catch (e) { if (n === 'localStorage') realStorage = false; try { Object.defineProperty(window, n, { value: memStore(), configurable: true }); } catch (e2) { /* leave it */ } }
  });
  function readState() {
    var s = null;
    if (realStorage) try { s = JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    if (!s) try { var n = String(window.name || ''); if (n.indexOf(KEY + ':') === 0) s = JSON.parse(n.slice(KEY.length + 1)); } catch (e) { s = null; }
    return s && typeof s === 'object' ? s : {};
  }
  var state = readState();
  if (!BAR.some(function (t) { return t.key === state.look; })) state.look = START; // staff themes only; parent and public pages stay light whatever is picked
  if (ANIMS.indexOf(state.anim) < 0) state.anim = 'shine';
  function save() {
    var t = JSON.stringify(state);
    if (realStorage) try { window.localStorage.setItem(KEY, t); return; } catch (e) { /* fall through */ }
    try { window.name = KEY + ':' + t; } catch (e) { /* nothing */ }
  }

  // ---------- shims: history in a sandbox, dialogs, saves ----------
  ['pushState', 'replaceState'].forEach(function (m) {
    var orig = window.history && window.history[m];
    if (!orig) return;
    window.history[m] = function () { try { return orig.apply(window.history, arguments); } catch (e) { return undefined; } };
  });
  window.alert = function (m) { toast(String(m == null ? '' : m)); };
  window.confirm = function () { return true; };
  window.prompt = function () { return null; };
  // In-page saves (attendance taps, ticks): answer "ok" so the page shows its normal saved toast. Nothing leaves the page.
  // Side panels (data-panel links fetched as fragments) come from the copies saved inside this page.
  var frags = null, lastFrag = null;
  function fragKey(url) {
    var u;
    try { u = new URL(url, 'http://proto.local/'); } catch (e) { return null; }
    ['back', 'theme', 'anim', 'hello'].forEach(function (k) { u.searchParams.delete(k); });
    u.searchParams.sort();
    var q = u.searchParams.toString();
    return u.pathname + (q ? '?' + q : '');
  }
  function fragFor(url) {
    if (!frags) { frags = {}; var el = document.getElementById('proto-frags'); if (el) try { frags = JSON.parse(el.textContent) || {}; } catch (e) { frags = {}; } }
    var k = fragKey(url), u0 = new URL(url, 'http://proto.local/');
    if (k && frags[k] != null) return frags[k];
    // A new lesson at an hour with no saved copy: any saved form, with this day, start and room filled in.
    if (u0.pathname === '/calendar/new' && u0.searchParams.get('start')) {
      var any = Object.keys(frags).filter(function (x) { return x.indexOf('/calendar/new?') === 0 && x.indexOf('start=') > 0; })[0];
      if (any) return frags[any].replace(/(name="day"[^>]*value=")[^"]*/, '$1' + (u0.searchParams.get('day') || '').replace(/[^\d-]/g, ''))
        .replace(/(name="start_time"[^>]*value=")[^"]*/, '$1' + u0.searchParams.get('start').replace(/[^\d:]/g, ''))
        .replace(/(<option value="Room \d") selected/, '$1')
        .replace('<option value="' + (u0.searchParams.get('room') || '').replace(/[^\w ]/g, '') + '"', '$& selected');
    }
    if (k && frags[k.split('?')[0]] != null) return frags[k.split('?')[0]];
    return null;
  }
  function hasHeader(h, name) {
    if (!h) return false;
    if (typeof h.has === 'function') return h.has(name);
    return Object.keys(h).some(function (k) { return k.toLowerCase() === name; });
  }
  var OFF_FRAG = '<div class="proto-frag-off"><p>' + OFF_MSG + '</p><p><button type="button" data-close>Close</button></p></div>';
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || String(input || '');
    var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    if (/^(https?:)?\/\//i.test(url) && url.indexOf(location.origin + '/') !== 0) return Promise.reject(new TypeError('Prototype: no outside requests'));
    var html = function (t) { return Promise.resolve(new Response(t, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } })); };
    var fragment = hasHeader(init && init.headers, 'x-fragment');
    if (method === 'GET') {
      var f = fragFor(url);
      if (f != null) { lastFrag = f; return html(f); }
      if (fragment) return html(OFF_FRAG);
      return Promise.resolve(new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }));
    }
    if (fragment) { setTimeout(function () { toast(SAVE_MSG); }, 30); return html(lastFrag || OFF_FRAG); }
    return Promise.resolve(new Response('{"ok":true}', { status: 200, headers: { 'content-type': 'application/json' } }));
  };
  // form.submit() skips the submit event; send one so the same rules apply.
  try {
    HTMLFormElement.prototype.submit = function () {
      var ev; try { ev = new Event('submit', { bubbles: true, cancelable: true }); } catch (x) { ev = document.createEvent('Event'); ev.initEvent('submit', true, true); }
      this.dispatchEvent(ev);
    };
  } catch (e) { /* leave it */ }
  if (navigator.sendBeacon) try { navigator.sendBeacon = function () { return true; }; } catch (e) { /* read-only */ }

  // ---------- helpers ----------
  function toast(msg) {
    if (!document.body) return;
    var t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.className = 'toast'; t.style.display = 'block';
    clearTimeout(toast.timer); toast.timer = setTimeout(function () { t.style.display = 'none'; }, 2400);
  }
  function go(href) { if (href) window.location.href = href; }
  function setLookClasses(look) {
    if (look !== 'pop' && (P.role === 'parent' || P.role === 'public' || P.landing || document.querySelector('.xp, .aj, .sp-home'))) look = 'pop'; // parent pages and the public form stay light, as in the portal
    var els = [document.documentElement];
    if (document.body) els.push(document.body);
    els = els.concat([].slice.call(document.querySelectorAll(LOOKS.map(function (l) { return '.t-' + l; }).join(', '))));
    els.forEach(function (el) {
      if (!el.classList) return;
      var had = LOOKS.some(function (l) { return el.classList.contains('t-' + l); });
      if (!had) return;
      LOOKS.forEach(function (l) { el.classList.remove('t-' + l); });
      el.classList.add('t-' + look);
    });
    // The page's own theme switcher shows the same choice.
    [].forEach.call(document.querySelectorAll('.sp-appear select'), function (s) { s.value = look; });
    [].forEach.call(document.querySelectorAll('.thm-o'), function (o) {
      var on = o.value === look; o.setAttribute('aria-pressed', on ? 'true' : 'false');
      var sw = on && o.querySelector('.thm-sw');
      if (sw) { var c = [sw.style.getPropertyValue('--s0'), sw.style.getPropertyValue('--s1')].concat([].map.call(sw.children, function (i) { return i.style.background; }));
        [].forEach.call(document.querySelectorAll('.thm-dots'), function (d) { [].forEach.call(d.children, function (i, n) { i.style.background = c[n]; }); }); }
    });
  }
  // A theme has its own saved file only where the page itself differs; otherwise this file just changes its classes.
  function otherFile(look) { return !!(P.looks && P.looks[look] && look !== P.look && P.looks[look] !== P.looks[P.look]); }
  function applyLook(look, fromBar) {
    state.look = look; save();
    if (otherFile(look)) { go(P.looks[look]); return; }
    setLookClasses(look);
    if (fromBar) markBar();
  }
  function playSplash(anim) {
    var sp = CFG.splash && CFG.splash[anim];
    if (!sp || !document.body) return false;
    var old = document.getElementById('splash');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    document.body.classList.remove('ready');
    document.body.insertAdjacentHTML('beforeend', sp.html);
    var s = document.createElement('script');
    s.textContent = sp.js;
    document.body.appendChild(s);
    return true;
  }
  var MAIN = CFG.lang || 'en';
  function staffLang() { return P.role && P.role !== 'parent' ? P.lang : (state.lang === 'en' || state.lang === 'ko' ? state.lang : MAIN); }
  function homeOf(role) {
    var h = (CFG.homes || {})[role] || {};
    return role === 'parent' ? (h[MAIN] || h.ko || h.en) : (h[staffLang()] || h[MAIN] || h.ko || h.en);
  }

  // ---------- the bar ----------
  var bar;
  function el(tag, attrs, html) { var e = document.createElement(tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }
  function buildBar() {
    return; // no prototype bar (Charlie, 21 Dec 2026: "i don't like the bottom prototype bar"): the look is picked under Appearance at the top, the logo leads back
    var roles = [['teacher', '선생님', 'Teacher'], ['admin', '관리자', 'Admin'], ['parent', '학부모', 'Parent']];
    var html = '<button type="button" class="pb-tab" aria-expanded="false" aria-controls="pb-panel"><i aria-hidden="true"></i>Prototype</button>'
      + '<div class="pb-panel" id="pb-panel"><b class="pb-title">Prototype</b>'
      + '<div class="pb-group" title="View as"><div class="pb-label">View as</div><div class="pb-seg pb-roles">'
      + roles.map(function (r) { return '<a href="' + homeOf(r[0]) + '" data-role="' + r[0] + '"' + (P.role === r[0] ? ' class="on" aria-current="page"' : '') + '>' + r[2] + '</a>'; }).join('')
      + '</div></div><div class="pb-group" title="Look"><div class="pb-label">Look</div><div class="pb-seg pb-looks">'
      + BAR.map(function (t) { return '<button type="button" data-look="' + t.key + '" title="' + t.en + '">' + t.en + '</button>'; }).join('')
      + '</div></div><div class="pb-group" title="Replay opening"><div class="pb-label">Opening</div><div class="pb-seg pb-anims">'
      + ANIMS.map(function (a) { return '<button type="button" data-anim="' + a + '" title="Replay"' + (CFG.splash && CFG.splash[a] ? '' : ' disabled') + '>&#9656; ' + a.charAt(0).toUpperCase() + a.slice(1) + '</button>'; }).join('')
      + '</div></div><div class="pb-row">'
      + (P.other ? '<a class="pb-lang" href="' + P.other + '" data-lang="' + (P.lang === 'en' ? 'ko' : 'en') + '">' + (P.lang === 'en' ? '한국어' : 'English') + '</a>' : '')
      + '<a class="pb-start" href="index.html">Start over</a></div>'
      + '<button type="button" class="pb-x" aria-label="Hide" title="Hide">&#8211;</button></div>';
    bar = el('div', { id: 'proto-bar', 'class': 'proto-bar', role: 'region', 'aria-label': 'Prototype' }, html);
    document.body.appendChild(bar);
    document.body.classList.add('has-proto-bar');
    var wide = isWide();
    setOpen(wide ? state.bar !== 'closed' : false, true);
    bar.querySelector('.pb-tab').addEventListener('click', function () { setOpen(true); });
    bar.querySelector('.pb-x').addEventListener('click', function () { setOpen(false); });
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button, a');
      if (!b || !bar.contains(b)) return;
      if (b.dataset.look) { applyLook(b.dataset.look, true); }
      else if (b.dataset.anim) { state.anim = b.dataset.anim; save(); markBar(); if (!isWide()) setOpen(false); playSplash(b.dataset.anim); }
      else if (b.dataset.lang) { state.lang = b.dataset.lang; save(); }
      else if (b.classList.contains('pb-start')) { delete state.lang; save(); }
    });
    document.addEventListener('click', function (e) {
      if (!isWide() && bar.getAttribute('data-open') === '1' && !bar.contains(e.target)) setOpen(false);
    });
    markBar();
  }
  function isWide() { return !!(window.matchMedia && window.matchMedia('(min-width: 1000px)').matches); }
  function setOpen(open, quiet) {
    if (!bar) return;
    bar.setAttribute('data-open', open ? '1' : '0');
    bar.querySelector('.pb-tab').setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!quiet && isWide()) { state.bar = open ? 'open' : 'closed'; save(); }
  }
  function markBar() {
    if (!bar) return;
    [].forEach.call(bar.querySelectorAll('[data-look]'), function (b) { var on = b.dataset.look === state.look; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    [].forEach.call(bar.querySelectorAll('[data-anim]'), function (b) { b.classList.toggle('on', b.dataset.anim === state.anim); });
  }

  // ---------- links and forms that cannot work in a static copy ----------
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var off = t.closest('a[data-proto-off]');
    // A link that opens a side panel in place is the page's to handle (its panel comes from the saved copy).
    if (off && !off.hasAttribute('data-panel') && !off.hasAttribute('data-fragment')) { e.preventDefault(); e.stopPropagation(); toast(OFF_MSG); return; }
    var p = t.closest('[data-proto]');
    if (p && !p.closest('#proto-bar')) { e.preventDefault(); toast(SAVE_MSG); }
  }, true);
  window.addEventListener('submit', function (e) {
    var f = e.target, act = (f && f.getAttribute && f.getAttribute('data-proto-action')) || '';
    if (act === '/lang') { e.preventDefault(); if (P.other) { state.lang = P.lang === 'en' ? 'ko' : 'en'; save(); go(P.other); } else toast(OFF_MSG); return; }
    if (act === '/logout') { e.preventDefault(); delete state.lang; save(); go('index.html'); return; }
    if (e.defaultPrevented) return; // the page handled it itself (and its fetch was answered "ok")
    e.preventDefault();
    var g = document.getElementById('going'); if (g) g.className = 'going';
    toast(String(f.getAttribute('method') || 'get').toLowerCase() === 'get' ? OFF_MSG : SAVE_MSG);
  });
  // Some frames block real form submission (no submit event at all), so submit buttons and Enter send our own submit event.
  function fakeSubmit(form, e) {
    e.preventDefault();
    if (form.checkValidity && !form.checkValidity()) { if (form.reportValidity) form.reportValidity(); return; }
    var ev;
    try { ev = new Event('submit', { bubbles: true, cancelable: true }); } catch (x) { ev = document.createEvent('Event'); ev.initEvent('submit', true, true); }
    form.dispatchEvent(ev);
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('button, input[type="submit"], input[type="image"]');
    if (!b || b.closest('#proto-bar') || b.disabled) return;
    var type = (b.getAttribute('type') || (b.tagName === 'BUTTON' ? 'submit' : b.type)).toLowerCase();
    if (type !== 'submit' && type !== 'image') return;
    var form = b.form || b.closest('form');
    if (form) fakeSubmit(form, e);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.defaultPrevented || e.isComposing) return;
    var t = e.target;
    if (!t || t.tagName !== 'INPUT' || /^(button|submit|checkbox|radio|file|reset|image)$/i.test(t.type)) return;
    if (t.form) fakeSubmit(t.form, e);
  });

  // Appearance's colour theme list changes the prototype's theme in place (nothing is saved anywhere).
  document.addEventListener('change', function (e) {
    var s = e.target;
    if (!s || !s.closest || !s.closest('.sp-appear') || s.name !== 'theme') return;
    e.stopPropagation();
    if (BAR.some(function (t) { return t.key === s.value; })) applyLook(s.value, false);
  }, true);
  // The page's own theme switcher changes the prototype's theme (nothing is saved anywhere).
  document.addEventListener('click', function (e) {
    var o = e.target.closest && e.target.closest('.thm-o');
    if (!o) return;
    e.preventDefault(); e.stopPropagation();
    if (BAR.some(function (t) { return t.key === o.value; })) applyLook(o.value, true);
  }, true);

  // One look only (PROTO_THEMES): nothing to pick, so Appearance hides.
  if (BAR.length < 2) document.documentElement.classList.add('pl-one');
  // ---------- start ----------
  window.PROTO = {
    // Right after <body> opens: the chosen look before anything paints, and the opening animation when coming in from the start page.
    early: function () {
      // A toast holder before the page's own scripts run (some look it up while the page is still loading).
      if (!document.getElementById('toast') && document.body) { var t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('data-proto-toast', ''); document.body.appendChild(t); }
      if (otherFile(state.look)) { window.location.replace(P.looks[state.look]); return; }
      setLookClasses(state.look);
      if (window.location.hash === '#hello') {
        if (playSplash(state.anim)) { try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) { /* sandbox */ } }
      }
    },
    toast: toast, state: function () { return state; }, play: playSplash,
  };
  function ready() {
    if (!otherFile(state.look)) setLookClasses(state.look);
    if (document.querySelector('[data-proto-toast]')) [].forEach.call(document.querySelectorAll('#toast:not([data-proto-toast])'), function (t) { t.parentNode.removeChild(t); });
    buildBar();
    // Landing page: remember which language a staff door should open in.
    [].forEach.call(document.querySelectorAll('a.proto-enter'), function (a) {
      a.addEventListener('click', function () { delete state.lang; save(); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
/* League: every page of this sample says it is a sample and points staff to the real calendar. */
(function () {
  'use strict';
  function addNote() {
    if (document.getElementById('sample-note')) return;
    var n = document.createElement('div');
    n.id = 'sample-note'; n.setAttribute('role', 'note');
    n.style.cssText = 'position:relative;z-index:50;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:center;padding:9px 14px;background:#F0BE52;color:#002366;font:600 14px/1.4 Inter,"Noto Sans KR",system-ui,sans-serif;text-align:center';
    n.innerHTML = '<span>샘플 화면입니다. 저장되지 않아요. <span lang="en">Sample, nothing saves.</span></span><a href="/desk/" data-real style="background:#002366;color:#fff;padding:6px 12px;text-decoration:none">실제 캘린더 열기</a>';
    n.querySelector('a').addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); window.location.href = '/desk/'; }, true);
    document.body.insertBefore(n, document.body.firstChild);
  }
  if (document.body) addNote(); else document.addEventListener('DOMContentLoaded', addNote);
})();

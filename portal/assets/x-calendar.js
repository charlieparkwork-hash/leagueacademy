/* Calendar comfort (src/views-calendar.js draws everything; this file only makes it feel like an app).
   - Calendar links (today, arrows, views, dates, filters) swap the calendar in place instead of loading a whole page.
   - A lesson opens in the side panel (a bottom sheet on a phone); forms in the panel post in place.
   - 꾸미기 (design): choosing a colour or an icon shows at once on the widget (panel and calendar); saving keeps the panel open.
   - Keys: T today, D/W/M views, arrows (or J/K) move, N new lesson, / or Ctrl/Cmd+K quick jump, Esc closes.
   Without this file every link and form still works as a plain page. Nothing is kept in the browser's storage. */
(function start() {
  'use strict';
  // Loaded by a small inline script: wait until the page is all there.
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); return; }
  var root = document.getElementById('cal');
  if (!root || !window.fetch || !window.DOMParser) return;
  var sh = document.getElementById('cal-sheet'), bd = sh.querySelector('.sh-body'), sc = document.getElementById('cal-scrim'),
    pal = document.getElementById('cal-pal'), side = document.getElementById('cal-side'), main = document.getElementById('cal-main'),
    going = document.getElementById('going');
  var phone = window.matchMedia('(max-width:760px)');
  var last = null, ctl = null, tm = null, pushed = false, navCtl = null, palOpen = false, curKey = null, dirty = false;
  document.documentElement.classList.add('js');
  function here() { return location.pathname + location.search; }
  var cur = here();
  function calm() { if (going) going.className = 'going'; }
  function enc(v) { return encodeURIComponent(v); }

  /* ---------- Scrim: behind the quick jump everywhere; behind the sheet and the filter drawer on a phone ---------- */
  function syncScrim() {
    var need = palOpen || (phone.matches && (root.classList.contains('peek-open') || side.classList.contains('on')));
    sc.classList.toggle('top', palOpen);
    if (need) { sc.hidden = false; requestAnimationFrame(function () { sc.classList.add('on'); }); }
    else { sc.classList.remove('on'); setTimeout(function () { if (!sc.classList.contains('on')) sc.hidden = true; }, 220); }
  }
  function drawer(on) { side.classList.toggle('on', on); syncScrim(); }

  /* ---------- Swap the calendar in place ---------- */
  function focusKey() {
    var a = document.activeElement;
    if (!a || !(side.contains(a) || main.contains(a))) return null;
    if (a.name && a.type === 'checkbox') return 'input[name="' + a.name + '"][value="' + String(a.value).replace(/["\\]/g, '\\$&') + '"]';
    if (a.getAttribute('data-key')) return '[data-key="' + a.getAttribute('data-key') + '"]';
    return null;
  }
  function go(url, opt) {
    opt = opt || {};
    if (!opt.keep) dirty = false;
    if (navCtl) navCtl.abort();
    navCtl = window.AbortController ? new AbortController() : null;
    root.classList.add('loading');
    var want = new URL(url, location.href);
    return fetch(want.href, { credentials: 'same-origin', signal: navCtl && navCtl.signal }).then(function (r) {
      if (!r.ok || new URL(r.url).pathname !== want.pathname) throw new Error('nav');
      return r.text();
    }).then(function (html) {
      var d = new DOMParser().parseFromString(html, 'text/html'), n = d.getElementById('cal');
      if (!n) throw new Error('nav');
      var fk = focusKey(), top = side.scrollTop;
      side.innerHTML = n.querySelector('#cal-side').innerHTML;
      main.innerHTML = n.querySelector('#cal-main').innerHTML;
      ['view', 'base', 'd', 'today', 'copied'].forEach(function (k) { root.setAttribute('data-' + k, n.getAttribute('data-' + k) || ''); });
      var keep = ['peek-open', 'js'].filter(function (c) { return root.classList.contains(c); });
      root.className = n.className + (keep.length ? ' ' + keep.join(' ') : '');
      side.scrollTop = top;
      if (d.title) document.title = d.title;
      var to = want.pathname + want.search;
      // keep: the same address drawn again behind an open panel (after a save there), so history stays as it is.
      if (opt.keep) to = cur;
      else if (!opt.pop) {
        if (pushed) { pushed = false; shut(); history.replaceState(null, '', to); }
        else if (opt.replace || to === here()) history.replaceState(null, '', to);
        else history.pushState({ cal: 1 }, '', to);
      }
      cur = to;
      calm(); init();
      if (opt.keep && curKey && !sh.hidden) mark(curKey);
      var f = fk && root.querySelector(fk);
      if (f) f.focus({ preventScroll: true });
      return true;
    }).catch(function (e) {
      if (e && e.name === 'AbortError') return false;
      location.href = want.href; return false;
    });
  }
  window.addEventListener('popstate', function () {
    pushed = false; shut(); // an open panel always sits on its own history step, so any step back or forward leaves it
    if (here() !== cur) go(here(), { pop: true });
  });

  /* ---------- Side panel / bottom sheet ---------- */
  function mark(key) {
    curKey = key || null;
    [].forEach.call(root.querySelectorAll('.sel'), function (x) { x.classList.remove('sel'); });
    if (key) [].forEach.call(root.querySelectorAll('[data-ev]'), function (x) { if (x.getAttribute('data-ev') === key) x.classList.add('sel'); });
  }
  function show() {
    clearTimeout(tm);
    if (sh.hidden && !pushed && history.pushState) { history.pushState({ calSheet: 1 }, ''); pushed = true; }
    sh.hidden = false;
    if (phone.matches) sh.setAttribute('aria-modal', 'true'); else sh.removeAttribute('aria-modal');
    requestAnimationFrame(function () { root.classList.add('peek-open'); syncScrim(); });
  }
  function hide() { if (pushed) { pushed = false; history.back(); return; } shut(); }
  function shut() {
    if (sh.hidden) return;
    root.classList.remove('peek-open'); syncScrim(); mark(null);
    // A look that was tried and not saved: draw the calendar again as it really is.
    if (dirty) { dirty = false; go(here(), { keep: true }); }
    if (ctl) ctl.abort();
    tm = setTimeout(function () { sh.hidden = true; bd.innerHTML = ''; }, 280);
    if (last && last.focus && document.contains(last)) last.focus({ preventScroll: true });
  }
  function put(h, stay) {
    var m = bd.querySelector('.sh-main'), top = stay && m ? m.scrollTop : 0;
    bd.innerHTML = h;
    var t = bd.querySelector('h2'), k = bd.querySelector('.sh[data-key]');
    if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
    if (k && stay) mark(k.getAttribute('data-key'));
    m = bd.querySelector('.sh-main');
    if (m && top) m.scrollTop = top;
  }

  /* ---------- 꾸미기: the chosen colour and icon show at once, on the panel and on the lesson in the calendar ---------- */
  function wear(n, color, glyph) {
    if (color) n.className = (n.className.replace(/(^|\s)c-[a-z]+(?=\s|$)/g, ' ') + ' c-' + color).replace(/\s+/g, ' ').trim();
    if (!glyph) return;
    var b = n.querySelector('.wg-ic');
    if (b) b.innerHTML = glyph.outerHTML;
    else { var w = n.querySelector('svg.wi'); if (w) w.innerHTML = glyph.innerHTML; }
  }
  function tryLook(form) {
    var c = form.querySelector('input[name=color]:checked'), i = form.querySelector('input[name=icon]:checked');
    var glyph = i && i.parentNode.querySelector('svg');
    [].forEach.call(bd.querySelectorAll('.sh,[data-look-head],[data-look-prev]'), function (n) { wear(n, c && c.value, n.classList.contains('sh') ? null : glyph); });
    [].forEach.call(root.querySelectorAll('.sel'), function (n) { if (!n.classList.contains('is-off')) wear(n, c && c.value, glyph); });
    dirty = true;
  }
  bd.addEventListener('change', function (e) { var f = e.target.closest && e.target.closest('[data-look]'); if (f && /^(color|icon)$/.test(e.target.name)) tryLook(f); });
  // One section open at a time.
  bd.addEventListener('toggle', function (e) {
    var d = e.target;
    if (!d.open || !d.classList || !d.classList.contains('sh-sec')) return;
    [].forEach.call(bd.querySelectorAll('.sh-sec[open]'), function (x) { if (x !== d) x.removeAttribute('open'); });
  }, true);

  function withBack(u) { return u + (u.indexOf('?') < 0 ? '?' : '&') + 'back=' + enc(here()); }
  function openPanel(u, from) {
    if (from) last = from;
    if (ctl) ctl.abort();
    ctl = window.AbortController ? new AbortController() : null;
    if (sh.hidden) bd.innerHTML = '<div class="sh-load" aria-hidden="true"></div>';
    mark(from && from.getAttribute ? from.getAttribute('data-ev') : null);
    show();
    fetch(withBack(u), { headers: { 'x-fragment': '1' }, credentials: 'same-origin', signal: ctl && ctl.signal })
      .then(function (r) { if (!r.ok && r.status !== 400) throw r.status; return r.text(); }).then(function (t) { calm(); put(t); })
      .catch(function (e) {
        if (e && e.name === 'AbortError') return;
        var to = from && from.href ? from.href : u;
        if (to) location.href = to; else hide();
      });
  }

  /* ---------- Clicks (capture, so the page's own "loading" line stays quiet for what is handled here) ---------- */
  document.addEventListener('click', function (e) {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var t = e.target, a;
    if (!t.closest) return;
    var pops = document.querySelectorAll('.cal-pop[open]');
    for (var k = 0; k < pops.length; k++) if (!pops[k].contains(t)) pops[k].removeAttribute('open');
    if (t.closest('[data-pal]')) { e.preventDefault(); openPal(); return; }
    if (t.closest('[data-pal-i]')) { e.preventDefault(); run(Number(t.closest('[data-pal-i]').getAttribute('data-pal-i'))); return; }
    if (t.closest('[data-drawer]')) { e.preventDefault(); drawer(!side.classList.contains('on')); return; }
    if ((a = t.closest('[data-panel]'))) {
      e.preventDefault();
      if (side.contains(a)) drawer(false);
      openPanel(a.getAttribute('data-panel'), sh.contains(a) ? last : a); return;
    }
    if (t.closest('[data-close]')) { e.preventDefault(); hide(); return; }
    if ((a = t.closest('[data-copy]'))) {
      e.preventDefault();
      var i = document.getElementById(a.getAttribute('data-copy')); i.select();
      var ok = function () { a.textContent = root.getAttribute('data-copied') || 'OK'; };
      if (navigator.clipboard) navigator.clipboard.writeText(i.value).then(ok, function () { document.execCommand('copy'); ok(); });
      else { document.execCommand('copy'); ok(); }
      return;
    }
    if ((a = t.closest('a[data-soft]')) && root.contains(a)) {
      e.preventDefault();
      if (side.contains(a) && !a.closest('.cs-f')) drawer(false);
      go(a.getAttribute('href'));
    }
  }, true);
  sc.addEventListener('click', function () { if (palOpen) closePal(); else if (side.classList.contains('on')) drawer(false); else hide(); });

  /* ---------- Forms ---------- */
  // Forms in the panel post in place: a mistake shows in the panel, a saved change redraws the calendar where it was.
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f.hasAttribute || !f.hasAttribute('data-in-panel') || !sh.contains(f)) return;
    e.preventDefault();
    var b = f.querySelector('button:not([type=button])'), by = e.submitter;
    var body = new URLSearchParams(new FormData(f));
    if (by && by.name) body.append(by.name, by.value); // which button was pressed (e.g. back to default)
    var bs = f.querySelectorAll('button:not([type=button])');
    [].forEach.call(bs, function (x) { x.disabled = true; });
    fetch(f.action, { method: 'POST', credentials: 'same-origin', headers: { 'x-fragment': '1', 'content-type': 'application/x-www-form-urlencoded' }, body: body.toString() })
      .then(function (r) {
        var to = r.headers.get('x-go');
        if (to) { dirty = false; if (!pushed) shut(); return go(to, { replace: true }); }
        if (!r.ok && r.status !== 400) throw r.status;
        // x-refresh: saved, and the panel stays; the calendar behind it is drawn again.
        var again = r.headers.get('x-refresh') === '1';
        return r.text().then(function (t) { calm(); put(t, again); if (again) { dirty = false; go(here(), { keep: true }); } });
      })
      .catch(function () {
        [].forEach.call(bs, function (x) { x.disabled = false; });
        f.removeAttribute('data-in-panel');
        if (by && by.name) { var hid = document.createElement('input'); hid.type = 'hidden'; hid.name = by.name; hid.value = by.value; f.appendChild(hid); }
        f.submit();
      });
  });
  document.addEventListener('submit', function (e) { if (pushed && !e.defaultPrevented && history.replaceState) { history.replaceState(null, ''); pushed = false; } });
  // Filters and the date jump go as soon as they change. A group with every box ticked is left out of the address.
  function formUrl(form) {
    var p = [];
    [].forEach.call(form.querySelectorAll('input[type=hidden]'), function (h) { if (h.value) p.push(enc(h.name) + '=' + enc(h.value)); });
    [].forEach.call(form.querySelectorAll('fieldset[data-group]'), function (g) {
      var all = g.querySelectorAll('input[type=checkbox]'), on = [].filter.call(all, function (b) { return b.checked; });
      if (on.length === all.length) return;
      if (!on.length) { p.push(enc(g.getAttribute('data-group')) + '=-'); return; }
      on.forEach(function (b) { p.push(enc(b.name) + '=' + enc(b.value)); });
    });
    var d = form.querySelector('input[type=date]');
    if (d && d.value) p.push('d=' + enc(d.value));
    return form.getAttribute('action') + (p.length ? '?' + p.join('&') : '');
  }
  root.addEventListener('change', function (e) {
    var t = e.target;
    if (t.type === 'checkbox' && t.closest('[data-filters]')) go(formUrl(t.form));
    else if (t.hasAttribute('data-jump') && /^(19|20)\d\d-\d\d-\d\d$/.test(t.value)) { drawer(false); go(formUrl(t.form)); }
  });
  root.addEventListener('click', function (e) {
    var t = e.target;
    if (t.hasAttribute && t.hasAttribute('data-jump') && t.showPicker) { try { t.showPicker(); } catch (x) { /* some browsers only open it from a key or tap */ } }
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { pushed = false; shut(); } });

  /* ---------- Quick jump (Ctrl/Cmd+K) ---------- */
  var pq = document.getElementById('cal-pal-q'), pl = document.getElementById('cal-pal-list'), items = [], act = 0, pt = null, pctl = null, palBack = null, seq = 0;
  var en = document.documentElement.lang === 'en', DAYS = (pal.getAttribute('data-days') || '').split(','), L = function (k) { return pal.getAttribute('data-l-' + k) || ''; };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function iso(y, m, d) { var t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d && y >= 2000 && y <= 2099 ? t.toISOString().slice(0, 10) : null; }
  function plus(day, n) { var t = new Date(day + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
  function dayWords(day) {
    var t = new Date(day + 'T00:00:00Z'), w = DAYS[t.getUTCDay()] || '';
    return en ? w + ', ' + MON[t.getUTCMonth()] + ' ' + t.getUTCDate() + ', ' + t.getUTCFullYear() : t.getUTCFullYear() + '년 ' + (t.getUTCMonth() + 1) + '월 ' + t.getUTCDate() + '일 (' + w + ')';
  }
  function datesFor(s) {
    var today = root.getAttribute('data-today'), shown = root.getAttribute('data-d') || today, m, out = [];
    var add = function (day, label) { if (day) out.push({ kind: 'date', day: day, label: label || dayWords(day), small: label ? dayWords(day) : '' }); };
    s = s.trim().toLowerCase();
    if (!s) { add(today, L('today')); add(plus(today, 1), L('tomorrow')); return out; }
    var words = [[/^(오늘|today|tod)/, 0], [/^(내일|tomorrow|tom)/, 1], [/^(모레)/, 2], [/^(어제|yesterday)/, -1], [/^(다음\s*주|next\s*week)/, 7], [/^(지난\s*주|last\s*week)/, -7]];
    for (var i = 0; i < words.length; i++) if (words[i][0].test(s)) add(plus(today, words[i][1]));
    if ((m = s.match(/^(\d{4})\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})\s*일?$/))) add(iso(+m[1], +m[2], +m[3]));
    else if ((m = s.match(/^(\d{1,2})\s*[-./월]\s*(\d{1,2})\s*일?$/))) add(iso(+today.slice(0, 4), +m[1], +m[2]));
    else if ((m = s.match(/^(\d{1,2})\s*일?$/))) add(iso(+shown.slice(0, 4), +shown.slice(5, 7), +m[1]));
    return out;
  }
  function calUrl(day) { var v = root.getAttribute('data-view'); return root.getAttribute('data-base') + '?' + (v && v !== 'week' ? 'view=' + v + '&' : '') + 'd=' + day; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function draw(groups) {
    pl.textContent = ''; items = [];
    groups.forEach(function (g) {
      if (!g.list.length) return;
      pl.appendChild(el('div', 'pal-g', g.title));
      g.list.forEach(function (it) {
        var a = el('a', 'pal-i' + (it.program ? ' p-' + it.program : ''));
        a.href = it.kind === 'student' ? '/students/' + it.id : calUrl(it.day);
        a.setAttribute('role', 'option'); a.setAttribute('data-pal-i', items.length);
        a.appendChild(el('i', it.kind === 'class' ? 'sq' : 'sq k-' + it.kind));
        a.appendChild(el('b', '', it.label));
        a.appendChild(el('small', '', it.small || ''));
        pl.appendChild(a); items.push({ it: it, node: a });
      });
    });
    if (!items.length) pl.appendChild(el('p', 'pal-none', L('none')));
    act = 0; light();
  }
  function light() { items.forEach(function (x, i) { x.node.classList.toggle('act', i === act); x.node.setAttribute('aria-selected', i === act ? 'true' : 'false'); if (i === act && x.node.scrollIntoView) x.node.scrollIntoView({ block: 'nearest' }); }); }
  function ask(s) {
    var dates = datesFor(s), my = ++seq;
    if (pctl) pctl.abort();
    clearTimeout(pt);
    if (s.trim().length < 1) { draw([{ title: L('dates'), list: dates }]); return; }
    draw([{ title: L('dates'), list: dates }]);
    pt = setTimeout(function () {
      pctl = window.AbortController ? new AbortController() : null;
      fetch('/calendar/search?q=' + enc(s.trim()), { credentials: 'same-origin', headers: { accept: 'application/json' }, signal: pctl && pctl.signal })
        .then(function (r) { return r.ok ? r.json() : { classes: [], students: [] }; })
        .then(function (j) {
          if (my !== seq) return;
          draw([{ title: L('dates'), list: dates },
            { title: L('classes'), list: (j.classes || []).map(function (c) { return { kind: 'class', id: c.id, day: c.day, program: c.program, label: c.name, small: [(DAYS[c.weekday] || '') + ' ' + c.start, c.room, c.teacher].filter(Boolean).join(' · ') }; }) },
            { title: L('students'), list: (j.students || []).map(function (x) { return { kind: 'student', id: x.id, label: x.name, small: [x.number, x.grade].filter(Boolean).join(' · ') }; }) }]);
        }).catch(function () { /* typing on: the next answer replaces this one */ });
    }, 140);
  }
  function run(i) {
    var x = items[i]; if (!x) return;
    var it = x.it; closePal(true);
    if (it.kind === 'student') { location.href = '/students/' + it.id; return; }
    drawer(false);
    go(calUrl(it.day)).then(function (ok) {
      if (!ok || it.kind !== 'class') return;
      var key = 'c' + it.id + '-' + it.day, from = null;
      [].forEach.call(main.querySelectorAll('[data-ev]'), function (n) { if (!from && n.getAttribute('data-ev') === key && n.offsetParent) from = n; });
      if (from) openPanel(from.getAttribute('data-panel'), from);
    });
  }
  function openPal() {
    if (palOpen) return;
    palBack = document.activeElement; palOpen = true; pal.hidden = false; syncScrim();
    requestAnimationFrame(function () { pal.classList.add('on'); });
    pq.value = ''; ask(''); pq.focus();
  }
  function closePal(quiet) {
    if (!palOpen) return;
    palOpen = false; pal.classList.remove('on'); syncScrim();
    setTimeout(function () { if (!palOpen) pal.hidden = true; }, 180);
    if (!quiet && palBack && palBack.focus && document.contains(palBack)) palBack.focus({ preventScroll: true });
  }
  pq.addEventListener('input', function () { ask(pq.value); });
  pl.addEventListener('mousemove', function (e) { var a = e.target.closest && e.target.closest('[data-pal-i]'); if (a) { var i = Number(a.getAttribute('data-pal-i')); if (i !== act) { act = i; items.forEach(function (x, j) { x.node.classList.toggle('act', j === act); }); } } });

  /* ---------- Keys ---------- */
  var CODES = { KeyT: 'today', KeyD: 'day', KeyW: 'week', KeyM: 'month', KeyN: 'new', KeyJ: 'next', KeyK: 'prev', ArrowLeft: 'prev', ArrowRight: 'next' };
  document.addEventListener('keydown', function (e) {
    var k = e.key;
    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.code === 'KeyK') { e.preventDefault(); if (palOpen) closePal(); else openPal(); return; }
    if (palOpen) {
      if (k === 'Escape') { e.preventDefault(); closePal(); }
      else if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); if (items.length) { act = (act + (k === 'ArrowDown' ? 1 : items.length - 1)) % items.length; light(); } }
      else if (k === 'Enter' && !e.isComposing) { e.preventDefault(); run(act); }
      else if (k === 'Tab') { e.preventDefault(); pq.focus(); }
      return;
    }
    if (k === 'Escape') {
      var o = document.querySelector('.cal-pop[open]');
      if (o) { o.removeAttribute('open'); var su = o.querySelector('summary'); if (su) su.focus(); return; }
      if (side.classList.contains('on')) { drawer(false); return; }
      if (!sh.hidden) hide();
      return;
    }
    if (k === 'Tab' && !sh.hidden && phone.matches) {
      var f = sh.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary,[tabindex="-1"]');
      if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(SELECT|TEXTAREA)$/.test(t.tagName) || (t.tagName === 'INPUT' && t.type !== 'checkbox'))) return;
    if (!sh.hidden && phone.matches) return;
    if (k === '/') { e.preventDefault(); openPal(); return; }
    if (e.shiftKey) return;
    var key = CODES[e.code], n = key && root.querySelector('[data-key="' + key + '"]');
    if (!n) return;
    e.preventDefault();
    if (key === 'new') openPanel(n.getAttribute('data-panel'), n); else go(n.getAttribute('href'));
  });

  /* ---------- After each draw ---------- */
  function seoul() { var t = new Date(Date.now() + 9 * 3600e3); return { day: t.toISOString().slice(0, 10), min: t.getUTCHours() * 60 + t.getUTCMinutes() }; }
  function tick() {
    var g = main.querySelector('.tg[data-today]'); if (!g) return;
    var now = seoul(), lo = Number(g.getAttribute('data-lo')), hi = Number(g.getAttribute('data-hi'));
    var inside = now.day === root.getAttribute('data-today') && now.min >= lo && now.min <= hi;
    [].forEach.call(g.querySelectorAll('[data-now],[data-nowline],[data-nowlab]'), function (n) {
      n.hidden = !inside;
      if (!inside) return;
      n.style.top = ((now.min - lo) / (hi - lo)) * 100 + '%';
      if (n.hasAttribute('data-nowlab')) n.textContent = ('0' + Math.floor(now.min / 60)).slice(-2) + ':' + ('0' + (now.min % 60)).slice(-2);
    });
    if (inside) nowGaps(g, ((now.min - lo) / (hi - lo)) * 100);
  }
  // The now line stops at every lesson it would pass under (bubbles are see-through): the same mask the server
  // draws (gapMask in src/views-calendar.js), made again as the line moves. --m by lane, --mr by room.
  function nowGaps(g, p) {
    var cols = g.querySelectorAll('.col'), n = cols.length, all = { m: [], mr: [] };
    function num(v) { var x = /-?[\d.]+/.exec(v || ''); return x ? Number(x[0]) : 0; }
    function mask(gaps) {
      if (!gaps.length) return 'none';
      function x(q, v, px) { return 'calc(' + (q.i / q.n) * 100 + '% + (' + 100 / q.n + '% - var(--lr)) * ' + v / 100 + ' ' + px + ')'; }
      return 'linear-gradient(90deg,' + gaps.sort(function (a, b) { return a.i - b.i || a.a - b.a; }).map(function (q) { return '#000 ' + x(q, q.a, '- 2px') + ',transparent 0,transparent ' + x(q, q.b, '+ 1px') + ',#000 0'; }).join(',') + ')';
    }
    function wear(el, m, mr) { if (el) { el.style.setProperty('--m', mask(m)); el.style.setProperty('--mr', mask(mr)); } }
    [].forEach.call(cols, function (col, i) {
      var m = [], mr = [];
      [].forEach.call(col.querySelectorAll('.ev'), function (ev) {
        var t = num(ev.style.top), h = num(ev.style.height);
        if (p < t - 0.2 || p > t + h + 0.2) return;
        var l = num(ev.style.getPropertyValue('--l')), w = num(ev.style.getPropertyValue('--w')), rl = ev.style.getPropertyValue('--rl'), rw = ev.style.getPropertyValue('--rw');
        m.push({ i: 0, n: 1, a: l, b: l + w }); all.m.push({ i: i, n: n, a: l, b: l + w });
        var r = rl ? { a: num(rl), b: num(rl) + num(rw) } : { a: l, b: l + w };
        mr.push({ i: 0, n: 1, a: r.a, b: r.b }); all.mr.push({ i: i, n: n, a: r.a, b: r.b });
      });
      wear(col.querySelector('.now'), m, mr);
    });
    wear(g.querySelector('[data-nowline]'), all.m, all.mr);
  }
  /* ---------- Week board: Colour by (class, teacher or seats) and the class running now ---------- */
  // The choice lives only in this page (nothing is kept in storage): it stays through in-place swaps.
  var colourBy = 'class';
  function paint() {
    [].forEach.call(root.querySelectorAll('.cs-by [data-by]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-by') === colourBy)); });
    [].forEach.call(main.querySelectorAll('.bd-t .ev[data-ct]'), function (a) {
      if (!a.hasAttribute('data-cc')) { var m = a.className.match(/(?:^|\s)(c-[a-z]+)(?=\s|$)/); a.setAttribute('data-cc', m ? m[1] : ''); }
      var want = colourBy === 'teacher' ? a.getAttribute('data-ct') : colourBy === 'seats' ? a.getAttribute('data-cs') : a.getAttribute('data-cc');
      a.className = a.className.replace(/(?:^|\s)c-[a-z]+(?=\s|$)/g, '') + (want ? ' ' + want : '');
    });
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.cs-by [data-by]');
    if (!b) return;
    colourBy = b.getAttribute('data-by'); paint();
  });
  /* ---------- Week board: Rooms (pick any of Room 1 to 4; each picked room is a column) ---------- */
  // A class in a room that is not picked is never lost: the line under the buttons counts it. A lesson with no room
  // (a level test) sits in the first free column. The pick is kept in this browser.
  var ROOMS = [1, 2, 3, 4], roomsOn = [1, 2, 3];
  try {
    var kept = JSON.parse(localStorage.getItem('leagueRooms') || 'null');
    if (Array.isArray(kept)) { kept = ROOMS.filter(function (n) { return kept.indexOf(n) >= 0; }); if (kept.length) roomsOn = kept; }
  } catch (e) { /* storage closed: start with three */ }
  function roomOf(a) { var m = (a.getAttribute('title') || '').match(/Room (\d)/); return m ? Number(m[1]) : 0; }
  function emptyLane(from, n) {
    var x = from ? from.cloneNode(true) : document.createElement('span');
    if (!from) { x.className = 'bd-e'; x.setAttribute('aria-hidden', 'true'); return x; }
    ['data-panel', 'aria-label', 'title'].forEach(function (k) {
      var v = x.getAttribute(k);
      if (v) x.setAttribute(k, v.replace(/Room( |%20|\+)\d/, 'Room$1' + n));
    });
    if (from.getAttribute('href') && from.getAttribute('href').charAt(0) !== '#') { x.setAttribute('href', '#proto-off'); x.setAttribute('data-proto-off', '1'); }
    return x;
  }
  function roomPicker() {
    if (root.querySelector('.cs-rooms')) return;
    var by = root.querySelector('.cs-by'), old = root.querySelector('.fg[data-group=room]');
    if (!by) return;
    var d = document.createElement('div');
    d.className = 'cs-by cs-rooms'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Rooms');
    d.innerHTML = '<span class="cs-h" aria-hidden="true">Rooms</span><div class="seg">' + ROOMS.map(function (n) {
      return '<button type="button" data-room="' + n + '" aria-label="Room ' + n + '">' + n + '</button>';
    }).join('') + '</div><p class="cs-hid" role="status"></p>';
    by.parentNode.insertBefore(d, by);
    if (old) old.hidden = true;
  }
  function rooms() {
    var bd = main.querySelector('.bd');
    if (!bd) return;
    roomPicker();
    var away = {}, total = 0;
    bd.style.setProperty('--lanes', roomsOn.length);
    [].forEach.call(bd.querySelectorAll('.dh-ln'), function (h) {
      h.innerHTML = roomsOn.map(function (n) { return '<span><i>Room </i>' + n + '</span>'; }).join('');
    });
    bd.classList.toggle('ln4', roomsOn.length === 4);
    [].forEach.call(bd.querySelectorAll('.bd-t.ln'), function (t) {
      if (!t._all) t._all = [].slice.call(t.children);
      var evs = t._all.filter(function (x) { return x.classList.contains('ev'); }), gaps = {}, spare = null, put = {}, loose = [], extra = [];
      t._all.forEach(function (x, i) { if (!x.classList.contains('ev')) { gaps[i + 1] = x; if (x.tagName === 'A') spare = spare || x; } });
      evs.forEach(function (a) {
        var n = roomOf(a);
        if (!n) loose.push(a);
        else if (roomsOn.indexOf(n) < 0) { away[n] = (away[n] || 0) + 1; total++; }
        else if (put[n]) extra.push(a);
        else put[n] = a;
      });
      loose.forEach(function (a) {
        var free = roomsOn.filter(function (n) { return !put[n]; })[0];
        if (free) put[free] = a; else extra.push(a);
      });
      t.textContent = '';
      roomsOn.forEach(function (n) { t.appendChild(put[n] || gaps[n] || emptyLane(spare, n)); });
      extra.forEach(function (a) { t.appendChild(a); });
    });
    // Phone: the same pick filters the cards.
    [].forEach.call(main.querySelectorAll('.bd-cards .bd-s'), function (s) {
      var shown = 0;
      [].forEach.call(s.querySelectorAll('.ev'), function (a) { var n = roomOf(a), on = !n || roomsOn.indexOf(n) >= 0; a.hidden = !on; if (on) shown++; });
      s.hidden = !shown;
      var t = s.querySelector('.bd-t');
      if (t && shown) t.className = t.className.replace(/\bn\d\b/, 'n' + Math.min(shown, 5));
    });
    [].forEach.call(root.querySelectorAll('.cs-rooms [data-room]'), function (b) { b.setAttribute('aria-pressed', String(roomsOn.indexOf(Number(b.getAttribute('data-room'))) >= 0)); });
    var note = root.querySelector('.cs-hid');
    if (note) note.textContent = total ? Object.keys(away).map(function (n) { return 'Room ' + n + ': ' + away[n]; }).join(' · ') + ' hidden' : '';
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.cs-rooms [data-room]');
    if (!b) return;
    var n = Number(b.getAttribute('data-room')), next = roomsOn.indexOf(n) >= 0 ? roomsOn.filter(function (x) { return x !== n; }) : ROOMS.filter(function (x) { return x === n || roomsOn.indexOf(x) >= 0; });
    if (!next.length) return; // at least one room stays
    roomsOn = next;
    try { localStorage.setItem('leagueRooms', JSON.stringify(roomsOn)); } catch (x) { /* not kept */ }
    rooms();
  });
  function boardTick() {
    var now = seoul();
    if (now.day !== root.getAttribute('data-today')) return;
    [].forEach.call(main.querySelectorAll('.bd-t .ev[data-s]'), function (a) {
      var s = Number(a.getAttribute('data-s')), e = Number(a.getAttribute('data-e')), on = !a.classList.contains('is-off') && now.min >= s && now.min < e;
      a.classList.toggle('now', on);
      if (on) a.style.setProperty('--p', Math.round(((now.min - s) / (e - s)) * 100) + '%');
      if (now.min >= e) a.classList.add('past');
    });
    [].forEach.call(main.querySelectorAll('.bd-tb[data-s]'), function (b) {
      var s = Number(b.getAttribute('data-s')), e = Number(b.getAttribute('data-e')), on = now.min >= s && now.min < e;
      b.classList.toggle('now', on);
      b.classList.toggle('past', now.min >= e);
      if (on) b.style.setProperty('--p', Math.round(((now.min - s) / (e - s)) * 100) + '%');
    });
  }
  function init() {
    rooms(); paint(); boardTick();
    var s = main.querySelector('[data-strip]');
    if (s && s.clientWidth) s.scrollLeft = s.clientWidth;
    var ag = main.querySelector('.cal-agenda'), td = ag && ag.querySelector('.ag-sec.today');
    if (td && ag.clientHeight && td.previousElementSibling) ag.scrollTop = td.offsetTop - ag.offsetTop;
    if (/Mac|iPhone|iPad/.test(navigator.platform || '')) [].forEach.call(root.querySelectorAll('.cs-search kbd'), function (x) { x.textContent = '⌘K'; });
    tick();
  }
  init();
  setInterval(function () { tick(); boardTick(); }, 30000);
  if (phone.addEventListener) phone.addEventListener('change', function () { syncScrim(); init(); });
})();

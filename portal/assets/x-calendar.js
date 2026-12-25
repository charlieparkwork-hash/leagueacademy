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
  /* ---------- Rooms and hours (the director, 23 Dec 2026) ----------
     Rooms 1, 2 and 3 are there every time the calendar opens; the buttons pick any of Room 1 to 4 for now (not kept).
     The left side counts plain hours (1 PM, 2 PM, ...) and a class sits at its real time, as tall as it is long.
     The week arrives as class slots, so it is laid out again here. A class in a room that is not picked is counted
     under the buttons; a lesson with no room (a level test) takes the first column free at that time. */
  var ROOMS = [1, 2, 3, 4], roomsOn = [1, 2, 3], MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  function two(n) { return ('0' + n).slice(-2); }
  function hour(h) { return (h % 12 || 12) + (h % 24 < 12 ? ' AM' : ' PM'); }
  function roomIn(t) { var m = /Room (\d)/.exec(t || ''); return m ? Number(m[1]) : 0; }
  function el(tag, cls) { var x = document.createElement(tag); if (cls) x.className = cls; return x; }
  function roomPicker() {
    if (root.querySelector('.cs-rooms')) return;
    var at = side.querySelector('.cs-by') || side.querySelector('form[data-filters], .fg'), old = side.querySelector('.fg[data-group=room]');
    if (!at) return;
    var d = el('div', 'cs-by cs-rooms');
    d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Rooms');
    d.innerHTML = '<span class="cs-h" aria-hidden="true">Rooms</span><div class="seg">' + ROOMS.map(function (n) {
      return '<button type="button" data-room="' + n + '" aria-label="Room ' + n + '">' + n + '</button>';
    }).join('') + '</div><p class="cs-hid" role="status"></p>';
    at.parentNode.insertBefore(d, at);
    if (old) old.hidden = true;
  }
  // Read the week once: each day's heading, date and lessons (minutes from midnight).
  function readWeek(bd) {
    var heads = [].slice.call(bd.querySelectorAll('.dh')), w = { days: [], lo: 24, hi: 0, book: false }, year = Number((root.getAttribute('data-d') || '').slice(0, 4)), mon = Number((root.getAttribute('data-d') || '').slice(5, 7));
    heads.forEach(function (h) {
      var m = /(\d+) (\w{3})/.exec(h.querySelector('.vh').textContent), k = MON.indexOf(m[2]) + 1;
      var y = year + (k === 1 && mon === 12 ? 1 : k === 12 && mon === 1 ? -1 : 0);
      w.days.push({ head: h, day: y + '-' + two(k) + '-' + two(Number(m[1])), wd: h.querySelector('.wd').textContent, evs: [], cls: '' });
    });
    var from = 0;
    [].forEach.call(bd.querySelectorAll('.bd-p'), function (part) {
      var n = part === bd.querySelector('.bd-p') ? bd.querySelectorAll('.bd-p').length > 1 ? 5 : heads.length : heads.length - 5;
      [].forEach.call(part.querySelectorAll('.bd-c'), function (c, i) {
        var d = w.days[from + i % n];
        if (c.classList.contains('closed')) d.cls = ' closed';
        if (c.classList.contains('today')) d.cls = ' today';
        if (c.querySelector('a.bd-e')) w.book = true;
        [].forEach.call(c.querySelectorAll('.ev'), function (a) {
          var t = /(\d+):(\d+)–(\d+):(\d+)/.exec(a.getAttribute('title') || '');
          if (!t) return;
          var s = t[1] * 60 + Number(t[2]), e = t[3] * 60 + Number(t[4]), tm = a.querySelector('.bt-t');
          if (!tm) {
            tm = el('span', 'bt-t');
            var bm = a.querySelector('.bt-m');
            if (!bm) { bm = el('span', 'bt-m'); a.insertBefore(bm, a.querySelector('.bt-pg')); }
            bm.insertBefore(tm, bm.firstChild);
          }
          tm.textContent = (Math.floor(s / 60) % 12 || 12) + ':' + two(s % 60);
          d.evs.push({ el: a, s: s, e: e, room: roomIn(a.getAttribute('title')) });
          w.lo = Math.min(w.lo, Math.floor(s / 60)); w.hi = Math.max(w.hi, Math.ceil(e / 60));
        });
      });
      from += n;
    });
    w.lo = Math.min(w.lo, 10); w.hi = Math.max(w.hi, 21);
    return w;
  }
  function weekHours(bd, away) {
    var w = bd._week || (bd._week = readWeek(bd)), span = (w.hi - w.lo) * 60;
    bd.classList.add('bd-hrs');
    bd.classList.toggle('ln4', roomsOn.length === 4);
    bd.style.gridTemplateColumns = 'var(--gut) repeat(' + w.days.length + ',minmax(0,1fr))';
    bd.style.setProperty('--lanes', roomsOn.length); bd.style.setProperty('--hours', w.hi - w.lo);
    bd.textContent = '';
    bd.appendChild(el('span', 'bd-g'));
    w.days.forEach(function (d) {
      d.head.querySelector('.dh-ln').innerHTML = roomsOn.map(function (n) { return '<span><i>Room </i>' + n + '</span>'; }).join('');
      bd.appendChild(d.head);
    });
    var p = el('div', 'bd-p'), g = el('div', 'hr-g');
    for (var h = w.lo; h < w.hi; h++) {
      var tb = el('div', 'bd-tb');
      tb.setAttribute('data-s', h * 60); tb.setAttribute('data-e', h * 60 + 60);
      tb.innerHTML = '<b>' + hour(h) + '</b><i aria-hidden="true"></i>';
      g.appendChild(tb);
    }
    p.appendChild(g);
    w.days.forEach(function (d) {
      var col = el('div', 'bd-t ln hr-d' + d.cls), put = {};
      roomsOn.forEach(function (n) { put[n] = []; });
      d.evs.filter(function (x) { return x.room; }).concat(d.evs.filter(function (x) { return !x.room; })).forEach(function (x) {
        var n = x.room;
        if (n && !put[n]) { away[n] = (away[n] || 0) + 1; return; }
        if (!n) n = roomsOn.filter(function (r) { return !put[r].some(function (o) { return o.s < x.e && x.s < o.e; }); })[0] || roomsOn[0];
        put[n].push(x);
      });
      roomsOn.forEach(function (n) {
        var lane = el('div', 'hr-l');
        for (var h = w.lo; h < w.hi; h++) {
          var c = el(w.book ? 'a' : 'span', 'bd-e'), taken = put[n].some(function (o) { return o.s < h * 60 + 60 && h * 60 < o.e; });
          if (w.book && !taken) {
            var name = 'Book Room ' + n + ', ' + d.wd + ' ' + hour(h);
            c.href = '#proto-off'; c.setAttribute('data-proto-off', '1');
            c.setAttribute('data-panel', '/calendar/new?day=' + d.day + '&start=' + two(h) + '%3A00&room=Room%20' + n);
            c.setAttribute('aria-label', name); c.title = name;
            c.innerHTML = '<svg class="ci" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg>';
          } else c.setAttribute('aria-hidden', 'true');
          lane.appendChild(c);
        }
        put[n].sort(function (a, b) { return a.s - b.s; }).forEach(function (x) {
          // Two lessons in one room at one time stand side by side.
          var over = put[n].filter(function (o) { return o.s < x.e && x.s < o.e; }), i = over.indexOf(x);
          x.el.style.top = 'calc(' + ((x.s - w.lo * 60) / span) * 100 + '% + 1px)';
          x.el.style.height = 'calc(' + ((x.e - x.s) / span) * 100 + '% - 3px)';
          x.el.style.left = (i / over.length) * 100 + '%'; x.el.style.width = 100 / over.length + '%';
          x.el.classList.toggle('half', over.length > 1);
          lane.appendChild(x.el);
        });
        col.appendChild(lane);
      });
      p.appendChild(col);
    });
    bd.appendChild(p);
  }
  // One day: a column for each picked room, empty ones too, then level tests.
  function dayRooms(tg, away) {
    var lane = tg.querySelector('.lane'), head = tg.querySelector('.tg-head');
    if (!lane || !head) return;
    if (!tg._evs) {
      tg._evs = [].map.call(lane.querySelectorAll('.ev'), function (a) { var o = a.querySelector('.who'); return { el: a, room: roomIn(o && o.textContent) }; });
      [].forEach.call(lane.querySelectorAll('.t-l,.t-s'), function (x) { x.textContent = x.textContent.replace(/(\d+):(\d+)/g, function (m, h, q) { return (h % 12 || 12) + ':' + q; }); });
      [].forEach.call(tg.querySelectorAll('.hr:not(.nowlab)'), function (x) { x.textContent = hour(parseInt(x.textContent, 10)); });
    }
    var loose = tg._evs.some(function (x) { return !x.room; }), n = roomsOn.length + (loose ? 1 : 0), tally = {};
    tg._evs.forEach(function (x) {
      var i = x.room ? roomsOn.indexOf(x.room) : n - 1;
      x.el.hidden = i < 0;
      if (i < 0) { away[x.room] = (away[x.room] || 0) + 1; return; }
      tally[x.room] = (tally[x.room] || 0) + 1;
      var same = tg._evs.filter(function (o) { return o.room === x.room && num(o.el.style.top) < num(x.el.style.top) + num(x.el.style.height.replace('calc(', '')) && num(x.el.style.top) < num(o.el.style.top) + num(o.el.style.height.replace('calc(', '')); }), k = same.indexOf(x);
      x.el.style.setProperty('--rl', ((i + k / same.length) / n) * 100 + '%'); x.el.style.setProperty('--rw', 100 / n / same.length + '%');
    });
    tg.style.setProperty('--cols', n);
    lane.parentNode.style.gridColumn = 'span ' + n;
    head.innerHTML = '<span class="gut"></span>' + roomsOn.map(function (r) { return '<span class="dh room"><b>Room ' + r + '</b><span class="ct">' + (tally[r] || '') + '</span></span>'; }).join('') + (loose ? '<span class="dh room"><b>Level test</b><span class="ct"></span></span>' : '');
    [].forEach.call(lane.querySelectorAll('.rsep'), function (r) { r.remove(); });
    for (var i = 1; i < n; i++) { var r = el('i', 'rsep'); r.style.left = (i / n) * 100 + '%'; lane.insertBefore(r, lane.firstChild); }
  }
  function num(v) { var x = /-?[\d.]+/.exec(v || ''); return x ? Number(x[0]) : 0; }
  function rooms() {
    var bd = main.querySelector('.bd'), tg = main.querySelector('.tg.by-room'), away = {};
    if (!bd && !tg) return;
    roomPicker();
    if (bd) weekHours(bd, away);
    if (tg) dayRooms(tg, away);
    // Phone: the same pick filters the cards.
    [].forEach.call(main.querySelectorAll('.bd-cards .bd-s'), function (s) {
      var shown = 0;
      [].forEach.call(s.querySelectorAll('.ev'), function (a) { var n = roomIn(a.getAttribute('title')), on = !n || roomsOn.indexOf(n) >= 0; a.hidden = !on; if (on) shown++; });
      s.hidden = !shown;
      var t = s.querySelector('.bd-t');
      if (t && shown) t.className = t.className.replace(/\bn\d\b/, 'n' + Math.min(shown, 5));
    });
    [].forEach.call(side.querySelectorAll('.cs-rooms [data-room]'), function (b) { b.setAttribute('aria-pressed', String(roomsOn.indexOf(Number(b.getAttribute('data-room'))) >= 0)); });
    var note = side.querySelector('.cs-hid'), k = Object.keys(away);
    if (note) note.textContent = k.length ? k.map(function (n) { return 'Room ' + n + ': ' + away[n]; }).join(' · ') + ' hidden' : '';
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.cs-rooms [data-room]');
    if (!b) return;
    var n = Number(b.getAttribute('data-room')), next = ROOMS.filter(function (x) { return (x === n) !== (roomsOn.indexOf(x) >= 0); });
    if (!next.length) return; // at least one room stays
    roomsOn = next;
    rooms(); paint(); boardTick();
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

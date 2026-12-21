/* Quick jump on every staff page that is not the calendar (the calendar has its own, in x-calendar.js).
   Ctrl K (⌘K), "/" or the header search pill opens it. One box finds:
   - pages from the menu ("학생", "money"),
   - dates ("내일", "12/24") → that day on the calendar,
   - classes → that class's day page (attendance and scores straight away),
   - students (admins) → the student's page,
   and does: a class plus a date ("5-2 내일") offers that lesson, and for admins "휴강" on it (its panel, one tap to cancel).
   Markup and look are the calendar's quick jump (.cal-pal), so every theme already styles it. */
(function () {
  'use strict';
  var pal = document.getElementById('xj-pal');
  if (!pal || document.getElementById('cal-pal')) return;
  var scrim = document.getElementById('xj-scrim'), pq = document.getElementById('xj-q'), pl = document.getElementById('xj-list');
  var D = pal.dataset, ADMIN = D.admin === '1', TODAY = D.today, DAYS = (D.days || '').split(','), PAGES = [];
  try { PAGES = JSON.parse(D.pages || '[]'); } catch (e) { /* no pages */ }
  var open = false, items = [], act = 0, seq = 0, timer = 0, back = null, ctl = null;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(y, m, d) { var t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCMonth() === m - 1 ? t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate()) : null; }
  function plus(day, n) { var t = new Date(day + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
  function dayWords(day) { var t = new Date(day + 'T00:00:00Z'); return (t.getUTCMonth() + 1) + '/' + t.getUTCDate() + ' ' + (DAYS[t.getUTCDay()] || ''); }
  var WORDS = [[/(오늘|today)/i, 0], [/(내일|tomorrow)/i, 1], [/(모레)/, 2], [/(어제|yesterday)/i, -1], [/(다음\s*주|next\s*week)/i, 7]];
  // Pull a date out of the words; what is left is the name to search for.
  function split(s) {
    var m, day = null, rest = s;
    for (var i = 0; i < WORDS.length && !day; i++) if ((m = rest.match(WORDS[i][0]))) { day = plus(TODAY, WORDS[i][1]); rest = rest.replace(m[0], ''); }
    if (!day && (m = rest.match(/(\d{1,2})\s*[./월]\s*(\d{1,2})\s*일?/))) { day = iso(+TODAY.slice(0, 4), +m[1], +m[2]); rest = rest.replace(m[0], ''); }
    return { day: day, rest: rest.replace(/휴강|cancel/gi, '').trim(), cancel: /휴강|cancel/i.test(s) };
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function draw(groups) {
    pl.textContent = ''; items = [];
    groups.forEach(function (g) {
      if (!g.list.length) return;
      pl.appendChild(el('div', 'pal-g', g.title));
      g.list.forEach(function (it) {
        var a = el('a', 'pal-i' + (it.program ? ' p-' + it.program : ''));
        a.href = it.href; a.setAttribute('role', 'option'); a.id = 'xj-i' + items.length;
        a.appendChild(el('i', 'sq k-' + it.kind)); a.appendChild(el('b', '', it.label)); a.appendChild(el('small', '', it.small || ''));
        pl.appendChild(a); items.push(a);
      });
    });
    if (!items.length) pl.appendChild(el('p', 'pal-none', D.lNone));
    act = 0; light();
  }
  function light() {
    items.forEach(function (a, i) { a.classList.toggle('act', i === act); a.setAttribute('aria-selected', i === act ? 'true' : 'false'); });
    if (items[act]) { pq.setAttribute('aria-activedescendant', items[act].id); if (items[act].scrollIntoView) items[act].scrollIntoView({ block: 'nearest' }); }
  }
  function pagesFor(s) {
    var low = s.toLowerCase();
    return PAGES.filter(function (p) { return !s || p.label.toLowerCase().indexOf(low) > -1 || p.key.indexOf(low) > -1; })
      .map(function (p) { return { kind: 'page', label: p.label, href: p.href }; });
  }
  function ask(raw) {
    var s = raw.trim(), my = ++seq, x = split(s);
    var dates = x.day && !x.rest ? [{ kind: 'date', label: dayWords(x.day), href: D.cal + '?view=day&d=' + x.day }] : !s ? [
      { kind: 'date', label: D.lToday, small: dayWords(TODAY), href: D.cal + '?view=day&d=' + TODAY },
      { kind: 'date', label: D.lTomorrow, small: dayWords(plus(TODAY, 1)), href: D.cal + '?view=day&d=' + plus(TODAY, 1) }] : [];
    var base = [{ title: D.lPages, list: x.day ? [] : pagesFor(s).slice(0, s ? 4 : 8) }, { title: D.lDates, list: dates }];
    draw(base);
    clearTimeout(timer); if (ctl) ctl.abort();
    if (!x.rest) return;
    timer = setTimeout(function () {
      ctl = window.AbortController ? new AbortController() : null;
      fetch('/calendar/search?q=' + encodeURIComponent(x.rest), { credentials: 'same-origin', headers: { accept: 'application/json' }, signal: ctl && ctl.signal })
        .then(function (r) { return r.ok ? r.json() : { classes: [], students: [] }; })
        .then(function (j) {
          if (my !== seq) return;
          var cls = [], acts = [];
          (j.classes || []).forEach(function (c) {
            // A date was typed: only that weekday's classes fit it.
            if (x.day && new Date(x.day + 'T00:00:00Z').getUTCDay() !== c.weekday) return;
            var day = x.day || c.day;
            cls.push({ kind: 'class', program: c.program, label: c.name, small: [dayWords(day) + ' ' + c.start, c.room, c.teacher].filter(Boolean).join(' · '), href: '/classes/' + c.id + '?day=' + day });
            if (ADMIN && x.day) acts.push({ kind: 'act', label: D.lCancel + ' · ' + c.name, small: dayWords(day) + ' ' + c.start, href: '/calendar/lesson/c/' + c.id + '/' + day });
          });
          var stu = (j.students || []).map(function (t) { return { kind: 'student', label: t.name, small: [t.number, t.grade].filter(Boolean).join(' · '), href: '/students/' + t.id }; });
          var groups = [{ title: D.lClasses, list: cls }, { title: D.lStudents, list: stu }, base[0], base[1]];
          if (acts.length) groups.unshift({ title: D.lActions, list: x.cancel ? acts : acts.slice(0, 2) });
          draw(groups);
        }).catch(function () { /* typing on: the next answer replaces this one */ });
    }, 140);
  }
  function show() {
    if (open) return;
    open = true; back = document.activeElement; pal.hidden = false; scrim.hidden = false;
    requestAnimationFrame(function () { pal.classList.add('on'); scrim.classList.add('on'); });
    pq.value = ''; ask(''); pq.focus();
  }
  function hide() {
    if (!open) return;
    open = false; pal.classList.remove('on'); scrim.classList.remove('on');
    setTimeout(function () { if (!open) { pal.hidden = true; scrim.hidden = true; } }, 180);
    if (back && back.focus && document.contains(back)) back.focus({ preventScroll: true });
  }
  pq.addEventListener('input', function () { ask(pq.value); });
  scrim.addEventListener('click', hide);
  pl.addEventListener('mousemove', function (e) { var a = e.target.closest && e.target.closest('.pal-i'); var i = items.indexOf(a); if (i > -1 && i !== act) { act = i; light(); } });
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-pal]');
    if (t) { e.preventDefault(); show(); }
  });
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.code === 'KeyK') { e.preventDefault(); if (open) hide(); else show(); return; }
    if (open) {
      if (e.key === 'Escape') { e.preventDefault(); hide(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (items.length) { act = (act + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length; light(); } }
      else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (items[act]) location.href = items[act].href; }
      return;
    }
    var t = e.target;
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || (t && (t.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)))) return;
    e.preventDefault(); show();
  });
  if (/Mac|iPhone|iPad/.test(navigator.platform || '')) [].forEach.call(document.querySelectorAll('.kbar kbd'), function (k) { k.textContent = '⌘K'; });
  if (location.hash === '#jump') show();
})();

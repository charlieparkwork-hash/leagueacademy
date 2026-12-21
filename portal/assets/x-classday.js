/* Class day (/classes/N?day=...): every tap and every score saves itself, with no Save buttons and no page loads.
   - Attendance and homework buttons: one tap saves; tapping the lit one again clears it.
   - "All here" / "All done": marks only the students with no mark yet, with an Undo in the toast.
   - Score boxes: digits only; the cursor moves on by itself once a box can't take another digit (Enter moves too);
     a row saves once all six are filled in and in range. The essay title is typed once for the class.
   Without this script the page still shows everything; the per-student score page stays reachable. */
(function () {
  'use strict';
  var root = document.getElementById('xcd');
  if (!root) return;
  var CID = root.dataset.cid, DAY = root.dataset.day, CSRF = root.dataset.csrf, M = {};
  try { M = JSON.parse(root.dataset.msg || '{}'); } catch (e) { /* keep defaults */ }
  var toast = document.getElementById('toast');

  function post(path, body) {
    return fetch('/classes/' + CID + '/' + path, {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json', 'x-csrf': CSRF }, body: JSON.stringify(body)
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw j; return j; }); });
  }
  function say(text, bad, action) {
    if (!toast) return;
    toast.textContent = text;
    if (action) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'link xq-undo'; b.textContent = action.label;
      b.addEventListener('click', function () { toast.style.display = 'none'; action.run(); });
      toast.appendChild(document.createTextNode(' '));
      toast.appendChild(b);
    }
    toast.className = 'toast' + (bad ? ' bad' : '');
    toast.style.display = 'block';
    clearTimeout(say.t);
    say.t = setTimeout(function () { toast.style.display = 'none'; }, action ? 6000 : bad ? 4000 : 1200);
  }

  // ---------- Counts strip ----------
  function tally() {
    var S = document.getElementById('xcd-sum');
    if (!S) return;
    var rows = root.querySelectorAll('.xcd-row'), m = S.querySelectorAll('.xcd-meter i'), c = { here: 0, late: 0, absent: 0, hw: 0 };
    [].forEach.call(rows, function (r, i) {
      var a = r.querySelector('.xcd-att button.on'), h = r.querySelector('.xcd-hw button.on'), v = a ? a.dataset.v : '';
      if (v) c[v]++;
      if (h && h.dataset.v === 'yes') c.hw++;
      if (m[i]) m[i].className = v;
    });
    for (var k in c) { var b = S.querySelector('[data-c="' + k + '"]'); if (b) b.textContent = c[k]; }
  }

  // ---------- Attendance / homework taps ----------
  function light(g, v) {
    g.querySelectorAll('button').forEach(function (x) {
      var on = x.dataset.v === v;
      x.classList.toggle('on', on);
      x.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function current(g) { var b = g.querySelector('button.on'); return b ? b.dataset.v : ''; }
  root.querySelectorAll('.seg').forEach(function (g) {
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var was = current(g), v = was === b.dataset.v ? '' : b.dataset.v;
      light(g, v); tally();
      post('mark', { kind: g.dataset.kind, student: g.dataset.student, day: DAY, value: v })
        .then(function () { say(M.saved); })
        .catch(function () { light(g, was); tally(); say(M.not_saved, true); });
    });
  });

  // ---------- All here / All done ----------
  root.querySelectorAll('[data-all]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var kind = btn.dataset.all, lit = kind === 'attendance' ? 'here' : 'yes';
      btn.disabled = true;
      post('mark-all', { kind: kind, day: DAY }).then(function (j) {
        var ids = j.students || [];
        if (!ids.length) { say(M.all_none); return; }
        ids.forEach(function (id) { var g = root.querySelector('.seg[data-kind="' + kind + '"][data-student="' + id + '"]'); if (g) light(g, lit); });
        tally();
        say(String(kind === 'attendance' ? M.all_here_n : M.all_done_n).replace('{n}', ids.length), false, {
          label: M.undo,
          run: function () {
            Promise.all(ids.map(function (id) { return post('mark', { kind: kind, student: id, day: DAY, value: '' }); }))
              .then(function () { ids.forEach(function (id) { var g = root.querySelector('.seg[data-kind="' + kind + '"][data-student="' + id + '"]'); if (g) light(g, ''); }); tally(); say(M.saved); })
              .catch(function () { say(M.not_saved, true); });
          }
        });
      }).catch(function () { say(M.not_saved, true); }).then(function () { btn.disabled = false; });
    });
  });

  // ---------- Essay title, once for the class ----------
  var title = document.getElementById('xq-title'), titleSaved = title ? title.value : '';
  function saveTitle() {
    if (!title || title.value.trim() === titleSaved.trim()) return;
    var t = title.value;
    post('title', { day: DAY, title: t }).then(function () { titleSaved = t; say(M.saved); }).catch(function () { say(M.not_saved, true); });
  }
  if (title) {
    title.addEventListener('change', saveTitle);
    title.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); saveTitle(); var f = root.querySelector('.xq-n'); if (f) f.focus(); } });
  }

  // ---------- Score boxes ----------
  var boxes = [].slice.call(root.querySelectorAll('.xq-n'));
  function next(box) { var i = boxes.indexOf(box); if (i > -1 && boxes[i + 1]) { boxes[i + 1].focus(); boxes[i + 1].select(); } }
  function valid(box) {
    var v = box.value, max = Number(box.dataset.max);
    return v !== '' && /^\d+$/.test(v) && Number(v) <= max;
  }
  function rowState(row) {
    var inputs = row.querySelectorAll('.xq-n'), all = true, any = false, sum = 0, bad = false;
    inputs.forEach(function (b) {
      if (b.value === '') { all = false; return; }
      any = true;
      if (!valid(b)) { bad = true; all = false; } else sum += Number(b.value);
    });
    return { all: all, any: any, sum: sum, bad: bad };
  }
  function paint(row) {
    var st = rowState(row), tot = row.querySelector('.xq-tot span');
    if (tot) tot.textContent = st.any && !st.bad ? String(st.sum) : '–';
    row.querySelector('.xq-tot').classList.toggle('has', st.all);
    return st;
  }
  function saveRow(row) {
    var st = paint(row);
    if (!st.all) return;
    var key = [].map.call(row.querySelectorAll('.xq-n'), function (b) { return b.value; }).join(',');
    if (row.dataset.saved === key) return;
    var body = { student: row.dataset.student, day: DAY, title: title ? title.value : '' };
    row.querySelectorAll('.xq-n').forEach(function (b) { body[b.dataset.k] = Number(b.value); });
    row.classList.add('busy'); row.classList.remove('err');
    post('score-row', body).then(function () {
      row.dataset.saved = key; row.classList.remove('busy'); row.classList.add('ok');
      setTimeout(function () { row.classList.remove('ok'); }, 900);
      if (title) titleSaved = title.value;
      say(M.saved);
    }).catch(function () { row.classList.remove('busy'); row.classList.add('err'); say(M.not_saved, true); });
  }
  root.querySelectorAll('.xq-sc').forEach(function (row) {
    row.dataset.saved = [].map.call(row.querySelectorAll('.xq-n'), function (b) { return b.value; }).join(',');
  });
  boxes.forEach(function (box) {
    var row = box.closest('.xq-sc'), max = Number(box.dataset.max);
    box.addEventListener('focus', function () { box.select(); });
    box.addEventListener('input', function () {
      var clean = box.value.replace(/\D/g, '').slice(0, 2);
      // A digit that would go over the part's maximum is not taken (12 in a /10 box stays 1), and the limit is said.
      var over = clean !== '' && Number(clean) > max;
      if (over) { while (clean !== '' && Number(clean) > max) clean = clean.slice(0, -1); }
      if (clean !== box.value) box.value = clean;
      var bad = box.value !== '' && !valid(box);
      box.classList.toggle('bad', bad);
      box.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (over) { box.classList.remove('nope'); void box.offsetWidth; box.classList.add('nope'); }
      if (bad || over) say(String(M.bad_score).replace('{p}', (box.dataset.label || box.getAttribute('aria-label') || '')).replace('{m}', max), true);
      if (over) return;
      paint(row);
      // Move on as soon as another digit could not fit: "3" in a /4 box, "1" then "2" in a /22 box.
      if (!bad && box.value !== '' && (box.value.length === 2 || box.value === '0' || Number(box.value) * 10 > max)) { saveRow(row); next(box); }
    });
    box.addEventListener('keydown', function (e) {
      // Enter on an empty box stays put: the cursor may already have moved on by itself.
      if (e.key === 'Enter') { e.preventDefault(); if (box.value === '') return; saveRow(row); next(box); }
    });
    box.addEventListener('change', function () { saveRow(row); });
  });
})();

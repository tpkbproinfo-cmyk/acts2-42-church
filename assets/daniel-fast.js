(function () {
  // Set START to the fast's first day (year, month 0-11, day) to show dates and "today".
  // Leave it null and the page follows each reader's own progress instead.
  var START = null; // e.g. new Date(2027, 0, 3)
  var DAYS = 21, KEY = 'acts242-daniel-fast-v1', VKEY = 'acts242-bible-version';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  var done = {}; load().forEach(function (n) { done[n] = true; });

  var version = 'NLT';
  try { version = localStorage.getItem(VKEY) || 'NLT'; } catch (e) {}
  var sel = document.getElementById('bp-version');
  if (sel) { sel.value = version; if (sel.value !== version) { version = 'NLT'; sel.value = version; } }

  var cards = Array.prototype.slice.call(document.querySelectorAll('.df-day'));
  function title(n) { return document.querySelector('#d' + n + ' .df-title').textContent; }
  function url(q) { return 'https://www.biblegateway.com/passage/?search=' + encodeURIComponent(q) + '&version=' + encodeURIComponent(version); }
  function setLinks() { cards.forEach(function (c) { var a = c.querySelector('a.df-link'); a.href = url(a.getAttribute('data-q')); }); }

  var today = null;
  if (START) {
    var t = new Date(); t.setHours(0, 0, 0, 0);
    var s = new Date(START.getFullYear(), START.getMonth(), START.getDate());
    var d = Math.round((t - s) / 86400000) + 1;
    if (d >= 1 && d <= DAYS) today = d;
    cards.forEach(function (c) {
      var n = +c.getAttribute('data-day'), dt = new Date(s.getFullYear(), s.getMonth(), s.getDate() + n - 1);
      c.querySelector('.df-date').textContent = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });
    if (d < 1) document.getElementById('df-next').textContent = 'The fast begins ' + s.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + '.';
  }

  function refresh() {
    var count = 0, firstOpen = null;
    cards.forEach(function (c) {
      var n = +c.getAttribute('data-day'), on = !!done[n];
      c.querySelector('input').checked = on;
      c.classList.toggle('done', on);
      if (on) count++; else if (firstOpen === null) firstOpen = n;
    });
    document.querySelectorAll('details.bp-month').forEach(function (m) {
      var ds = m.querySelectorAll('.df-day'), c = 0;
      ds.forEach(function (r) { if (done[+r.getAttribute('data-day')]) c++; });
      m.querySelector('.bp-mcount').textContent = c ? (c === ds.length ? '✓ Complete' : c + ' / ' + ds.length) : '';
    });
    document.getElementById('df-count').textContent = count + ' of ' + DAYS + ' days';
    document.getElementById('df-fill').style.width = (count / DAYS * 100).toFixed(1) + '%';

    var focus = today || firstOpen || DAYS;
    var label = document.getElementById('df-label'), link = document.getElementById('df-today-link'), go = document.getElementById('df-go');
    label.textContent = today ? 'Today’s devotion · ' + new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : 'Your next devotion';
    link.textContent = 'Day ' + focus + ' · ' + title(focus);
    link.href = go.href = '#d' + focus;
    cards.forEach(function (c) { c.classList.toggle('today', +c.getAttribute('data-day') === focus && count < DAYS); });

    var next = document.getElementById('df-next');
    if (START && !today && next.textContent) return;
    if (count === DAYS) next.textContent = 'You finished all 21 days. Praise God! Keep the habits you started.';
    else if (count === 0) next.textContent = 'Begin with Day 1, and seek Him with your whole heart.';
    else next.textContent = (DAYS - count) + ' days to go. Keep seeking Him!';
  }

  function openDay(hash, scroll) {
    var el = hash && document.getElementById(hash.slice(1));
    if (el && el.classList.contains('df-day')) { var w = el.closest('details'), was = w.open; w.open = true; if (!was || scroll) el.scrollIntoView({ block: 'start' }); }
  }
  document.getElementById('df-today-link').addEventListener('click', function () { openDay(this.getAttribute('href')); });
  document.getElementById('df-go').addEventListener('click', function () { openDay(this.getAttribute('href')); });
  window.addEventListener('hashchange', function () { openDay(location.hash); });

  cards.forEach(function (c) {
    var n = +c.getAttribute('data-day');
    c.querySelector('input').addEventListener('change', function (e) {
      if (e.target.checked) done[n] = true; else delete done[n];
      save(Object.keys(done).map(Number).sort(function (a, b) { return a - b; }));
      refresh();
    });
  });
  if (sel) sel.addEventListener('change', function () { version = sel.value; try { localStorage.setItem(VKEY, version); } catch (e) {} setLinks(); });
  var reset = document.getElementById('df-reset');
  if (reset) reset.addEventListener('click', function () { if (window.confirm('Clear all your Daniel Fast checkmarks on this device?')) { done = {}; save([]); refresh(); } });

  setLinks(); refresh(); openDay(location.hash); if (location.hash) setTimeout(function () { openDay(location.hash, true); }, 60);
  if (!location.hash) { var f = document.querySelector('.df-day.today'); if (f) f.closest('details').open = true; }
})();

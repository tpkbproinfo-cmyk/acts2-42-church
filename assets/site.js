(function () {
  var TO = 'engage@acts2-42.church';
  var es = document.documentElement.lang === 'es';

  // Baptism / baby dedication switch
  var choices = document.querySelectorAll('.choice[data-choice]');
  choices.forEach(function (btn) {
    btn.addEventListener('click', function () {
      choices.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      document.querySelectorAll('[data-group]').forEach(function (g) {
        g.hidden = g.getAttribute('data-group') !== btn.getAttribute('data-choice');
      });
    });
  });

  function labelText(el) {
    var label = el.closest('label');
    if (!label) return el.name || 'Field';
    var t = '';
    label.childNodes.forEach(function (n) { if (n.nodeType === 3) t += n.textContent; });
    return t.trim() || label.textContent.trim();
  }

  // Forms open a pre-filled email to the church
  document.querySelectorAll('form[data-subject]:not([data-send])').forEach(function (form) {
    var note = document.createElement('p');
    note.className = 'form-note';
    note.textContent = es
      ? 'Al enviar, se abrirá tu aplicación de correo con tu mensaje listo para enviar a ' + TO + '.'
      : 'When you send, your email app opens with your message ready to send to ' + TO + '.';
    var btn = form.querySelector('button[type="submit"]');
    if (btn) btn.insertAdjacentElement('afterend', note);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var lines = [];
      var choice = form.querySelector('.choice[aria-pressed="true"]');
      if (choice) lines.push((es ? 'Tipo' : 'Signing up for') + ': ' + choice.textContent.trim());
      form.querySelectorAll('input, textarea, select').forEach(function (el) {
        if (el.closest('[hidden]')) return;
        if (el.type === 'radio') { if (el.checked) lines.push((es ? 'Visibilidad' : 'Who may see this') + ': ' + labelText(el)); return; }
        if (el.type === 'checkbox') { if (el.checked) lines.push('✓ ' + (el.getAttribute('data-cat') ? el.getAttribute('data-cat') + ': ' : '') + (el.closest('label').querySelector('span') ? el.closest('label').querySelector('span').firstChild.textContent.trim() : labelText(el))); return; }
        if (el.value && el.value.trim()) lines.push(labelText(el) + ': ' + el.value.trim());
      });
      if (!lines.length) {
        alert(es ? 'Por favor completa el formulario antes de enviarlo.' : 'Please fill in the form before sending.');
        return;
      }
      var href = 'mailto:' + TO + '?subject=' + encodeURIComponent(form.getAttribute('data-subject')) +
        '&body=' + encodeURIComponent(lines.join('\n'));
      window.location.href = href;
    });
  });
})();

// Membership inquiry: opens on "Ask about membership" and is emailed to the church
(function () {
  var TO = 'engage@acts2-42.church';
  var wrap = document.getElementById('membership-form');
  var open = document.getElementById('membership-open');
  if (!wrap || !open) return;
  var form = wrap.querySelector('form');
  function show() {
    wrap.hidden = false; open.setAttribute('aria-expanded', 'true');
    wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var first = form.querySelector('input:not([name="_honey"])'); if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 400);
  }
  open.addEventListener('click', function (e) { e.preventDefault(); show(); });
  if (location.hash === '#membership-form') show();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var status = form.querySelector('.form-status');
    var btn = form.querySelector('button[type="submit"]');
    var data = { _subject: 'Membership inquiry from ' + (form.elements['Full name'].value || 'the website'), _template: 'table', _captcha: 'false' };
    var lines = [];
    form.querySelectorAll('input, textarea, select').forEach(function (el) {
      if (!el.name || el.name === '_honey') return;
      if ((el.type === 'radio' || el.type === 'checkbox') && !el.checked) return;
      var v = el.type === 'checkbox' ? 'Yes' : (el.value || '').trim();
      if (!v) return;
      data[el.name] = v; lines.push(el.name + ': ' + v);
    });
    if (form.elements['_honey'].value) return;
    data._replyto = form.elements['Email'].value;
    btn.disabled = true; btn.style.opacity = '0.7'; status.style.color = '#3B5566'; status.textContent = 'Sending…';
    fetch('https://formsubmit.co/ajax/' + TO, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data)
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) !== 'true') throw new Error(j.message || 'send failed'); }); })
      .then(function () {
        form.innerHTML = '<h2 style="margin: 0; font-family: \'Libre Baskerville\', serif; font-size: 30px">Thank you!</h2>' +
          '<p style="margin: 0; font-size: 18px; line-height: 1.65; color: #3B5566">We received your membership request. A pastor will reach out soon. We’re so glad you want to be part of the Church Acts 2:42 family.</p>';
        wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
      })
      .catch(function () {
        btn.disabled = false; btn.style.opacity = '';
        status.style.color = '#8A4A22';
        status.innerHTML = 'We couldn’t send your request just now. <a href="mailto:' + TO + '?subject=' + encodeURIComponent('Membership inquiry') + '&body=' + encodeURIComponent(lines.join('\n')) + '" style="color: #8A4A22; font-weight: 700">Email it to us instead</a>.';
      });
  });
})();

// Prayer board hearts
document.querySelectorAll('button.pray').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var on = btn.getAttribute('aria-pressed') !== 'true';
    var n = parseInt(btn.getAttribute('data-count'), 10) + (on ? 1 : 0);
    btn.setAttribute('aria-pressed', String(on));
    btn.querySelector('path').setAttribute('fill', on ? '#C77D4F' : 'none');
    btn.querySelector('.pray-count').textContent = n + ' ' + btn.getAttribute('data-unit');
  });
});

// Ministry directory: open on hover for mouse users; tap or keyboard toggles everywhere
if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('details.mdir').forEach(function (d) {
    var pinned = false;
    var timer = null;  // open only after the mouse rests on it for 1 second
    d.addEventListener('mouseenter', function () { clearTimeout(timer); timer = setTimeout(function () { d.open = true; }, 1000); });
    d.addEventListener('mouseleave', function () { clearTimeout(timer); if (!pinned) d.open = false; });
    d.querySelector('summary').addEventListener('click', function (e) {
      e.preventDefault(); pinned = !pinned || !d.open; d.open = pinned;
    });
  });
}

// Spiritual gifts assessment (Romans 12)
(function () {
  var quiz = document.getElementById('gift-quiz');
  if (!quiz) return;
  var err = document.getElementById('gift-error');
  var results = document.getElementById('gift-results');
  var NAMES = { perceiving: 'Perceiving', serving: 'Serving', teaching: 'Teaching', encouraging: 'Encouraging',
                giving: 'Giving', leading: 'Leading', mercy: 'Showing mercy' };
  quiz.addEventListener('change', function () { err.hidden = true; });
  document.getElementById('gift-submit').addEventListener('click', function () {
    var groups = {}, total = {};
    quiz.querySelectorAll('input[type="radio"]').forEach(function (r) {
      groups[r.name] = groups[r.name] || false;
      if (r.checked) { groups[r.name] = true; total[r.dataset.gift] = (total[r.dataset.gift] || 0) + Number(r.value); }
    });
    var missing = Object.keys(groups).filter(function (k) { return !groups[k]; });
    if (missing.length) {
      err.hidden = false;
      var first = quiz.querySelector('input[name="' + missing[0] + '"]');
      if (first) first.focus();
      return;
    }
    var ranked = Object.keys(total).sort(function (a, b) { return total[b] - total[a]; });
    var cutoff = total[ranked[Math.min(2, ranked.length - 1)]];
    var top = ranked.filter(function (g, i) { return i < 3 || total[g] === cutoff; }).slice(0, 4);
    document.querySelectorAll('[data-result]').forEach(function (c) {
      var i = top.indexOf(c.dataset.result);
      c.hidden = i < 0; c.style.order = i;
    });
    // fill the top 3 gifts, in order, into the Get involved form
    document.querySelectorAll('#get-involved select[data-rank]').forEach(function (sel) {
      var g = top[Number(sel.dataset.rank) - 1];
      sel.value = g ? NAMES[g] : '';
    });
    results.hidden = false;
    results.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();

// Live prayer board: renders approved requests from the Base44 public feed.
(function () {
  var box = document.getElementById('live-board');
  if (!box || !box.getAttribute('data-feed')) return;
  var es = document.documentElement.lang === 'es';
  var app = box.getAttribute('data-app');
  function esc(t) { var d = document.createElement('div'); d.textContent = t == null ? '' : String(t); return d.innerHTML; }
  function ago(iso) {
    var d = new Date(iso); if (isNaN(d)) return '';
    var days = Math.floor((Date.now() - d) / 864e5);
    if (days < 1) return es ? 'hoy' : 'today';
    if (days === 1) return es ? 'ayer' : 'yesterday';
    if (days < 30) return es ? 'hace ' + days + ' días' : days + ' days ago';
    return d.toLocaleDateString(es ? 'es' : 'en-US', { month: 'short', day: 'numeric' });
  }
  fetch(box.getAttribute('data-feed'), { headers: { Accept: 'application/json' } })
    .then(function (r) { if (!r.ok) throw r; return r.json(); })
    .then(function (data) {
      var items = Array.isArray(data) ? data : (data.requests || data.items || data.data || []);
      if (!items.length) return;
      box.innerHTML = items.slice(0, 12).map(function (it) {
        var n = it.prayer_count || 0;
        var names = (it.prayed_by || it.prayer_names || []).slice(0, 3);
        var who = names.length ? (es ? 'De acuerdo: ' : 'Agreeing: ') + names.map(esc).join(', ') + (n > names.length ? (es ? ' y ' : ' and ') + (n - names.length) + (es ? ' más' : (n - names.length === 1 ? ' other' : ' others')) : '') : '';
        var answered = it.status === 'answered';
        var link = app + '?request=' + encodeURIComponent(it.id);
        return '<div style="background:#FFFFFF;border:1px solid #E3DACB;border-radius:14px;padding:24px;display:flex;flex-direction:column;gap:12px">' +
          '<div style="display:flex;justify-content:space-between;gap:12px;font-size:15px"><span style="font-weight:700;color:#2F4858">' + esc(it.display_name || (es ? 'Anónimo' : 'Anonymous')) + '</span><span style="color:#4F6676">' + esc(ago(it.approved_at || it.created_at)) + '</span></div>' +
          (answered ? '<span style="align-self:flex-start;background:#F6E3D6;color:#8A4A22;font-weight:700;font-size:13px;padding:4px 10px;border-radius:999px">' + (es ? 'Testimonio de alabanza' : 'Praise report') + '</span>' : '') +
          '<p style="margin:0;font-size:17px;line-height:1.6;color:#2F4858">' + esc(it.public_text) + '</p>' +
          (answered && it.praise_note ? '<p style="margin:0;font-size:16px;line-height:1.6;color:#8A4A22;font-style:italic">' + esc(it.praise_note) + '</p>' : '') +
          '<a href="' + link + '" target="_blank" rel="noopener" class="pray" style="align-self:flex-start;text-decoration:none;display:inline-flex;align-items:center;gap:8px;font-weight:700;font-size:16px;padding:10px 16px;border-radius:999px;background:#FFFFFF;color:#2F4858;border:2px solid #E3DACB">' +
          '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C77D4F" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>' +
          (es ? 'Estoy de acuerdo en oración · ' : 'I\'m agreeing in prayer · ') + n + '</a>' +
          (who ? '<span style="font-size:14px;color:#4F6676">' + who + '</span>' : '') +
          '</div>';
      }).join('');
      box.hidden = false; box.style.display = 'grid';
      var fb = document.getElementById('board-fallback'); if (fb) fb.hidden = true;
    })
    .catch(function () { /* keep the fallback card */ });
})();

// Interest group cards: tap/click or Enter toggles the description (touch devices have no hover)
document.querySelectorAll('.grp').forEach(function (g) {
  function t() { var o = g.classList.toggle('open'); g.setAttribute('aria-expanded', String(o)); }
  g.addEventListener('click', t);
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var timer = null;  // open only after the mouse rests on it for 1 second
    g.addEventListener('mouseenter', function () { clearTimeout(timer); timer = setTimeout(function () { g.classList.add('hover-open'); }, 1000); });
    g.addEventListener('mouseleave', function () { clearTimeout(timer); g.classList.remove('hover-open'); });
  }
  g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } });
});

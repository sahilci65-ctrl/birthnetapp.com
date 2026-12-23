(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function seen(el, fn, opt) { new IntersectionObserver(function (es) { es.forEach(fn); }, opt || {}).observe(el); }

  /* header */
  var top = $('.top');
  function head() { top.classList.toggle('solid', scrollY > innerHeight * 0.7); }
  addEventListener('scroll', head, { passive: true }); head();

  /* hero video + pause */
  var hero = $('#heroVideo'), pause = $('#pause'), wants = !calm;
  function label() { pause.textContent = wants ? 'Pause video' : 'Play video'; }
  pause.hidden = false; label();
  pause.onclick = function () { wants = !wants; label(); wants ? play(hero) : hero.pause(); };
  seen(hero, function (e) { if (e.isIntersecting && wants) play(hero); else hero.pause(); });

  /* hero name flips like a calendar page */
  var names = ['Emma’s', 'Noah’s', 'Mum’s', 'Mia’s', 'Leo’s', 'Dad’s', 'Ava’s'], ni = 0, flip = $('#flip');
  if (!calm) setInterval(function () {
    if (document.hidden || !wants || scrollY > innerHeight) return;
    ni = (ni + 1) % names.length;
    $$('.out', flip).forEach(function (o) { o.remove(); });
    var old = flip.firstElementChild; old.className = 'out';
    var n = document.createElement('span'); n.className = 'in'; n.textContent = names[ni]; flip.appendChild(n);
    setTimeout(function () { old.remove(); }, 600);
  }, 2800);

  /* dates */
  var DAY = 864e5, now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  function next(m, d) {
    var y = today.getFullYear(), t = new Date(y, m, d);
    while (t.getMonth() !== m || t < today) t = new Date(++y, m, d); // skips to a leap year for 29 February
    return t;
  }
  function until(t) { return Math.round((t - today) / DAY); }
  function fmt(t, o) { return t.toLocaleDateString('en-GB', o); }

  /* friends on the string */
  var pals = [['emma', 'Emma'], ['noah', 'Noah'], ['ava', 'Ava'], ['lucas', 'Lucas'], ['mia', 'Mia'], ['ethan', 'Ethan']];
  var gaps = [0, 6, 23, 58, 121, 240];
  pals = pals.map(function (p, i) { var t = new Date(today); t.setDate(t.getDate() + gaps[i]); return { id: p[0], name: p[1], date: t }; });
  var box = $('#string'), svg = $('#wire'), list = $('#friends'), note = $('#friendNote'), lit = false, NS = 'http://www.w3.org/2000/svg';
  pals.forEach(function (p, i) {
    var li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.className = 'friend'; b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<img src="media/' + p.id + '.webp" alt="" width="92" height="92">' + p.name;
    b.onclick = function () {
      $$('.friend').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      b.classList.add('lit');
      var n = until(p.date);
      note.textContent = n === 0 ? p.name + '’s birthday is today. Say something nice.'
        : p.name + '’s birthday is on ' + fmt(p.date, { weekday: 'long', day: 'numeric', month: 'long' }) + ', ' + n + ' days from now.';
    };
    li.style.animationDelay = -i * 1.3 + 's'; li.appendChild(b); list.appendChild(li);
  });
  function hang() {
    var w = box.clientWidth, small = w < 860, rows = small ? 2 : 1, per = 6 / rows, html = '', k = 0;
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + box.clientHeight);
    for (var r = 0; r < rows; r++) {
      var y0 = 20 + r * 250, sag = small ? 95 : 150, y1 = y0 + (small ? 10 : 30), cx = w / 2, cy = y0 + sag * 1.5;
      var at = function (t) { return [(1 - t) * (1 - t) * -20 + 2 * t * (1 - t) * cx + t * t * (w + 20), (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * cy + t * t * y1]; };
      html += '<path d="M-20 ' + y0 + ' Q' + cx + ' ' + cy + ' ' + (w + 20) + ' ' + y1 + '"/>';
      var n = small ? 15 : 37;
      for (var i = 1; i < n; i++) { var c = at(i / n); html += '<circle cx="' + c[0] + '" cy="' + (c[1] + 7) + '" r="' + (small ? 6 : 7) + '" class="' + (lit ? 'lit' : '') + '"/>'; }
      for (var j = 0; j < per; j++) { var q = at((j + 0.5) / per), li = list.children[k++]; li.style.left = q[0] + 'px'; li.style.top = q[1] + 'px'; }
    }
    svg.innerHTML = html;
  }
  hang(); addEventListener('resize', hang);
  seen(box, function (e) {
    if (!e.isIntersecting || lit) return; lit = true;
    var cs = $$('circle', svg), fs = $$('.friend'), step = calm ? 0 : 1500 / cs.length;
    cs.forEach(function (c, i) { setTimeout(function () { c.classList.add('lit'); }, i * step); });
    fs.forEach(function (f, i) { setTimeout(function () { f.classList.add('lit'); }, calm ? 0 : 250 + i * 240); });
  }, { threshold: 0.45 });

  /* story */
  var story = $('#story'), beats = $$('.beat'), shots = $$('.shots img'), screens = $$('.story .screen > *'), push = $('#push'), cur = -1;
  var msgs = [['Tomorrow! 🎂', 'Emma’s special day is tomorrow.'], ['Today! 🎉', 'It’s Emma’s special day today!']];
  function beat(i) {
    if (i === cur) return; cur = i; story.dataset.beat = i;
    [beats, shots, screens].forEach(function (a) { a.forEach(function (x, j) { x.classList.toggle('on', j === i); }); });
    screens.forEach(function (x, j) { if (x.play) { if (j === i && !calm) play(x); else x.pause(); } });
    push.classList.add('away');
    if (msgs[i]) setTimeout(function () {
      if (cur !== i) return;
      $('b', push).textContent = msgs[i][0]; $('span', push).textContent = msgs[i][1]; push.classList.remove('away');
    }, 420);
  }
  function track() {
    var r = story.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return;
    var i = 0; beats.forEach(function (b, j) { if (b.getBoundingClientRect().top < innerHeight * 0.5) i = j; }); beat(i);
  }
  addEventListener('scroll', track, { passive: true }); beat(0);

  /* 365 bulbs */
  var M = $('#m'), D = $('#d'), bulbs = $('#bulbs'), answer = $('#answer'), cell = {}, prev;
  var len = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  len.forEach(function (n, m) {
    M.add(new Option(fmt(new Date(2024, m, 1), { month: 'long' }), m));
    var row = document.createElement('div'); row.className = 'month';
    row.appendChild(document.createTextNode(fmt(new Date(2024, m, 1), { month: 'short' }).slice(0, 3)));
    for (var d = 1; d <= n; d++) {
      var i = document.createElement('i'); i.dataset.k = m + '-' + d; cell[m + '-' + d] = i;
      if (new Date(today.getFullYear(), m, d) < today) i.className = 'gone';
      row.appendChild(i);
    }
    bulbs.appendChild(row);
  });
  pals.forEach(function (p) { cell[p.date.getMonth() + '-' + p.date.getDate()].classList.add('pal'); });
  function days() { var k = Math.min(+D.value || 1, len[M.value]); D.innerHTML = ''; for (var d = 1; d <= len[M.value]; d++) D.add(new Option(d, d)); D.value = k; }
  function pick() {
    if (prev) prev.classList.remove('you');
    prev = cell[M.value + '-' + D.value]; prev.classList.add('you');
    var t = next(+M.value, +D.value), n = until(t);
    answer.textContent = n === 0 ? 'That’s today. Happy birthday to you!'
      : fmt(t, { day: 'numeric', month: 'long' }) + ' is ' + (n === 1 ? 'tomorrow' : n + ' days away') + '. ' + (n > 366 ? 'The next one comes in ' + t.getFullYear() + ', on a ' : 'It falls on a ') + fmt(t, { weekday: 'long' }) + '.';
  }
  M.onchange = function () { days(); pick(); }; D.onchange = pick;
  bulbs.onclick = function (e) { var k = e.target.dataset.k; if (!k) return; k = k.split('-'); M.value = k[0]; days(); D.value = k[1]; pick(); };
  var start = new Date(today); start.setDate(start.getDate() + 100); M.value = start.getMonth(); days(); D.value = start.getDate(); pick();

  /* what's inside */
  var tabs = $$('.tabs button'), panes = $$('#tabScreen > *'), tab = 0, near = false;
  function show(i) {
    tab = i;
    tabs.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i); });
    panes.forEach(function (p, j) { p.classList.toggle('on', j === i); if (p.play) { if (j === i && near) { if (calm) p.preload = 'auto'; else play(p); } else p.pause(); } });
  }
  tabs.forEach(function (b, i) { b.onclick = function () { near = true; show(i); }; });
  seen($('#tabScreen'), function (e) { near = e.isIntersecting; show(tab); });

  /* happy birthday, nine ways */
  var hb = [['en', 'Happy birthday'], ['tr', 'İyi ki doğdun'], ['de', 'Alles Gute zum Geburtstag'], ['ja', 'お誕生日おめでとう'], ['fr', 'Joyeux anniversaire'], ['ru', 'С днём рождения'], ['es', 'Feliz cumpleaños'], ['ko', '생일 축하해'], ['pt', 'Feliz aniversário']];
  $('#track').innerHTML = hb.concat(hb).map(function (x) { return '<span lang="' + x[0] + '">' + x[1] + '</span>'; }).join('');

  /* confetti, once */
  var fired = false;
  if (!calm) seen($('#last'), function (e) {
    if (!e.isIntersecting || fired) return; fired = true;
    var c = $('#confetti'), g = c.getContext('2d'), s = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight;
    c.width = w * s; c.height = h * s; g.scale(s, s);
    var col = ['#e23a82', '#ffc861', '#ffffff', '#2b8cee', '#17303b'], bits = [];
    for (var i = 0; i < 170; i++) { var L = i % 2; bits.push({ x: L ? w : 0, y: h * 0.75, vx: (L ? -1 : 1) * (3 + Math.random() * w / 95), vy: -(7 + Math.random() * 15), r: Math.random() * 6, v: Math.random() * 0.3 - 0.15, z: 6 + Math.random() * 8, c: col[i % 5] }); }
    var last = performance.now(), t0 = last;
    (function draw(t) {
      var k = Math.min((t - last) / 16.7, 3) || 0; last = t; g.clearRect(0, 0, w, h);
      bits.forEach(function (b) {
        b.vx *= Math.pow(0.985, k); b.vy = Math.min(b.vy + 0.32 * k, 3.4); b.x += b.vx * k; b.y += b.vy * k; b.r += b.v * k;
        g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.fillStyle = b.c; g.fillRect(-b.z / 2, -b.z / 4, b.z, b.z / 2 * Math.abs(Math.cos(b.r * 2)) + 1); g.restore();
      });
      if (t - t0 < 9000) requestAnimationFrame(draw); else g.clearRect(0, 0, w, h);
    })(last);
  }, { threshold: 0.35 });
})();

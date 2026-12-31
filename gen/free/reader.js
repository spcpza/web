/* The pictures of the new-hand book. Every page is a plain <img>; the page you are on is also a small scene, played on ONE
   shared canvas. Only this page and its two neighbours are in memory. */
(function () {
  var book = document.getElementById('book'), pages = Array.prototype.slice.call(book.querySelectorAll('.page'));
  var still = '', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var shape = function () { return innerWidth < innerHeight ? 'portrait' : 'land'; };
  var url = function (i, map) { return '/free-book/' + pages[i].dataset.n + '-' + shape() + (map || still + '.webp') + '?v=' + ART_V; };
  var at = function () { return Math.max(0, Math.min(pages.length - 1, Math.round(book.scrollLeft / Math.max(1, book.clientWidth)))); };
  var art = pages.map(function (p) { return p.querySelector('img.art'); });
  art.forEach(function (im, i) { im.decoding = 'async'; im.draggable = false; im.addEventListener('error', function () {    // a dropped download is asked for again, three times
    if (!im.getAttribute('src')) return; var n = (+im.dataset.r || 0) + 1; im.dataset.r = n; if (n > 3) return; setTimeout(function () { if (im.dataset.want) im.src = url(i) + '&r=' + n; }, 500 * n); });
    im.addEventListener('load', function () { im.dataset.r = 0; }); });
  function keep(i) {
    for (var k = 0; k < art.length; k++) {
      if (Math.abs(k - i) <= 1) { var u = url(k); if (art[k].dataset.want !== u) { art[k].dataset.want = u; art[k].fetchPriority = k === i ? 'high' : 'auto'; art[k].src = u; } }
      else if (art[k].dataset.want) { delete art[k].dataset.want; art[k].removeAttribute('src'); }
    }
  }
  // ── what part of the painting shows ──  On a tall screen the picture is slid so that everyone's feet (about .705 down the
  // painting) stand just above the words, however short Safari's bars make the screen; what is cut off waits at the top,
  // to be found by tilting. data-top = the highest thing on that page that must always be seen.
  function view(i, W, H) {
    var up = W < H, a = W / H, low = a > 2, z = up ? .90 : low ? 1 : .95, A = up ? .5 : 1.6, kx = a > A ? z : z * a / A, ky = a > A ? z * A / a : z, sl = 1 - ky, y = sl / 2;
    if (up) { var ch = PH(i); y = Math.max(y, Math.min(.705 - (1 - .05 - ch / H) * ky, sl * .86, +(pages[i].dataset.top || 1))); y = Math.min(y, sl); }
    if (low) y = Math.max(0, Math.min(sl, +pages[i].dataset.low + .3225 - ky / 2));                          // a phone held sideways (Dec 30)
    return { kx: kx, ky: ky, y: y, sl: sl, z: z };
  }
  function frame() { for (var i = Math.max(0, at() - 2); i < Math.min(art.length, at() + 3); i++) { var q = view(i, innerWidth, book.clientHeight), p = 100 * (q.sl ? q.y / q.sl : .5); art[i].style.objectPosition = art[i].style.transformOrigin = '50% ' + p + '%'; art[i].style.transform = 'scale(' + 1 / q.z + ')'; } }
  // ── the words ──  No box (Dec 31, Fred: "keep no box, make it the main version"). The painting has the whole screen; the story stands at its foot in one kind of golden letter on every page
  // ("i want to emphasize the art", "we have to decide on one", "if the text is on the top, the focus is not on the art. maybe put it below?").
  var PF = 20, leaf = [], low = {}, touch = 'ontouchstart' in window;
  // The height it is measured by is the screen with all of the browser's bars showing (100svh). On an iPhone the bars come and go while you read, and the letters used to grow and shrink with them (Dec 31, Fred: "uniform in size").
  var rule = document.createElement('i'); rule.setAttribute('aria-hidden', 'true'); rule.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none'; document.body.appendChild(rule);
  function plain() {      // one size of letter for the whole book: as large as its longest row allows.
    var W = innerWidth, H = Math.min(book.clientHeight, rule.offsetHeight || 1e9); if (touch) H = low[W] = Math.min(low[W] || 1e9, H);      // …and once small, never bigger again on the same screen
    var up = W < H, R = document.documentElement, g = document.createElement('canvas').getContext('2d'), wide = 0; g.font = "100px 'Hand', 'EB Garamond', Georgia, serif";
    leaf.forEach(function (b) { if (b) b.rows.forEach(function (x) { wide = Math.max(wide, g.measureText(x).width / 100); }); });
    var f = PF = Math.min(W * (up ? .895 : .36) / wide, up ? H * .0272 : Math.max(Math.min(H * .056, 22), H * .036)), v = Math.max(11, f * .6); R.style.setProperty('--pf', f.toFixed(2) + 'px'); R.style.setProperty('--pv', v.toFixed(2) + 'px');
  }
  function PH(i) { var b = leaf[i]; return PF * (Math.max(4, b ? b.rows.length : 0) * 1.34 + .42) + Math.max(11, PF * .6) * 1.34 + 8 + (i === pages.length - 1 ? 34 : 0); }      // the room a page's words take: everyone's feet stand above them
  function sign(ch, y, u) {      // one small painted sign, gold with the letters' own soft brown border
    var c = document.createElement('canvas'), g; c.width = c.height = 66; g = c.getContext('2d'); [['rgba(74,46,20,.36)', .46], ['#5a3a1c', .29], ['#ffe9a3', .17]].forEach(function (q) { var f = g.createLinearGradient(8, 8, 58, 58); ['#fff3c8', '#ffe49a', '#fff3c8', '#f6d582'].forEach(function (c, j) { f.addColorStop(j / 3, c); }); g.strokeStyle = q[1] === .17 ? f : q[0]; LETTERS.row(g, ch, 33, y, u, q[1], 3, 1e4, false, 0); }); return c;
  }
  ['prev', 'next'].forEach(function (k, i) { var b = document.getElementById(k); if (b) { b.textContent = ''; b.appendChild(sign(i ? '›' : '‹', 54, 30)); } });
  (function () {
    pages.forEach(function (p, i) {
      var l = p.querySelector('.line'), v = p.querySelector('.verse'), b, q, n; if (!l) return; b = document.createElement('div'); b.className = 'say p' + p.dataset.n; q = document.createElement('p'); b.rows = []; said(l).forEach(function (x) { var c = x.length > 33 ? x.indexOf(', ') : -1; if (c > 0) b.rows.push(x.slice(0, c + 1), x.slice(c + 2)); else b.rows.push(x); }); b.rows.forEach(function (x, k) { if (k) q.appendChild(document.createElement('br')); q.appendChild(document.createTextNode(x)); }); q.className = 'foil'; q.dataset.t = b.rows.join('\n'); b.appendChild(q);
      if (v) { q = document.createElement('small'); q.textContent = said(v).join(' ').replace(/— /, '—\u00a0').replace(/(\d?) ?(\w+) (\d+:\d+)$/, function (m) { return m.replace(/ /g, '\u00a0'); }); b.appendChild(q); }
      if (n = p.querySelector('.endnav')) { [].forEach.call(n.querySelectorAll('a,button'), function (a, k) { var c = sign('↺⚿⚭'[k], 50, 21); a.textContent = ''; a.appendChild(c); a.title = ['Read the story again', 'Privacy', 'Share the story'][k]; a.setAttribute('aria-label', a.title); }); b.appendChild(n); }
      p.appendChild(b); leaf[i] = b; });
    art.forEach(function (im, i) { im.addEventListener('load', function () {      // what the letters of a page mirror: its own painting, turned over, small and soft: three parts of it in seven of gold (Fred: "make it very subtle, and gold-ish")
      var w = 40, h = 40, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), d, k, m; c.width = w; c.height = h; g.imageSmoothingQuality = 'high'; g.translate(0, h); g.scale(1, -1);
      try { g.drawImage(im, 0, 0, w, h); d = g.getImageData(0, 0, w, h); } catch (e) { return; }
      for (k = 0; k < d.data.length; k += 4) { m = (d.data[k] * .3 + d.data[k + 1] * .59 + d.data[k + 2] * .11) / 255; var v = [0, 1, 2].map(function (e) { return Math.max(0, Math.min(255, m * 255 + (d.data[k + e] - m * 255) * 1.25)); }); m = Math.max(.10, (.75 - m) / (1.0001 - m)); for (var e = 0; e < 3; e++) d.data[k + e] = (v[e] + (255 - v[e]) * m) * .3 + [255, 228, 150][e] * .7; }
      g.putImageData(d, 0, 0); pages[i].style.setProperty('--mir', 'url(' + c.toDataURL('image/png') + ')'); }); });
    [].forEach.call(document.querySelectorAll('.cover h1, .cover .sub'), function (q) { q.classList.add('foil'); q.dataset.t = q.textContent; });
    plain(); if (document.fonts && document.fonts.load) document.fonts.load("20px 'Hand'").then(function () { plain(); frame(); }, function () {});
  })();
  // ── the stage ──  The page you are on is played on ONE shared canvas (stage.js draws it, scenes.js says what happens). The still picture is the
  // first moment of the scene, so nothing jumps when it begins; the other pages wait as stills. Tilting is as before: the people and the ground
  // they stand on are one solid scene, only what lies behind it slides. The picture itself never drifts.
  var cv = document.createElement('canvas'), cur = null, raf = 0, job = 0, tx = 0, ty = 0, sx = 0, sy = 0, mx = 0, my = 0, lite = 0, slow = 0; cv.className = 'free'; cv.setAttribute('aria-hidden', 'true');
  var STEP = { portrait: [.095, .028], land: [.055, .015] };       // gen/free/towebp.py checks the same numbers
  var S = calm ? { ok: false } : new Stage(cv); still = S.ok ? '' : '-end';                    // no moving pictures wanted, or possible: then the last moment of each scene is the picture
  function pic(u) { var im = new Image(); im.src = u; return im.decode ? im.decode().then(function () { return im; }, function () { return ready(im); }) : ready(im); }
  function ready(im) { return new Promise(function (ok, no) { if (im.complete && im.naturalWidth) return ok(im); im.addEventListener('load', function () { ok(im); }, { once: true }); im.addEventListener('error', no, { once: true }); setTimeout(no, 20000); }); }
  function get(u, k) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status + ' ' + u); return r[k](); }); }
  function wakeUp(i, again) {                                      // the page has settled: let its scene begin
    if (!S.ok || S.lost()) return; var id = ++job, u = url(i); if (cur && cur.u === u) return;
    Promise.all([get(url(i, '.json'), 'json'), pic(url(i, '-sky.webp')), pic(url(i, '-bg.webp')), pic(url(i, '-ob.webp')), get(url(i, '.bin'), 'arrayBuffer'), ready(art[i])]).then(function (R) {
      if (id !== job || at() !== i || S.lost()) return; cancelAnimationFrame(raf); cv.classList.remove('on');
      S.load(R[0], R[1], R[2], R[3], R[4], pages[i].dataset.n); cur = { i: i, u: u, t0: performance.now() + 460, step: STEP[shape()] }; art[i].after(cv); draw.last = 0; draw(performance.now());
      requestAnimationFrame(function () { cv.classList.add('on'); }); if (i + 1 < pages.length) setTimeout(function () { if (at() === i) ['.json', '-sky.webp', '-bg.webp', '-ob.webp', '.bin'].forEach(function (k) { fetch(url(i + 1, k), { priority: 'low' }).catch(function () {}); }); }, 1500);      // the next scene is fetched while this one plays
    }).catch(function (e) { again = again || 0; if (again > 2) console.warn(e); if (id === job && again < 4) setTimeout(function () { if (id === job && at() === i) wakeUp(i, again + 1); }, 800 << again); });      // what did not arrive is asked for again, not given up on
  }
  // Dec 29, Fred: "the tilt to explore only works vertically… do a medium one": the whole scene slides sideways too, all of it together, about a fifth of the
  // screen each way. The pictures are painted wider than the page (book.mjs OV); this never shows their edge. With a mouse nothing slides: there is no tilt.
  var WIDE = { portrait: 1.2, land: 1.12 }, side = function (kx) { return touch ? Math.max(0, Math.min(.17, WIDE[shape()] / 2 - kx / 2 - .012)) : 0; };
  var cl = function (x) { return Math.max(-1, Math.min(1, x)); };
  var begin = function (t) { return t <= 0 ? 0 : t < .8 ? t * t / 1.6 : t - .4; };      // the clock of a scene starts from rest too
  function draw(now) {
    if (!cur || document.hidden) return; raf = requestAnimationFrame(draw); var gap = now - (draw.last || now); if (lite > 2 && draw.last && gap < 30) return;
    // a phone that cannot keep up gets a slightly coarser picture first, and only then fewer pictures a second
    if (draw.last && gap < 200 && now > cur.t0 + 800) { slow = slow * .97 + gap * .03; if (slow > 23 && lite < 3) { lite++; slow = 16; } } if (draw.last && gap > 50) { cur.t0 += gap - 34; gap = 34; } draw.last = now;      // if the phone holds its breath, the scene waits for it: nobody leaps ahead
    var d = Math.min(devicePixelRatio || 1, [2, 1.6, 1.3, 1.3][lite]), W = Math.round(cv.clientWidth * d), Hh = Math.round(cv.clientHeight * d); if (!W || !Hh) return;
    var kk = 1 - Math.exp(-gap / 135); mx += (tx - mx) * kk; my += (ty - my) * kk; sx += (mx - sx) * kk; sy += (my - sy) * kk; var e = Math.max(0, Math.min(1, (now - cur.t0) / 700)), X = sx * (e = e * e * (3 - 2 * e)), Y = sy * e;      // straight until the canvas has fully covered the still picture, then it eases into the lean: never two pictures at once
    var g = Math.max(0, 1 - (now - cur.t0) / 2600), hx = (X + g * g * g * 1.1).toFixed(3), hy = Y.toFixed(3); if (hx !== cur.hx || hy !== cur.hy) { cur.hx = hx; cur.hy = hy; pages[cur.i].style.setProperty('--hx', hx); pages[cur.i].style.setProperty('--hy', hy); }      // the foil of the letters answers the lean; it glides once as the page opens, then lies still
    var q = view(cur.i, cv.clientWidth, cv.clientHeight), m = .036, y = q.y + (Y < 0 ? Y * Math.min(.16, Math.max(0, q.y - m)) : Y * Math.max(0, q.sl - q.y - m));
    S.draw({ kx: q.kx, ky: q.ky, cx: X * side(q.kx), cy: y - q.sl / 2, tx: X * cur.step[0], ty: Y * cur.step[1], t: begin((now - cur.t0) / 1000) }, W, Hh);
  }
  // the words of the book as rows, just as they are written there
  function said(n) { var o = ['']; (function go(n) { n.childNodes.forEach(function (c) { if (c.nodeType === 3) o[o.length - 1] += c.data; else if (c.nodeName === 'BR') o.push(''); else if (!/sr-only/.test(c.className)) { if (c.nodeName === 'B') o.push(''); go(c); } }); })(n); return o.map(function (x) { return x.replace(/\s+/g, ' ').trim(); }).filter(Boolean); }
  // a tap goes to the picture; newbook.py lets the book's own tap ask here first
  window.TOUCH = function (x, y) { if (!cur || !cv.classList.contains('on') || cur.i !== at()) return false; var r = cv.getBoundingClientRect(); window.WOKE = S.touch((x - r.left) / r.width, (y - r.top) / r.height); return true; };
  var T = 0, seen = -1;
  function turn() { var i = at(); if (i !== seen) { seen = i; keep(i); plain(); } frame(); clearTimeout(T); T = setTimeout(function () { wakeUp(at()); }, 140); }
  book.addEventListener('scroll', turn, { passive: true });
  var was = shape(); addEventListener('resize', function () { plain(); frame(); if (shape() !== was) { was = shape(); cur = null; cv.classList.remove('on'); seen = -1; } turn(); });
  document.addEventListener('visibilitychange', function () { cancelAnimationFrame(raf); if (document.hidden) turn.away = performance.now(); else if (cur) { cur.t0 += performance.now() - (turn.away || performance.now()); draw.last = 0; raf = requestAnimationFrame(draw); } });                 // the scene waits for you
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); cancelAnimationFrame(raf); cv.classList.remove('on'); cur = null; });
  cv.addEventListener('webglcontextrestored', function () { S.reboot(); turn(); });
  keep(at()); setTimeout(turn, 200); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(frame, 50); });                        // after the /#N jump
  // ── looking round: tilt on a phone, the pointer everywhere else ──
  var D = window.DeviceOrientationEvent, g0 = null, fr = null, fp = 0, tT = 0, wrap = function (d) { return ((d + 540) % 360) - 180; };
  function onTilt(e) {
    if (e.beta == null || e.gamma == null || (!e.alpha && !e.beta && !e.gamma)) return; var r = Math.PI / 180, b = e.beta * r, c = e.gamma * r, x = Math.cos(b) * Math.sin(c), y = -Math.sin(b), z = -Math.cos(b) * Math.cos(c);
    var q = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * r, roll = Math.asin(cl(x * Math.cos(q) - y * Math.sin(q))) / r, pitch = Math.atan2(-(x * Math.sin(q) + y * Math.cos(q)), -z) / r;
    var n = performance.now(), dt = tT ? Math.min(.5, (n - tT) / 1000) : 0, k = dt ? 1 - Math.exp(-dt / .06) : 1; tT = n; if (fr == null) { fr = roll; fp = g0 = pitch; }      // the same feel as the book: a short smoothing,
    fr += (roll - fr) * k; fp += wrap(pitch - fp) * k; var dp = wrap(fp - g0); g0 += dp * (dt ? 1 - Math.exp(-dt / 8) : 0); tx = cl(fr / 30); ty = cl(-dp / 24);                     // and "straight ahead" slowly follows your grip
  }
  // No button (Dec 30, Fred: the slide is small, so nothing should promise "explore"). An iPhone only gives the tilt after a tap, so the first tap on a
  // story page, the one that moves the story on, also asks. Whatever the answer, it is asked once; the other phones need no asking.
  if (D && !calm && touch) {
    var on = function () { addEventListener('deviceorientation', onTilt); }, p0 = null, busy = false;
    var press = function (e) { var q = e.touches[0]; p0 = e.touches.length === 1 ? [q.clientX, q.clientY, e.timeStamp] : null; };
    var tap = function (e) { var p = p0, q = e.changedTouches[0]; p0 = null; if (!p || busy || at() === 0 || Math.hypot(q.clientX - p[0], q.clientY - p[1]) > 10 || e.timeStamp - p[2] > 450 || e.target.closest && e.target.closest('a,button,nav,.endnav')) return; busy = true;
      D.requestPermission().then(function (s) { removeEventListener('touchstart', press); removeEventListener('touchend', tap); if (s === 'granted') on(); }, function () { busy = false; }); };
    var ask = function () { addEventListener('touchstart', press, { passive: true }); addEventListener('touchend', tap, { passive: true }); };
    if (D.requestPermission) D.requestPermission().then(function (s) { if (s === 'granted') on(); else ask(); }, ask); else on();
  }
  book.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { tx = cl(e.clientX / innerWidth * 2 - 1); ty = cl(e.clientY / innerHeight * 2 - 1); } }, { passive: true });
})();

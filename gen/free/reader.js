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
      else if (art[k].dataset.want) { delete art[k].dataset.want; art[k].removeAttribute('src'); delete kept[k]; if (art[k].dry) { art[k].dry.width = 0; art[k].dry.remove(); art[k].dry = null; } }
    }
  }
  // ── what part of the painting shows ──  On a tall screen the picture is slid so that everyone's feet (about .705 down the
  // painting) stand just above the story card, however short Safari's bars make the screen; what is cut off waits at the top,
  // to be found by tilting. data-top = the highest thing on that page that must always be seen.
  function view(i, W, H) {
    var up = W < H, a = W / H, low = a > 2, z = up ? .90 : low ? 1 : .95, A = up ? .5 : 1.6, kx = a > A ? z : z * a / A, ky = a > A ? z * A / a : z, sl = 1 - ky, y = sl / 2;
    if (up) { var ch = PLAIN ? PH(i) : parseFloat(document.documentElement.style.getPropertyValue('--cardh')) || 206; y = Math.max(y, Math.min(.705 - (1 - .05 - ch / H) * ky, sl * .86, +(pages[i].dataset.top || 1))); y = Math.min(y, sl); }
    if (low) y = Math.max(0, Math.min(sl, +pages[i].dataset.low + .3225 - ky / 2));                          // a phone held sideways (Dec 30)
    return { kx: kx, ky: ky, y: y, sl: sl, z: z };
  }
  function frame() { for (var i = Math.max(0, at() - 2); i < Math.min(art.length, at() + 3); i++) { var q = view(i, innerWidth, book.clientHeight), p = 100 * (q.sl ? q.y / q.sl : .5); art[i].style.objectPosition = art[i].style.transformOrigin = '50% ' + p + '%'; art[i].style.transform = 'scale(' + 1 / q.z + ')'; } }
  // ── the plain words ──  /newbook?plain (Dec 30, Fred: "the writing is just purple… try the most plain maybe", "i want to emphasize the art", "we have to decide on one", then of the top corner:
  // "if the text is on the top, the focus is not on the art. maybe put it below?"). The painting has the whole screen; the story stands at its foot, one kind of light letter on every page, over one evening that rises from the ground.
  var PLAIN = /[?&](plain|paint)\b/.test(location.search), PF = 20, leaf = [];
  function plain() {      // one size of letter for the whole book: as large as its longest row allows.
    var W = innerWidth, H = book.clientHeight, up = W < H, R = document.documentElement, g = document.createElement('canvas').getContext('2d'), wide = 0; g.font = "100px 'Hand', 'EB Garamond', Georgia, serif";
    leaf.forEach(function (b) { if (b) b.rows.forEach(function (x) { wide = Math.max(wide, g.measureText(x).width / 100); }); });
    var f = PF = Math.min(W * (up ? .895 : .36) / wide, up ? H * .0272 : Math.max(Math.min(H * .056, 22), H * .036)), v = Math.max(11, f * .6); R.style.setProperty('--pf', f.toFixed(2) + 'px'); R.style.setProperty('--pv', v.toFixed(2) + 'px');
  }
  function PH(i) { var b = leaf[i]; return PF * (Math.max(4, b ? b.rows.length : 0) * 1.34 + .42) + Math.max(11, PF * .6) * 1.34 + 8 + (i === pages.length - 1 ? 34 : 0); }      // the room a page's words take: everyone's feet stand above them
  if (PLAIN) (function () {
    document.documentElement.classList.add('plain'); pages.forEach(function (p, i) {
      var l = p.querySelector('.line'), v = p.querySelector('.verse'), b, q, n; if (!l) return; b = document.createElement('div'); b.className = 'say p' + p.dataset.n; q = document.createElement('p'); b.rows = []; said(l).forEach(function (x) { var c = x.length > 33 ? x.indexOf(', ') : -1; if (c > 0) b.rows.push(x.slice(0, c + 1), x.slice(c + 2)); else b.rows.push(x); }); b.rows.forEach(function (x, k) { if (k) q.appendChild(document.createElement('br')); q.appendChild(document.createTextNode(x)); }); q.className = 'foil'; q.dataset.t = b.rows.join('\n'); b.appendChild(q);
      if (v) { q = document.createElement('small'); q.textContent = said(v).join(' ').replace(/— /, '—\u00a0').replace(/(\d?) ?(\w+) (\d+:\d+)$/, function (m) { return m.replace(/ /g, '\u00a0'); }); b.appendChild(q); }
      if (n = p.querySelector('.endnav')) { [].forEach.call(n.querySelectorAll('a'), function (a, k) { var c = document.createElement('canvas'), g; c.width = c.height = 66; g = c.getContext('2d'); [['rgba(10,17,80,.40)', .46], ['#0a1150', .29], ['#ffe9a3', .17]].forEach(function (q) { var f = g.createLinearGradient(8, 8, 58, 58); ['#fff3c8', '#ffe49a', '#fff3c8', '#f6d582'].forEach(function (c, j) { f.addColorStop(j / 3, c); }); g.strokeStyle = q[1] === .17 ? f : q[0]; LETTERS.row(g, k ? '⚿' : '↺', 33, 50, 21, q[1], 3, 1e4, false, 0); }); a.textContent = ''; a.appendChild(c); a.title = k ? 'Privacy' : 'Read the story again'; a.setAttribute('aria-label', a.title); }); b.appendChild(n); }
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
  var cv = document.createElement('canvas'), cur = null, raf = 0, job = 0, tx = 0, ty = 0, sx = 0, sy = 0, lite = 0, slow = 0; cv.className = 'free'; cv.setAttribute('aria-hidden', 'true');
  var STEP = { portrait: [.095, .028], land: [.055, .015] };       // gen/free/towebp.py checks the same numbers
  var S = calm ? { ok: false } : new Stage(cv); still = S.ok ? '' : '-end';                    // no moving pictures wanted, or possible: then the last moment of each scene is the picture
  function pic(u) { var im = new Image(); im.src = u; return im.decode ? im.decode().then(function () { return im; }, function () { return ready(im); }) : ready(im); }
  function ready(im) { return new Promise(function (ok, no) { if (im.complete && im.naturalWidth) return ok(im); im.addEventListener('load', function () { ok(im); }, { once: true }); im.addEventListener('error', no, { once: true }); setTimeout(no, 20000); }); }
  function get(u, k) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status + ' ' + u); return r[k](); }); }
  function wakeUp(i, again) {                                      // the page has settled: let its scene begin
    if (!S.ok || S.lost()) return; var id = ++job, u = url(i); if (cur && cur.u === u) return;
    Promise.all([get(url(i, '.json'), 'json'), pic(url(i, '-sky.webp')), pic(url(i, '-bg.webp')), pic(url(i, '-ob.webp')), get(url(i, '.bin'), 'arrayBuffer'), ready(art[i])]).then(function (R) {
      if (id !== job || at() !== i || S.lost()) return; cancelAnimationFrame(raf); cv.classList.remove('on');
      S.load(R[0], R[1], R[2], R[3], R[4], pages[i].dataset.n); cur = { i: i, u: u, t0: performance.now() + 460, step: STEP[shape()] }; (art[i].dry || art[i]).after(cv); write(i, innerWidth, book.clientHeight); draw.last = 0; draw(performance.now()); setTimeout(function () { dry(i + 1); setTimeout(function () { dry(i - 1); }, 40); }, 40);
      requestAnimationFrame(function () { cv.classList.add('on'); }); if (i + 1 < pages.length) setTimeout(function () { if (at() === i) ['.json', '-sky.webp', '-bg.webp', '-ob.webp', '.bin'].forEach(function (k) { fetch(url(i + 1, k), { priority: 'low' }).catch(function () {}); }); }, 1500);      // the next scene is fetched while this one plays
    }).catch(function (e) { again = again || 0; if (again > 2) console.warn(e); if (id === job && again === 4) paper(true); if (id === job && again < 4) setTimeout(function () { if (id === job && at() === i) wakeUp(i, again + 1); }, 800 << again); });      // what did not arrive is asked for again, not given up on
  }
  // Dec 29, Fred: "the tilt to explore only works vertically… do a medium one": the whole scene slides sideways too, all of it together, about a fifth of the
  // screen each way. The pictures are painted wider than the page (book.mjs OV); this never shows their edge. With a mouse nothing slides: there is no tilt.
  var WIDE = { portrait: 1.2, land: 1.12 }, touch = 'ontouchstart' in window, side = function (kx) { return touch ? Math.max(0, Math.min(.17, WIDE[shape()] / 2 - kx / 2 - .012)) : 0; };
  var cl = function (x) { return Math.max(-1, Math.min(1, x)); };
  function draw(now) {
    if (!cur || document.hidden) return; raf = requestAnimationFrame(draw); var gap = now - (draw.last || now); if (lite > 2 && draw.last && gap < 30) return;
    // a phone that cannot keep up gets a slightly coarser picture first, and only then fewer pictures a second
    if (draw.last && gap < 200 && now > cur.t0 + 800) { slow = slow * .97 + gap * .03; if (slow > 23 && lite < 3) { lite++; slow = 16; } } draw.last = now;
    var d = Math.min(devicePixelRatio || 1, [2, 1.6, 1.3, 1.3][lite]), W = Math.round(cv.clientWidth * d), Hh = Math.round(cv.clientHeight * d); if (!W || !Hh) return;
    sx += (tx - sx) * .06; sy += (ty - sy) * .06; var e = Math.max(0, Math.min(1, (now - cur.t0) / 700)), X = sx * (e = e * e * (3 - 2 * e)), Y = sy * e;      // straight until the canvas has fully covered the still picture, then it eases into the lean: never two pictures at once
    if (PLAIN) { var g = Math.max(0, 1 - (now - cur.t0) / 2600), hx = (X + g * g * g * 1.1).toFixed(3), hy = Y.toFixed(3); if (hx !== cur.hx || hy !== cur.hy) { cur.hx = hx; cur.hy = hy; pages[cur.i].style.setProperty('--hx', hx); pages[cur.i].style.setProperty('--hy', hy); } }      // the foil of the letters answers the lean; it glides once as the page opens, then lies still
    var q = view(cur.i, cv.clientWidth, cv.clientHeight), m = .036, y = q.y + (Y < 0 ? Y * Math.min(.16, Math.max(0, q.y - m)) : Y * Math.max(0, q.sl - q.y - m));
    if (write.n) S.ink([1, 1, 1, 1, 1, 1, 1, 1, .84], .75);         // the words are simply there, from the first moment (Dec 30, Fred: "readable asap")
    S.draw({ kx: q.kx, ky: q.ky, cx: X * side(q.kx), cy: y - q.sl / 2, tx: X * cur.step[0], ty: Y * cur.step[1], t: Math.max(0, (now - cur.t0) / 1000) }, W, Hh);
  }
  // ── the story, painted ──  /newbook?paint (Dec 30, Fred: "what if we do not use a text box, but just paint the story on the scene?… you have to squint your eyes and then you can see"). The rows of the
  // page become a sheet of letters; stage.js gives the paint that lies inside them another pigment. They stand on the still picture already (dry), so a page has its words while it is still sliding in.
  var PAINT = !PLAIN && S.ok && /[?&]paint\b/.test(location.search), Q = new URLSearchParams(location.search);
  if (PAINT) { document.documentElement.classList.add('painted'); pages.forEach(function (p, i) { var l = p.querySelector('.line'), v = p.querySelector('.verse'), e; if (!l) return; e = document.createElement('p'); e.className = 'sr-only'; e.textContent = (said(l).join(' ') + ' ' + (v ? said(v).join(' ') : '')); p.appendChild(e); }); }     // for those who listen
  // the last page keeps its two links, as two small painted signs under the verse; the links themselves lie over them, unseen, as large as a finger
  var nav = PAINT && pages[pages.length - 1].querySelector('.endnav'), home = nav && nav.parentNode, SIGNS = '↺       ⚿', A = nav ? nav.querySelectorAll('a') : [], say = ['Read the story again', 'Privacy'], was0 = [].map.call(A, function (a) { return a.textContent; });
  function signs(on) { if (!nav) return; (on ? home.parentNode : home).appendChild(nav); [].forEach.call(A, function (a, k) { a.textContent = on ? '' : was0[k]; if (on) { a.setAttribute('aria-label', say[k]); a.title = say[k]; } else { a.removeAttribute('aria-label'); a.removeAttribute('title'); } }); }
  function place(s) { [].forEach.call(A, function (a, k) { a.style.left = s.nav[k][0] + 'px'; a.style.top = s.nav[k][1] + 'px'; }); } signs(true);
  function paper(on) { if (PAINT && on === document.documentElement.classList.contains('painted')) { document.documentElement.classList.toggle('painted', !on); signs(!on); } }                         // no scene, no painted words: then the story card is there as always
  function said(n) { var o = ['']; (function go(n) { n.childNodes.forEach(function (c) { if (c.nodeType === 3) o[o.length - 1] += c.data; else if (c.nodeName === 'BR') o.push(''); else if (!/sr-only/.test(c.className)) { if (c.nodeName === 'B') o.push(''); go(c); } }); })(n); return o.map(function (x) { return x.replace(/\s+/g, ' ').trim(); }).filter(Boolean); }
  // rows no wider than the brush can reach, broken where one would take a breath
  function fold(R, MAX) { var T = []; R.forEach(function f(s) { if (LETTERS.wide(s) <= MAX) { T.push(s); return; } var a = s.split(' '), best = 1, m = 1e9; for (var z = 1; z < a.length; z++) { var q = Math.max(LETTERS.wide(a.slice(0, z).join(' ')), LETTERS.wide(a.slice(z).join(' '))) - (/[,;:—]$/.test(a[z - 1]) ? 6 : 0); if (q < m) { m = q; best = z; } } f(a.slice(0, best).join(' ')); f(a.slice(best).join(' ')); }); return T; }
  // the verse is a footnote (Dec 30, Fred: "it is just so we give accountability… i do not want to discourage non christians from reading"): small, quiet, and on one row with its place if it fits
  function note(R, MAX) { var one = R.join(' '); return LETTERS.wide(one) <= MAX ? [one] : fold(R, MAX); }
  function write(i, W, H) { var s = sheet(i, W, H); write.n = s ? s.n : 0; if (s && i === pages.length - 1) place(s); if (s) S.words(s.px, s.cw, s.ch, s.box, s.o); else S.words(null); }
  var kept = {};
  function sheet(i, W, H) {
    var cov = !i, l = pages[i] && pages[i].querySelector(cov ? 'h1' : '.line'), key = W + 'x' + H; if (!PAINT || !l) return null; if (kept[i] && kept[i].key === key) return kept[i];
    var up = W < H, w = up ? W : W * .46, MAX = 33.3, T = cov ? said(l) : fold(said(l), MAX), VS = cov ? .56 : .50, v = pages[i].querySelector(cov ? '.sub' : '.verse'), V = v ? note(said(v), MAX / VS * .97) : [], u = cov ? Math.min(w * (up ? .88 : .70) / LETTERS.wide(T[0]), H * (up ? .030 : .066)) : +Q.get('u') || Math.min(w * .925 / MAX, H * .036), lh = u * (T.length > 4 ? 2.8 : 3.05), vh = u * VS * 2.75, end = i === pages.length - 1, SU = u * .78, sh = end ? u * 2.9 : 0, tall = (H * (up ? .957 - .685 : .80) - V.length * vh - sh - u * 2.35) / T.length, off = u * 2.2, arc = u * 1.1; lh = cov ? u * 2.3 : Math.max(u * 2.42, Math.min(lh, tall));
    var d = Math.min(2, devicePixelRatio || 1), top = off + lh * T.length + u * .55, h = top + vh * V.length + sh + arc + u * .4, y = H * (cov ? up ? .918 : .83 : up ? .957 : .945) - h, cw = Math.round(w * d), ch = Math.round(h * d), px = new Uint8Array(cw * ch * 4), c = document.createElement('canvas'), g, OUT = 5000, a, b, e;
    c.width = cw; c.height = ch; g = c.getContext('2d', { willReadFrequently: true });
    var all = function (dx, hairs) { T.forEach(function (s, r) { LETTERS.row(g, s, w / 2 - dx, off + r * lh + u * 2, u, +Q.get('b') || .30, i * 7 + r, w / 2, hairs, u); }); V.forEach(function (s, r) { LETTERS.row(g, s, w / 2 - dx, top + r * vh + u * VS * 2, u * VS, .27, i * 7 + r + 40, w / 2, hairs, u); }); if (end) LETTERS.row(g, SIGNS, w / 2 - dx, top + vh * V.length + u * 2.2, SU, .22, 5, w / 2, hairs, u); };
    g.setTransform(d, 0, 0, d, 0, 0); g.strokeStyle = 'rgba(255,255,255,.74)'; all(0, true); a = g.getImageData(0, 0, cw, ch).data; for (e = 0; e < px.length; e += 4) px[e] = a[e + 3];
    // the air round the letters: a small copy of the sheet, blurred a few times
    var f = .25, c2 = document.createElement('canvas'), g2; c2.width = Math.ceil(cw * f); c2.height = Math.ceil(ch * f); g2 = c2.getContext('2d'); g2.shadowColor = '#fff'; g2.shadowOffsetX = OUT; [3.4, 3.4, 1.5, 1.5].forEach(function (b) { g2.shadowBlur = u * b * d * f; g2.drawImage(c, -OUT, 0, cw * f, ch * f); });
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; g.drawImage(c2, 0, 0, cw, ch); b = g.getImageData(0, 0, cw, ch).data; for (e = 0; e < px.length; e += 4) px[e + 1] = b[e + 3]; c.width = c2.width = 0;
    var x = up ? 0 : .015 + ({ '01': -.035, '07': -.055, '09': -.035 }[pages[i].dataset.n] || 0), lit = (pages[i].dataset.lit || '.4 .4').split(' ')[up ? 0 : 1], L = parseFloat(lit), him = pages[i].dataset.n === '04' && !up, dark = !cov && !him && L > .54, deep = Math.max(0, Math.min(1, (L - .30) / .30));
    var sx0 = x * W + w / 2, sw = LETTERS.wide(SIGNS) * SU / 2, sy0 = y + top + vh * V.length + u * 2.2 - SU * .8;
    return kept[i] = { nav: [[sx0 - sw + SU * .75, sy0], [sx0 + sw - SU * .6, sy0]], key: key, n: T.length, px: px, cw: cw, ch: ch, box: [x, y / H, w / W, h / H], o: { g: [1, .66, .24, 1, .97, .80, 1, .82, .60], a: [.62 - .10 * deep, .54 - .08 * deep, .74 - .10 * deep, .70 + .26 * deep], him: him, n: dark ? 1 : 0, now: dark && !/n/.test(lit), j: (+Q.get('j') || .6) / W, l: [off / h, lh / h, top / h, arc / h] } };
  }
  // the same words on the still picture, worked into its own colours exactly as stage.js `word()` does it, so a page can be read while it is still sliding in and nothing changes when its scene begins
  function dry(i) {
    if (!PAINT || !art[i] || !art[i].dataset.want) return; var im = art[i], W = innerWidth, H = book.clientHeight, key = W + 'x' + H; if (im.dry && im.dry.key === key) return;
    ready(im).then(function () {
      if (Math.abs(i - at()) > 1 || key !== innerWidth + 'x' + book.clientHeight || im.dry && im.dry.key === key) return; var s = sheet(i, W, H); if (!s) return; if (i === pages.length - 1) place(s); var w = s.cw, h = s.ch, c = im.dry || document.createElement('canvas'), g, B = s.box, q = view(i, W, H), iw = im.naturalWidth, ih = im.naturalHeight; c.width = w; c.height = h; g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(im, ((B[0] - .5) * q.kx + .5) * iw, (B[1] * q.ky + q.y) * ih, B[2] * q.kx * iw, B[3] * q.ky * ih, 0, 0, w, h); var I = g.getImageData(0, 0, w, h), D = I.data, P = s.px, R = s.o.l, A = s.o.a, G = s.o.g, ss = function (a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }, F = []; for (var z = 0; z < 256; z++) F.push(Math.pow(z / 255, 1.55));
      for (var y = 0, e = 0; y < h; y++) for (var x = 0; x < w; x++, e += 4) {
        var M = P[e] / 255, m = P[e + 1] / 255; if (M + m < .02 || !x || !y || x === w - 1 || y === h - 1) { D[e + 3] = 0; continue; }
        var qx = x / w, qy = y / h, t = qx * 2 - 1, ry = qy - t * t * R[3], V = ry > R[2], K = V ? .84 : 1, k = ss(.36, .62, M) * K, a = Math.min(1, m * (1.25 + .65 * ss(R[2] - .10, R[2] + .06, ry))) * K * (1 - k) * ss(0, .14, qy) * ss(1, .93, qy) * ss(0, .05, qx) * ss(1, .95, qx) * .92 * A[3], l = (D[e] * .3 + D[e + 1] * .59 + D[e + 2] * .11) / 255, on = s.o.him && l > .6, ink = on || s.o.now; if (a > 1) a = 1; if (on) a = 0; else if (ink) a = Math.min(1, a / A[3] * .95);
        var gx = (P[e + 4] - P[e - 4]) / 255, gy = (P[e + w * 4] - P[e - w * 4]) / 255, hr = ss(.52, .98, M), n = ss(-.1, .8, Math.sin(qx * 37 + ry * 19) * .5 + Math.sin(qx * 13 - ry * 23 + 2) * .5) * .65 * (1 - hr * .6), T = Math.max(0, Math.min(1, hr * .95 + .10 + (l - .4) * .35)), S1 = 1 + Math.max(-.34, Math.min(.36, (.45 * gx - .62 * gy) * .95)), U = ink ? INK : G;
        for (z = 0; z < 3; z++) { var v = D[e + z] / 255; v += ((ink ? 1 - (1 - v) * .42 : F[D[e + z]] * A[z]) - v) * a; if (k > 0) { var p = U[z] + (U[z + 3] - U[z]) * T; p = (p + (U[z + 6] - p) * n) * S1; v += (p - v) * k; } D[e + z] = v * 255; }
      }
      g.putImageData(I, 0, 0); c.key = key; c.className = 'dry'; c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'left:' + B[0] * 100 + '%;top:' + B[1] * 100 + '%;width:' + B[2] * 100 + '%;height:' + B[3] * 100 + '%'; if (!im.dry) { im.dry = c; im.after(c); }
    }, function () {});
  }
  var INK = [.10, .10, .52, .13, .05, .34, .30, .04, .42];                                       // as WI in stage.js
  // a tap on the picture (not on the story card) goes to the picture; newbook.py lets the book's own tap ask here first
  window.TOUCH = function (x, y) { if (!cur || !cv.classList.contains('on') || cur.i !== at()) return false; var r = cv.getBoundingClientRect(); window.WOKE = S.touch((x - r.left) / r.width, (y - r.top) / r.height); return true; };
  var T = 0, seen = -1;
  function turn() { var i = at(); if (i !== seen) { seen = i; keep(i); dry(i); if (PLAIN) plain(); } frame(); clearTimeout(T); T = setTimeout(function () { wakeUp(at()); }, 140); }
  book.addEventListener('scroll', turn, { passive: true });
  var refit = 0, was = shape(); addEventListener('resize', function () { if (PLAIN) { plain(); frame(); } clearTimeout(refit); refit = setTimeout(function () { var i = at(); if (cur && write.n) write(cur.i, innerWidth, book.clientHeight); dry(i); dry(i + 1); dry(i - 1); }, 120); if (shape() !== was) { was = shape(); cur = null; cv.classList.remove('on'); seen = -1; } turn(); });
  document.addEventListener('visibilitychange', function () { cancelAnimationFrame(raf); if (document.hidden) turn.away = performance.now(); else if (cur) { cur.t0 += performance.now() - (turn.away || performance.now()); draw.last = 0; raf = requestAnimationFrame(draw); } });                 // the scene waits for you
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); cancelAnimationFrame(raf); cv.classList.remove('on'); cur = null; paper(true); });
  cv.addEventListener('webglcontextrestored', function () { S.reboot(); paper(false); turn(); });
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

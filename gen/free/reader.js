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
  // painting) stand just above the story card, however short Safari's bars make the screen; what is cut off waits at the top,
  // to be found by tilting. data-top = the highest thing on that page that must always be seen.
  function view(i, W, H) {
    var up = W < H, a = W / H, low = a > 2, z = up ? .90 : low ? 1 : .95, A = up ? .5 : 1.6, kx = a > A ? z : z * a / A, ky = a > A ? z * A / a : z, sl = 1 - ky, y = sl / 2;
    if (up) { var ch = parseFloat(document.documentElement.style.getPropertyValue('--cardh')) || 206; y = Math.max(y, Math.min(.705 - (1 - .05 - ch / H) * ky, sl * .86, +(pages[i].dataset.top || 1))); y = Math.min(y, sl); }
    if (low) y = Math.max(0, Math.min(sl, +pages[i].dataset.low + .3225 - ky / 2));                          // a phone held sideways (Dec 30)
    return { kx: kx, ky: ky, y: y, sl: sl, z: z };
  }
  function frame() { for (var i = Math.max(0, at() - 2); i < Math.min(art.length, at() + 3); i++) { var q = view(i, innerWidth, book.clientHeight), p = 100 * (q.sl ? q.y / q.sl : .5); art[i].style.objectPosition = art[i].style.transformOrigin = '50% ' + p + '%'; art[i].style.transform = 'scale(' + 1 / q.z + ')'; } }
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
      S.load(R[0], R[1], R[2], R[3], R[4], pages[i].dataset.n); cur = { i: i, u: u, t0: performance.now() + 460, step: STEP[shape()] }; art[i].after(cv); plain = lev = 0; write(i, innerWidth, book.clientHeight); draw.last = 0; draw(performance.now());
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
    var q = view(cur.i, cv.clientWidth, cv.clientHeight), m = .036, y = q.y + (Y < 0 ? Y * Math.min(.16, Math.max(0, q.y - m)) : Y * Math.max(0, q.sl - q.y - m));
    if (write.n) {                                                 // always letters of light (Psalm 119:130), and the brighter the page, the deeper the paint round them
                                                                   // each row shines as it comes, long enough to be read aloud, and then sinks into the paint, where it can still be found; the verse comes last and stays
      var sec = (now - cur.t0) / 1000 + (+Q.get('ahead') || 0), hint = +Q.get('lev') || .60, K = [], ez = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }; lev += (plain - lev) * .07;
      var vs = Math.max(.66 * ez((sec - 1.2 - write.n * 2.3) / 1.6), lev); for (var z = 0; z < 8; z++) { var a = sec - 1 - z * 2.3; K.push(z >= write.n ? vs : Math.max(ez(a / 1.1) * (1 - (1 - hint) * ez((a - 3.2) / 2.4)), lev)); } K.push(vs); S.ink(K, +(Q.get('skip') || .75)); }
    S.draw({ kx: q.kx, ky: q.ky, cx: X * side(q.kx), cy: y - q.sl / 2, tx: X * cur.step[0], ty: Y * cur.step[1], t: Math.max(0, (now - cur.t0) / 1000) }, W, Hh);
  }
  // ── the story, painted ──  /newbook?paint (Dec 30, Fred: "what if we do not use a text box, but just paint the story on the scene?… you have to squint your eyes and then you can see"). The rows of the
  // page become a sheet of letters; stage.js gives the paint that lies inside them another pigment. They come row by row, faint enough to be found; a touch makes them plain, another lets them sink back.
  var PAINT = S.ok && /[?&]paint\b/.test(location.search), Q = new URLSearchParams(location.search), plain = 0, lev = 0;
  if (PAINT) { document.documentElement.classList.add('painted'); pages.forEach(function (p, i) { var l = p.querySelector('.line'), v = p.querySelector('.verse'), e; if (!l || i === pages.length - 1) return; e = document.createElement('p'); e.className = 'sr-only'; e.textContent = (said(l).join(' ') + ' ' + (v ? said(v).join(' ') : '')).replace(/[\u0001\u0002]/g, ''); p.appendChild(e); }); }     // for those who listen
  function paper(on) { if (PAINT) document.documentElement.classList.toggle('painted', !on); }                         // no scene, no painted words: then the story card is there as always
  function said(n) { var o = ['']; (function go(n) { n.childNodes.forEach(function (c) { if (c.nodeType === 3) o[o.length - 1] += c.data; else if (c.nodeName === 'BR') o.push(''); else if (!/sr-only/.test(c.className)) { var em = c.nodeName === 'EM'; if (c.nodeName === 'B') o.push(''); if (em) o[o.length - 1] += '\u0001'; go(c); if (em) o[o.length - 1] += '\u0002'; } }); })(n); return o.map(function (x) { return x.replace(/\s+/g, ' ').trim(); }).filter(Boolean); }
  // rows no wider than the brush can reach, broken where one would take a breath
  function fold(R, MAX) { var T = []; R.forEach(function f(s) { if (LETTERS.wide(s) <= MAX) { T.push(s); return; } var a = s.split(' '), best = 1, m = 1e9; for (var z = 1; z < a.length; z++) { var q = Math.max(LETTERS.wide(a.slice(0, z).join(' ')), LETTERS.wide(a.slice(z).join(' '))) - (/[,;:—]$/.test(a[z - 1]) ? 6 : 0); if (q < m) { m = q; best = z; } } f(a.slice(0, best).join(' ')); f(a.slice(best).join(' ')); }); var on = false; return T.map(function (s) { var q = (on ? '\u0001' : '') + s; on = s.lastIndexOf('\u0001') > s.lastIndexOf('\u0002') || on && s.indexOf('\u0002') < 0; return q; }); }
  // the verse is a footnote (Dec 30, Fred: "it is just so we give accountability… i do not want to discourage non christians from reading"): small, quiet, and on one row with its place if it fits
  function note(R, MAX) { var one = R.join(' '); return LETTERS.wide(one) <= MAX ? [one] : fold(R, MAX); }
  function write(i, W, H) {
    var l = pages[i].querySelector('.line'); write.n = 0; if (!PAINT || !l || i === pages.length - 1) { S.words(null); return; }
    var up = W < H, w = up ? W : W * .46, MAX = 33.3, T = fold(said(l), MAX), VS = .50, v = pages[i].querySelector('.verse'), V = v ? note(said(v), MAX / VS * .97) : [], u = +Q.get('u') || Math.min(w * .925 / MAX, H * .036), lh = u * (T.length > 4 ? 2.8 : 3.05), vh = u * VS * 2.75, tall = (H * (up ? .957 - .685 : .80) - V.length * vh - u * 2.35) / T.length, off = u * 2.2, arc = u * 1.1; lh = Math.max(u * 2.42, Math.min(lh, tall));
    var d = Math.min(2, devicePixelRatio || 1), top = off + lh * T.length + u * .55, h = top + vh * V.length + arc + u * .4, y = H * (up ? .957 : .945) - h, cw = Math.round(w * d), ch = Math.round(h * d), px = new Uint8Array(cw * ch * 4), c = document.createElement('canvas'), g, OUT = 5000, a, b, e;
    c.width = cw; c.height = ch; g = c.getContext('2d', { willReadFrequently: true });
    var all = function (dx, hairs) { T.forEach(function (s, r) { LETTERS.row(g, s, w / 2 - dx, off + r * lh + u * 2, u, +Q.get('b') || .30, i * 7 + r, w / 2, hairs, u); }); V.forEach(function (s, r) { LETTERS.row(g, s, w / 2 - dx, top + r * vh + u * VS * 2, u * VS, .27, i * 7 + r + 40, w / 2, hairs, u); }); };
    g.setTransform(d, 0, 0, d, 0, 0); g.strokeStyle = 'rgba(255,255,255,.74)'; all(0, true); a = g.getImageData(0, 0, cw, ch).data; for (e = 0; e < px.length; e += 4) px[e] = a[e + 3];
    // the air round the letters: the finished sheet, blurred a few times (one blur of the whole, not one for every stroke)
    var c2 = document.createElement('canvas'), g2; c2.width = cw; c2.height = ch; g2 = c2.getContext('2d', { willReadFrequently: true }); g2.shadowColor = '#fff'; g2.shadowOffsetX = OUT; [3.4, 3.4, 1.5, 1.5].forEach(function (b) { g2.shadowBlur = u * b * d; g2.drawImage(c, -OUT, 0); }); b = g2.getImageData(0, 0, cw, ch).data; for (e = 0; e < px.length; e += 4) px[e + 1] = b[e + 3]; if (T.join('').indexOf('\u0001') >= 0) { g.clearRect(0, 0, w, h); g.strokeStyle = '#fff'; T.forEach(function (s, r) { LETTERS.row(g, s, w / 2, off + r * lh + u * 2, u, .75, i * 7 + r, w / 2, false, u, true); }); a = g.getImageData(0, 0, cw, ch).data; for (e = 0; e < px.length; e += 4) px[e + 2] = a[e + 3]; }     // the words the story leans on do not sink away again
    c.width = c2.width = 0;
    var x = up ? 0 : .015 + ({ '07': -.055, '09': -.035 }[pages[i].dataset.n] || 0), L = ground(x, y / H, w / W, h / H, W, H), deep = Math.max(0, Math.min(1, (L - .30) / .30)); write.n = T.length;
    S.words(px, cw, ch, [x, y / H, w / W, h / H], { g: [1, .66, .24, 1, .97, .80, 1, .82, .60], a: [.62 - .10 * deep, .54 - .08 * deep, .74 - .10 * deep, .70 + .26 * deep], him: pages[i].dataset.n === '04' && !up, j: (+Q.get('j') || .6) / W, l: [off / h, lh / h, top / h, arc / h] });
  }
  // how light the painting is where the words will stand
  function ground(x, y, w, h, W, H) { var im = art[at()], c = document.createElement('canvas'), g; c.width = c.height = 12; g = c.getContext('2d'); try { var q = view(at(), W, H), iw = im.naturalWidth, ih = im.naturalHeight; g.drawImage(im, ((x - .5) * q.kx + .5) * iw, (y * q.ky + q.y) * ih, w * q.kx * iw, h * q.ky * ih, 0, 0, 12, 12); var p = g.getImageData(0, 0, 12, 12).data, l = 0; for (var i = 0; i < 576; i += 4) l += (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 36720; return l; } catch (e) { return .4; } }
  // a tap on the picture (not on the story card) goes to the picture; newbook.py lets the book's own tap ask here first
  window.TOUCH = function (x, y) { if (!cur || !cv.classList.contains('on') || cur.i !== at()) return false; var r = cv.getBoundingClientRect(); if (write.n) plain = plain ? 0 : 1; S.touch((x - r.left) / r.width, (y - r.top) / r.height); return true; };
  var T = 0, seen = -1;
  function turn() { var i = at(); if (i !== seen) { seen = i; keep(i); } frame(); clearTimeout(T); T = setTimeout(function () { wakeUp(at()); }, 140); }
  book.addEventListener('scroll', turn, { passive: true });
  var was = shape(); addEventListener('resize', function () { if (cur && write.n && shape() === was) write(cur.i, innerWidth, book.clientHeight); if (shape() !== was) { was = shape(); cur = null; cv.classList.remove('on'); seen = -1; } turn(); });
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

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
      S.load(R[0], R[1], R[2], R[3], R[4], pages[i].dataset.n); cur = { i: i, u: u, t0: performance.now() + 460, step: STEP[shape()] }; art[i].after(cv); draw.last = 0; draw(performance.now());
      requestAnimationFrame(function () { cv.classList.add('on'); }); if (i + 1 < pages.length) setTimeout(function () { if (at() === i) ['.json', '-sky.webp', '-bg.webp', '-ob.webp', '.bin'].forEach(function (k) { fetch(url(i + 1, k), { priority: 'low' }).catch(function () {}); }); }, 1500);      // the next scene is fetched while this one plays
    }).catch(function (e) { again = again || 0; if (again > 2) console.warn(e); if (id === job && again < 4) setTimeout(function () { if (id === job && at() === i) wakeUp(i, again + 1); }, 800 << again); });      // what did not arrive is asked for again, not given up on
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
    S.draw({ kx: q.kx, ky: q.ky, cx: X * side(q.kx), cy: y - q.sl / 2, tx: X * cur.step[0], ty: Y * cur.step[1], t: Math.max(0, (now - cur.t0) / 1000) }, W, Hh);
  }
  // a tap on the picture (not on the story card) goes to the picture; newbook.py lets the book's own tap ask here first
  window.TOUCH = function (x, y) { if (!cur || !cv.classList.contains('on') || cur.i !== at()) return false; var r = cv.getBoundingClientRect(); S.touch((x - r.left) / r.width, (y - r.top) / r.height); return true; };
  var T = 0, seen = -1;
  function turn() { var i = at(); if (i !== seen) { seen = i; keep(i); } frame(); clearTimeout(T); T = setTimeout(function () { wakeUp(at()); }, 140); }
  book.addEventListener('scroll', turn, { passive: true });
  var was = shape(); addEventListener('resize', function () { if (shape() !== was) { was = shape(); cur = null; cv.classList.remove('on'); seen = -1; } turn(); });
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

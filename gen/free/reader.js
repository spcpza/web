/* The pictures of the new-hand book. Every page is a plain <img>; the page you are on is also drawn on ONE shared
   canvas, where it leans with the phone and its brush marks sway. Only this page and its two neighbours are in memory. */
(function () {
  var book = document.getElementById('book'), pages = Array.prototype.slice.call(book.querySelectorAll('.page'));
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var shape = function () { return innerWidth < innerHeight ? 'portrait' : 'land'; };
  var url = function (i, map) { return '/free-book/' + pages[i].dataset.n + '-' + shape() + (map || '') + '.webp?v=' + ART_V; };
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
    var up = W < H, z = up ? .90 : .95, A = up ? .5 : 1.6, a = W / H, kx = a > A ? z : z * a / A, ky = a > A ? z * A / a : z, sl = 1 - ky, y = sl / 2;
    if (up) { var ch = parseFloat(document.documentElement.style.getPropertyValue('--cardh')) || 206; y = Math.max(y, Math.min(.705 - (1 - .05 - ch / H) * ky, sl * .86, +(pages[i].dataset.top || 1))); y = Math.min(y, sl); }
    return { kx: kx, ky: ky, y: y, sl: sl, z: z };
  }
  function frame() { for (var i = Math.max(0, at() - 2); i < Math.min(art.length, at() + 3); i++) { var q = view(i, innerWidth, book.clientHeight), p = 100 * (q.sl ? q.y / q.sl : .5); art[i].style.objectPosition = art[i].style.transformOrigin = '50% ' + p + '%'; art[i].style.transform = 'scale(' + 1 / q.z + ')'; } }
  // ── the canvas ──
  var cv = document.createElement('canvas'), gl = null, U = {}, tex = [], cur = null, raf = 0, job = 0, tx = 0, ty = 0, sx = 0, sy = 0; cv.className = 'free'; cv.setAttribute('aria-hidden', 'true');
  var VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  // P the painting · M its map: r = when each mark was laid, g = nearness, b = which way the brush went · Z smooth depth (gen/free/depth.py)
  // The lean: near things travel further than far ones. Z is so smooth that the step below always settles on ONE point of the
  // painting, so nothing can ever be seen twice (no after-images); LEAN must match T in depth.py, which measures exactly that.
  var LEAN = { portrait: [.040, .014], land: [.026, .014] };
  var FS = 'precision highp float;varying vec2 v;uniform sampler2D P,M,Z;uniform vec2 K,C,T,PX;uniform float t;' +
    'void main(){vec2 o=(v-.5)*K+.5+C,u=o;for(int i=0;i<8;i++)u=o+T*(texture2D(Z,u).r-.6);vec4 m=texture2D(M,u);' +
    'float a=(m.b-.5)*6.28318;vec2 d=vec2(cos(a),sin(a));float far=1.-smoothstep(.36,.60,texture2D(Z,u).r);' +
    'float w=sin(t*1.5+m.r*37.+dot(u,vec2(5.,3.)))*far;gl_FragColor=vec4(texture2D(P,u+d*PX*w*1.5).rgb,1.);}';
  function boot() {
    try {
      gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) return;      // no WebGL 2: the plain pictures are the book
      var mk = function (k, src) { var s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      var pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      ['P', 'M', 'Z', 'K', 'C', 'T', 'PX', 't'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); }); gl.uniform1i(U.P, 0); gl.uniform1i(U.M, 1); gl.uniform1i(U.Z, 2); tex = [];
    } catch (e) { console.warn(e); gl = null; }
  }
  boot();
  function upload(k, im) {
    if (tex[k]) gl.deleteTexture(tex[k]); var t = tex[k] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); if (!k) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, k ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  function ready(im) { return new Promise(function (ok, no) { if (im.complete && im.naturalWidth) return ok(im); im.addEventListener('load', function () { ok(im); }, { once: true }); setTimeout(no, 20000); }); }
  function wakeUp(i) {                                      // the page has settled: bring its picture to life
    if (!gl || gl.isContextLost()) return; var id = ++job, u = url(i), m = new Image(), z = new Image(); if (cur && cur.u === u) return; m.src = url(i, '-map'); z.src = url(i, '-depth');
    Promise.all([ready(art[i]), ready(m), ready(z)]).then(function () {
      if (id !== job || at() !== i || !gl || gl.isContextLost()) return; cancelAnimationFrame(raf); cv.classList.remove('on');
      upload(0, art[i]); upload(1, m); upload(2, z); cur = { i: i, u: u, t0: performance.now() + 420, lean: LEAN[shape()], w: art[i].naturalWidth, h: art[i].naturalHeight }; art[i].after(cv); draw.last = 0; draw(performance.now());
      requestAnimationFrame(function () { cv.classList.add('on'); });
    }).catch(function () {});
  }
  var cl = function (x) { return Math.max(-1, Math.min(1, x)); };
  function draw(now) {
    if (!cur || document.hidden) return; raf = requestAnimationFrame(draw); if (draw.last && now - draw.last < 30) return; draw.last = now;      // 30 a second is plenty for paint
    var d = Math.min(devicePixelRatio || 1, 2), W = Math.round(cv.clientWidth * d), Hh = Math.round(cv.clientHeight * d); if (!W || !Hh) return; if (cv.width !== W || cv.height !== Hh) { cv.width = W; cv.height = Hh; gl.viewport(0, 0, W, Hh); }
    sx += (tx - sx) * .08; sy += (ty - sy) * .08; if (calm) sx = sy = 0;
    var e = Math.max(0, Math.min(1, (now - cur.t0) / 700)), X = sx * (e = e * e * (3 - 2 * e)), Y = sy * e;      // straight until the canvas has fully covered the still picture, then it eases into the lean: never two pictures at once
    var q = view(cur.i, cv.clientWidth, cv.clientHeight), m = .026, rx = Math.max(0, (1 - q.kx) / 2 - m), y = q.y + (Y < 0 ? Y * Math.min(.16, Math.max(0, q.y - m)) : Y * Math.max(0, q.sl - q.y - m));
    gl.uniform2f(U.K, q.kx, q.ky); gl.uniform2f(U.C, X * rx, y - q.sl / 2); gl.uniform2f(U.T, X * cur.lean[0], Y * cur.lean[1]);
    gl.uniform2f(U.PX, calm ? 0 : 1 / cur.w, calm ? 0 : 1 / cur.h); gl.uniform1f(U.t, now / 1000 % 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  var T = 0, seen = -1;
  function turn() { var i = at(); if (i !== seen) { seen = i; keep(i); } frame(); clearTimeout(T); T = setTimeout(function () { wakeUp(at()); }, 140); }
  book.addEventListener('scroll', turn, { passive: true });
  var was = shape(); addEventListener('resize', function () { if (shape() !== was) { was = shape(); cur = null; cv.classList.remove('on'); seen = -1; } turn(); });
  document.addEventListener('visibilitychange', function () { cancelAnimationFrame(raf); if (!document.hidden && cur) raf = requestAnimationFrame(draw); });
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); cancelAnimationFrame(raf); cv.classList.remove('on'); cur = null; });
  cv.addEventListener('webglcontextrestored', function () { boot(); turn(); });
  keep(at()); setTimeout(turn, 200); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(frame, 50); });                        // after the /#N jump
  // ── looking round: tilt on a phone, the pointer everywhere else ──
  var D = window.DeviceOrientationEvent, g0 = null, fr = null, fp = 0, tT = 0, wrap = function (d) { return ((d + 540) % 360) - 180; };
  function onTilt(e) {
    if (e.beta == null || e.gamma == null || (!e.alpha && !e.beta && !e.gamma)) return; var r = Math.PI / 180, b = e.beta * r, c = e.gamma * r, x = Math.cos(b) * Math.sin(c), y = -Math.sin(b), z = -Math.cos(b) * Math.cos(c);
    var q = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * r, roll = Math.asin(cl(x * Math.cos(q) - y * Math.sin(q))) / r, pitch = Math.atan2(-(x * Math.sin(q) + y * Math.cos(q)), -z) / r;
    var n = performance.now(), dt = tT ? Math.min(.5, (n - tT) / 1000) : 0, k = dt ? 1 - Math.exp(-dt / .06) : 1; tT = n; if (fr == null) { fr = roll; fp = g0 = pitch; }      // the same feel as the book: a short smoothing,
    fr += (roll - fr) * k; fp += wrap(pitch - fp) * k; var dp = wrap(fp - g0); g0 += dp * (dt ? 1 - Math.exp(-dt / 8) : 0); tx = cl(fr / 30); ty = cl(-dp / 24);                     // and "straight ahead" slowly follows your grip
  }
  if (D && !calm && 'ontouchstart' in window) {
    var on = function () { addEventListener('deviceorientation', onTilt); }, ask = function () {                    // iPhone: the first time it must be asked from a real button, as in the book
      var pill = document.createElement('button'); pill.className = 'pano-hint'; pill.type = 'button'; pill.textContent = 'tilt to explore';
      pill.addEventListener('click', function () { D.requestPermission().then(function (s) { if (s === 'granted') on(); pill.remove(); }).catch(function () { pill.remove(); }); });
      document.body.appendChild(pill); var hide = function () { pill.classList.toggle('gone', at() === 0); }; hide(); book.addEventListener('scroll', hide, { passive: true }); };
    if (D.requestPermission) D.requestPermission().then(function (s) { if (s === 'granted') on(); else ask(); }, ask); else on();
  }
  book.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { tx = cl(e.clientX / innerWidth * 2 - 1); ty = cl(e.clientY / innerHeight * 2 - 1); } }, { passive: true });
})();

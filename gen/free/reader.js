/* The pictures of the new-hand book. Every page is a plain <img>; the page you are on is also drawn on ONE shared
   canvas, where the phone's tilt lets you step to the side of it. Only this page and its two neighbours are in memory. */
(function () {
  var book = document.getElementById('book'), pages = Array.prototype.slice.call(book.querySelectorAll('.page'));
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var shape = function () { return innerWidth < innerHeight ? 'portrait' : 'land'; };
  var url = function (i, map) { return '/free-book/' + pages[i].dataset.n + '-' + shape() + (map || '.webp') + '?v=' + ART_V; };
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
  // A stage, not a cloth. The page is drawn from whole things: a sky, the ground, and every tree, house and person as a flat piece of its own that is
  // never bent, only stood nearer or further (gen/free/painter.js, THE PIECES). Each piece also knows its own shape (-rl.webp),
  // so the light rolls softly round it as you step aside. d: 0 = the sky, 1 = where the child stands.
  // Only what moves in the world moves by itself: skies run along their swirls, trees lean in the wind from the root, fire flickers. People hold still.
  // ONE scene, and what lies behind it. The people, what they hold, the trees round them and the ground they stand on are a single solid picture: it never
  // moves within itself. Behind it the far land slides a little and the sky slides most. hold() turns a distance into how firmly a thing belongs to the scene:
  // 1 = part of it, 0 = the sky; the ground uses the same rule, so nothing ever slips off the place where it stands. Indoors the back wall is the background.
  var STEP = { portrait: [.095, .028], land: [.055, .015] };       // gen/free/towebp.py checks the same numbers and the same hold()
  // GLOW: pages whose sky shines out of Him, or out of the thread: there the sky keeps close to the scene, so the glow stays round what is shining.
  var GLOW = { '01': .55, '13': .55, '28': .55, '31': .55, '33': .55 };
  function hold(j, glow) {
    var g = j.ground, room = g && g.y / j.h < .2, near = 1, s = g ? g.net.slice().sort(function (a, b) { return a - b; }) : [1], at = function (f) { return s[Math.floor(f * (s.length - 1))]; };
    j.things.forEach(function (o) { if ((o.k === 'one' || o.k === 'light') && !o.a && o.d >= .48) near = Math.min(near, o.d); });
    if (g && (room ? at(.05) < .2 : at(.25) > .9 && g.y / j.h > .65)) return function () { return 1; };      // a doorway, or the hill he stands on: all of it is the scene, only the sky lies behind
    var a = room ? at(.1) : s[0], far = room ? .55 : glow ? .85 : .7, b = room ? near : Math.min(.6, near);
    return function (d) { var x = Math.max(0, Math.min(1, (d - a) / Math.max(.12, b - a))); return far + (1 - far) * x * x * (3 - 2 * x); };
  }
  var VS = 'attribute vec4 p,q;varying vec2 v,b;varying float k,l;uniform vec2 K,C,T,C2;uniform float t,S;' +
    'varying vec2 n;void main(){n=p.zw*C2;vec2 o=p.xy+T*(1.-q.x);float g=.6+.4*sin(t*.37+p.x*2.5);' +
    'if(q.z==2.)o.x+=q.y*g*(sin(t*.9-p.x*5.)+.35*sin(t*2.3-p.x*9.))*S;if(q.z==3.)o.x+=q.y*(.6*sin(t*6.1+p.y*40.)+.4*sin(t*9.7+p.y*63.))*S;if(q.z==4.)o+=q.y*vec2(sin(t*.7+q.w),cos(t*.9+q.w*2.))*S;' +
    'v=p.zw;b=p.xy;k=q.z;l=q.w;vec2 s=(o-.5-C)/K;gl_Position=vec4(s.x*2.,-s.y*2.,0.,1.);}';
  var FS = 'precision highp float;varying vec2 v,b;varying float k,l;uniform sampler2D P,F,N;uniform float G;varying vec2 n;uniform vec2 L,PX;uniform float t,S;' +
    'void main(){vec2 s=v;float w=0.;if(k==1.){vec2 f=texture2D(F,vec2(v.x,l)).rg*2.-1.004;float a=dot(b,vec2(7.,4.))+1.1*sin(b.y*8.+1.3)+.9*sin(b.x*6.-b.y*5.),g=.62+.38*sin(t*.41+b.x*3.+b.y*2.);w=(.72*sin(t*.95-a)+.28*sin(t*2.15-a*1.9+1.))*g;s+=f*PX*11.*S*w;w=.07*sin(t*.95-a+1.2)*g*S;}' +
    'vec4 c=texture2D(P,s);if(c.a<.004)discard;vec2 e=PX*1.5;vec3 m=vec3(.3,.59,.11);vec2 r=vec2(dot(texture2D(P,s+vec2(e.x,0.)).rgb-texture2D(P,s-vec2(e.x,0.)).rgb,m),dot(texture2D(P,s+vec2(0.,e.y)).rgb-texture2D(P,s-vec2(0.,e.y)).rgb,m));' +
    'c.rgb*=1.+w+clamp(dot(r,L),-.3,.3)*(G>.5?.35:1.)*smoothstep(.97,1.,c.a);if(G>.5&&k!=3.){vec2 m2=(texture2D(N,n).rg*255.-128.)/120.;float z=dot(m2,L)*(k==0.?l:1.);c.rgb*=1.+z*(z>0.?vec3(.15,.12,.07):vec3(.10,.10,.06));}gl_FragColor=c;}';                                        // the ridges of paint catch the light as you turn
  function boot() {
    try {
      gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) return;      // no WebGL 2: the plain pictures are the book
      var mk = function (k, src) { var s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      var pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'p'); gl.bindAttribLocation(pr, 1, 'q'); gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
      ['P', 'F', 'N', 'G', 'C2', 'K', 'C', 'T', 'PX', 'L', 'S', 't'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); }); gl.uniform1i(U.F, 2); gl.uniform1i(U.N, 3); tex = []; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.clearColor(.1, .08, .2, 1);
    } catch (e) { console.warn(e); gl = null; }
  }
  boot();
  function upload(k, im) {
    if (tex[k]) gl.deleteTexture(tex[k]); var t = tex[k] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t);
    if (im.fn) { var d = new Uint8Array(im.fn * im.fn * 4); for (var i = 0; i < im.fn * im.fn; i++) { d[i * 4] = im.flow[i * 2] * 1.27 + 128; d[i * 4 + 1] = im.flow[i * 2 + 1] * 1.27 + 128; d[i * 4 + 3] = 255; } gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, im.fn, im.fn, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); }
    else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); if (k < 3) gl.generateMipmap(gl.TEXTURE_2D); }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, im.fn || k === 3 ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  // set the stage: the sky, the ground as a net that runs from far to near, then each thing upright on its own board
  function stage(j, glow) {
    var F = hold(j, glow), V = [], bw = j.bg[0], bh = j.bg[1], ow = j.ob[0], oh = j.ob[1], x0 = (j.W - j.w) / 2, X = function (x) { return (x - x0) / j.w; }, Y = function (y) { return y / j.h; };
    var board = function (x, y, w, h, u, v, tw, th, f, rows, cols) { cols = cols || 1; for (var r = 0; r < rows; r++) for (var s = 0; s < cols; s++) { var a = [0, 1, 0, 0, 1, 1], b = [0, 0, 1, 1, 0, 1]; for (var c = 0; c < 6; c++) { var fx = (s + a[c]) / cols, fy = (r + b[c]) / rows; V.push(X(x + w * fx), Y(y + h * fy), (u + w * fx) / tw, (v + h * fy) / th); V.push.apply(V, f(fx, fy)); } } };
    board(0, 0, j.W, j.sky, 0, 0, bw, bh, function (a, b) { return [glow, 0, 1, b]; }, 1);
    var g = j.ground, n1 = V.length / 8;
    if (g) for (var q = 0; q < g.ny; q++) for (var p = 0; p < g.nx; p++) [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]].forEach(function (c) { var i = p + c[0], k = q + c[1], fx = i / g.nx, fy = k / g.ny; V.push(X(j.W * fx), Y(g.y + g.h * fy), fx, (g.t + g.h * fy) / bh, F(g.net[k * (g.nx + 1) + i]), 0, 0, 0); });
    var n2 = V.length / 8;
    j.things.forEach(function (o, i) { var tree = o.k === 'tree' || o.k === 'near', fire = o.k === 'fire', H = o.h / j.w; board(o.x, o.y, o.w, o.h, o.u, o.v, ow, oh, function (a, b) { var up = Math.max(0, ((tree ? o.r - o.y : o.h * .8) - o.h * b) / o.h);
      return tree ? [F(o.d), up * up * H * .020, 2, 0] : fire ? [F(o.d), up * up * H * .035, 3, 0] : o.a ? [F(o.d), .006, 4, i * 1.7] : [F(o.d), 0, 0, o.k === 'light' ? 0 : 1]; }, Math.max(8, Math.ceil(o.h / 36)), fire ? 1 : Math.max(2, Math.ceil(o.w / 36))); });
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); return [n1, n2, V.length / 8];
  }
  function ready(im) { return new Promise(function (ok, no) { if (im.complete && im.naturalWidth) return ok(im); im.addEventListener('load', function () { ok(im); }, { once: true }); im.addEventListener('error', no, { once: true }); setTimeout(no, 20000); }); }
  function wakeUp(i, again) {                                      // the page has settled: bring its picture to life
    if (!gl || gl.isContextLost()) return; var id = ++job, u = url(i), bg = new Image(), ob = new Image(), rl = new Image(); if (cur && cur.u === u) return; bg.src = url(i, '-bg.webp'); ob.src = url(i, '-ob.webp'); rl.src = url(i, '-rl.webp');
    Promise.all([fetch(url(i, '.json')).then(function (r) { return r.json(); }), ready(art[i]), ready(bg), ready(ob), ready(rl)]).then(function (R) {
      if (id !== job || at() !== i || !gl || gl.isContextLost()) return; cancelAnimationFrame(raf); cv.classList.remove('on');
      var j = R[0], n = stage(j, GLOW[pages[i].dataset.n] || 0); upload(0, bg); upload(1, ob); upload(2, j); upload(3, rl); bg.src = ob.src = rl.src = ''; cur = { i: i, u: u, t0: performance.now() + 420, step: STEP[shape()], n: n, bg: j.bg, ob: j.ob, c2: [j.ob[0] / j.rl[0], j.ob[1] / j.rl[1]] }; art[i].after(cv); draw.last = 0; draw(performance.now());
      requestAnimationFrame(function () { cv.classList.add('on'); });
    }).catch(function () { again = again || 0; if (id === job && again < 4) setTimeout(function () { if (id === job && at() === i) wakeUp(i, again + 1); }, 800 << again); });      // a picture that did not arrive is asked for again, not given up on
  }
  var cl = function (x) { return Math.max(-1, Math.min(1, x)); };
  function draw(now) {
    if (!cur || document.hidden) return; raf = requestAnimationFrame(draw); if (draw.last && now - draw.last < 30) return; draw.last = now;      // 30 a second is plenty for paint
    var d = Math.min(devicePixelRatio || 1, 2), W = Math.round(cv.clientWidth * d), Hh = Math.round(cv.clientHeight * d); if (!W || !Hh) return; if (cv.width !== W || cv.height !== Hh) { cv.width = W; cv.height = Hh; gl.viewport(0, 0, W, Hh); }
    sx += (tx - sx) * .08; sy += (ty - sy) * .08; if (calm) sx = sy = 0;
    var e = Math.max(0, Math.min(1, (now - cur.t0) / 700)), X = sx * (e = e * e * (3 - 2 * e)), Y = sy * e;      // straight until the canvas has fully covered the still picture, then it eases into the lean: never two pictures at once
    var q = view(cur.i, cv.clientWidth, cv.clientHeight), m = .036, y = q.y + (Y < 0 ? Y * Math.min(.16, Math.max(0, q.y - m)) : Y * Math.max(0, q.sl - q.y - m));
    gl.uniform2f(U.K, q.kx, q.ky); gl.uniform2f(U.C, 0, y - q.sl / 2); gl.uniform2f(U.T, X * cur.step[0], Y * cur.step[1]); gl.uniform2f(U.L, X * .9, Y * .9); gl.uniform1f(U.S, calm ? 0 : e); gl.uniform1f(U.t, now / 1000 % 1000);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(U.G, 0); gl.uniform1i(U.P, 0); gl.uniform2f(U.PX, 1 / cur.bg[0], 1 / cur.bg[1]); gl.drawArrays(gl.TRIANGLES, 0, cur.n[1]);
    if (cur.n[2] > cur.n[1]) { gl.uniform1f(U.G, 1); gl.uniform2f(U.C2, cur.c2[0], cur.c2[1]); gl.uniform1i(U.P, 1); gl.uniform2f(U.PX, 1 / cur.ob[0], 1 / cur.ob[1]); gl.drawArrays(gl.TRIANGLES, cur.n[1], cur.n[2] - cur.n[1]); }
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

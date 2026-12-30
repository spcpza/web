/* preview only: with ?compare in the address, the menu becomes one switch, First | Ours (Fred: "we cannot call it yours and mine anymore, it is already 'us'"), between the book (/) and the
   new hand (/newbook). It goes to the SAME page of the other book. One book is loaded at a time: two at once is too much for a phone. */
(function () {
  if (!/[?&]compare\b/.test(location.search)) return;
  var mine = /newbook/.test(location.pathname), book = document.getElementById('book'), ext = /\.html$/.test(location.pathname) ? '.html' : '';
  var st = document.createElement('style');
  st.textContent = '#topnav{display:none!important}#cmp{position:fixed;z-index:20;top:calc(8px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;gap:3px;padding:3px;border-radius:999px;background:rgba(18,16,48,.80);box-shadow:0 2px 14px rgba(8,6,30,.35)}' +
    '#cmp button{font:17px/1 "EB Garamond",Garamond,Georgia,serif;color:#f7ecd2;background:none;border:0;border-radius:999px;min-height:40px;padding:0 20px;cursor:pointer;-webkit-tap-highlight-color:transparent}#cmp button[aria-pressed=true]{background:#f4c95a;color:#1c1640}#cmp button:focus-visible{outline:2px solid #fff2b8;outline-offset:2px}';
  document.head.appendChild(st);
  var bar = document.createElement('div'); bar.id = 'cmp'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Which painting');
  [['First', false], ['Ours', true]].forEach(function (q) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = q[0]; b.setAttribute('aria-pressed', String(q[1] === mine));
    b.addEventListener('click', function () { if (q[1] === mine) return; var n = Math.round(book.scrollLeft / Math.max(1, book.clientWidth)); location.replace((q[1] ? '/newbook' + ext : '/') + '?compare#' + n); });
    b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); }); bar.appendChild(b);
  });
  document.body.appendChild(bar);
})();

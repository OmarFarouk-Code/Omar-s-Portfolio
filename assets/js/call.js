/* "Incoming call" in the Contact section.
   Omar's photo rings; clicking it opens a call card. Answer opens a WhatsApp
   chat, Decline runs away from the mouse until it gives up. Loaded by home.js
   when Contact comes near. The number lives reversed in config.js. */
(function (w, d) {
  'use strict';
  var OF = w.OF || (w.OF = {});
  var cfg = (w.SITE_CONFIG || {}).whatsapp;
  var root = d.querySelector('[data-call]');
  if (!root || !cfg || !cfg.n || root.getAttribute('data-ready')) return;
  root.setAttribute('data-ready', '1');
  var RM = !!OF.RM;
  var rev = function (s) { return String(s || '').split('').reverse().join(''); };
  var MSG = "Hi Omar, I'm answering your call from your portfolio.";
  var waUrl = function () { return 'https://wa.me/' + rev(cfg.cc) + rev(cfg.n) + '?text=' + encodeURIComponent(MSG); };
  var store = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; };
  var fire = function (n) { d.dispatchEvent(new CustomEvent(n)); };

  var ring = root.querySelector('.call__ring');
  var card = root.querySelector('.call__card');
  var tag = root.querySelector('[data-call-tag]'), tagSub = root.querySelector('[data-call-sub]');
  var phone = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.6a1 1 0 0 1-.25 1z"/></svg>';
  card.innerHTML =
    '<button class="call__x" type="button" aria-label="Close">&times;</button>' +
    '<span class="call__live mono"><i class="call__dot"></i>Incoming call</span>' +
    '<div class="call__who">' +
      '<span class="call__face call__pic"><img src="/assets/img/me/portrait-idb-480.webp" width="480" height="600" alt="" decoding="async"></span>' +
      '<span><span class="call__name" id="call-name">Omar Farouk</span><span class="call__role mono">Software engineer</span></span>' +
    '</div>' +
    '<p class="call__status" aria-live="polite">Ringing\u2026</p>' +
    '<div class="call__btns">' +
      '<button class="call__btn call__btn--answer" type="button" data-cursor="Answer">' + phone + '<span>Answer</span></button>' +
      '<button class="call__btn call__btn--decline" type="button">' + phone + '<span>Decline</span></button>' +
    '</div>';
  var status = card.querySelector('.call__status');
  var answerBtn = card.querySelector('.call__btn--answer');
  var declineBtn = card.querySelector('.call__btn--decline');
  var closeBtn = card.querySelector('.call__x');
  root.hidden = false;

  /* ---------- Ringing ---------- */
  var declined = !!store('of-call-declined');
  var setDeclinedLook = function () {
    root.classList.add('is-declined');
    tag.textContent = 'Call declined';
    tagSub.textContent = "He'll survive.";
  };
  if (declined) setDeclinedLook();
  if ('IntersectionObserver' in w) {
    new IntersectionObserver(function (es) {
      es.forEach(function (en) { root.classList.toggle('is-ringing', en.isIntersecting && !declined); });
    }, { threshold: 0.4 }).observe(ring);
  } else root.classList.add('is-ringing');

  /* ---------- Open and close ---------- */
  var isOpen = false, closeTimer = 0, confirmDecline = false, dodges = 0, lastDodge = 0, busy = false;
  var LINES = ['Down here!', 'Not that side either!', 'Nope. Try again.', 'So close.'];
  var resetDecline = function () {
    dodges = 0; confirmDecline = false;
    declineBtn.disabled = false;
    declineBtn.classList.remove('is-loose', 'is-tired');
    declineBtn.style.left = declineBtn.style.top = '';
  };
  var open = function () {
    if (isOpen) return;
    isOpen = true; busy = false;
    clearTimeout(closeTimer);
    resetDecline();
    status.textContent = declined ? 'Calling back\u2026' : 'Ringing\u2026';
    card.hidden = false;
    void card.offsetWidth;
    card.classList.add('is-open');
    root.classList.add('is-open');
    ring.setAttribute('aria-expanded', 'true');
    answerBtn.focus({ preventScroll: true });
    if (OF.sfx) OF.sfx('ring');
    d.documentElement.classList.add('call-open');
    fire('of:call-open');
  };
  var close = function () {
    if (!isOpen) return;
    isOpen = false;
    if (OF.sfx) OF.sfx('ring-stop');
    var hadFocus = card.contains(d.activeElement);
    card.classList.remove('is-open');
    root.classList.remove('is-open');
    d.documentElement.classList.remove('call-open');
    ring.setAttribute('aria-expanded', 'false');
    closeTimer = setTimeout(function () { card.hidden = true; }, RM ? 0 : 320);
    if (hadFocus) ring.focus({ preventScroll: true });
  };
  ring.setAttribute('aria-expanded', 'false');
  ring.addEventListener('click', function () { if (isOpen) close(); else open(); });
  closeBtn.addEventListener('click', close);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen) close(); });
  d.addEventListener('pointerdown', function (e) { if (isOpen && !root.contains(e.target)) close(); });

  /* ---------- Answer: WhatsApp ---------- */
  answerBtn.addEventListener('click', function () {
    if (busy) return;
    busy = true;
    // Opened inside the click so pop-up blockers allow it
    w.open(waUrl(), '_blank', 'noopener');
    if (OF.sfx) { OF.sfx('ring-stop'); OF.sfx('click'); }
    fire('of:call-answer');
    root.classList.add('is-connected');
    var t0 = Date.now();
    var tick = function () {
      var s = Math.floor((Date.now() - t0) / 1000);
      status.textContent = 'Connecting\u2026 00:0' + Math.min(9, s);
    };
    tick();
    var iv = setInterval(tick, 250);
    setTimeout(function () { clearInterval(iv); root.classList.remove('is-connected'); close(); }, 2300);
  });

  /* ---------- Decline: runs from the mouse, then gives up ---------- */
  var doDecline = function () {
    declined = true; store('of-call-declined', '1');
    if (OF.sfx) { OF.sfx('ring-stop'); OF.sfx('hangup'); }
    root.classList.remove('is-ringing');
    setDeclinedLook();
    close();
  };
  // Touch, keyboard, or a quick click: ask once, then decline
  declineBtn.addEventListener('click', function () {
    if (declineBtn.disabled || busy) return;
    if (!confirmDecline) { confirmDecline = true; status.textContent = "Are you sure? He's very nice."; return; }
    doDecline();
  });

  var overlap = function (a, b, pad) {
    return !(a.right + pad < b.left || a.left - pad > b.right || a.bottom + pad < b.top || a.top - pad > b.bottom);
  };
  var dodge = function (px, py) {
    declineBtn.classList.add('is-loose');
    var c = card.getBoundingClientRect(), bw = declineBtn.offsetWidth, bh = declineBtn.offsetHeight;
    // Never land on Answer, the close button, the photo, the name or the joke
    var rng = d.createRange(); rng.selectNodeContents(status);
    var keep = [[answerBtn.getBoundingClientRect(), 10], [closeBtn.getBoundingClientRect(), 6],
      [card.querySelector('.call__face').getBoundingClientRect(), 6], [card.querySelector('.call__name').getBoundingClientRect(), 6],
      [rng.getBoundingClientRect(), 4]];
    var pad = 12, best = null, bestD = -1;
    for (var i = 0; i < 160; i++) {
      // Most of the tries respect everything; the last ones only avoid Answer and ×
      if (i === 120) keep = keep.slice(0, 2);
      var l = pad + Math.random() * Math.max(1, c.width - bw - pad * 2);
      var t = pad + Math.random() * Math.max(1, c.height - bh - pad * 2);
      var r = { left: c.left + l, top: c.top + t, right: c.left + l + bw, bottom: c.top + t + bh };
      if (keep.some(function (k) { return overlap(r, k[0], k[1]); })) continue;
      var dd = Math.hypot(r.left + bw / 2 - px, r.top + bh / 2 - py);
      if (dd > bestD) { bestD = dd; best = { l: l, t: t }; }
      if (dd > 160) break;
    }
    if (!best) return;
    declineBtn.style.left = best.l.toFixed(0) + 'px';
    declineBtn.style.top = best.t.toFixed(0) + 'px';
    dodges++;
    if (dodges === 1) fire('of:call-dodge');
    if (OF.sfx) OF.sfx('tick');
    if (dodges >= 5) {
      declineBtn.disabled = true;
      declineBtn.classList.add('is-tired');
      status.textContent = 'Decline limit reached \u2014 answer!';
    } else status.textContent = LINES[(dodges - 1) % LINES.length];
  };
  card.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || declineBtn.disabled || busy) return;
    var r = declineBtn.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var reach = 70 + Math.max(r.width, r.height) / 2;
    var now = Date.now();
    if (Math.hypot(e.clientX - cx, e.clientY - cy) < reach && now - lastDodge > 180) { lastDodge = now; dodge(e.clientX, e.clientY); }
  });

  OF.call = { open: open, close: close };
})(window, document);

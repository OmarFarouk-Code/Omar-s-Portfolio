/* Shared site behaviour: shared parts, smooth scroll, island pill, cursor, page transitions, toast. */
(function () {
  'use strict';
  var d = document, h = d.documentElement, w = window;
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var MOBILE = w.matchMedia('(max-width: 640px)');
  var VT = 'onpagereveal' in w;
  var hasGsap = !!w.gsap;

  var OF = w.OF = { RM: RM, FINE: FINE, lenis: null };

  /* ---------- Shared parts (tiny include) ---------- */
  var label = d.body.getAttribute('data-pill-label') || 'Home';
  var shared =
    '<nav class="pill" aria-label="Main" data-pill>' +
      '<a class="pill__home" href="/">OF<span class="sr-only"> Omar Farouk, home</span></a>' +
      '<div class="pill__state"><span>' +
        '<button class="pill__toggle" type="button" aria-expanded="false" aria-controls="pill-links">' +
          '<span class="pill__dot" aria-hidden="true"></span>' +
          '<span class="pill__current" data-pill-current>' + label + '</span>' +
          '<span class="pill__close">Close</span>' +
          '<span class="sr-only">, menu</span>' +
        '</button>' +
      '</span></div>' +
      '<div class="pill__links" id="pill-links"><div class="pill__links-inner"><ul>' +
        '<li><a href="/#work" data-nav="Work">Work</a></li>' +
        '<li><a href="/#about" data-nav="About">About</a></li>' +
        '<li><a href="/#skills" data-nav="Skills">Skills</a></li>' +
        '<li><a href="/#experience" data-nav="Experience">Experience</a></li>' +
        '<li><a class="pill__cta" href="/#contact" data-nav="Contact">Contact</a></li>' +
      '</ul></div></div>' +
    '</nav>' +
    '<div class="cursor" aria-hidden="true"><div class="cursor__ring"><span class="cursor__label"></span></div></div>' +
    '<div class="curtain" aria-hidden="true"></div>' +
    '<div class="grain" aria-hidden="true"></div>' +
    '<div class="toast" role="status" aria-live="polite"></div>';
  var footer =
    '<footer class="site-footer"><span class="mono">&copy; 2026 Omar Farouk</span>' +
    '<span class="site-footer__end">' +
      '<button class="lights-toggle mono" type="button" data-bug-toggle aria-pressed="true" title="Bug, the talking sidekick"><span class="lights-toggle__dot" aria-hidden="true"></span><span>Bug</span></button>' +
      '<button class="lights-toggle mono" type="button" data-sound aria-pressed="false"><span class="lights-toggle__dot" aria-hidden="true"></span><span data-sound-text>Sound off</span></button>' +
      '<button class="lights-toggle mono" type="button" data-blueprint aria-pressed="false" title="Or hold D"><span class="lights-toggle__dot" aria-hidden="true"></span><span>Blueprint</span></button>' +
      '<button class="lights-toggle mono" type="button" data-lights aria-pressed="false"><span class="lights-toggle__dot" aria-hidden="true"></span><span data-lights-text>Lights off</span></button>' +
      '<a class="mono link-underline" href="#top" data-back-top>Back to top</a>' +
    '</span></footer>';

  d.querySelectorAll('[data-include="shared"]').forEach(function (el) { el.outerHTML = shared; });
  d.querySelectorAll('[data-include="footer"]').forEach(function (el) { el.outerHTML = footer; });

  /* ---------- Smooth scroll ---------- */
  if (hasGsap && w.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if (!RM && w.Lenis) {
    var lenis = OF.lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1 });
    if (hasGsap) {
      if (w.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }
  var easeOutQuart = function (t) { return 1 - Math.pow(1 - t, 4); };
  OF.scrollTo = function (target, opts) {
    opts = opts || {};
    if (OF.lenis) {
      OF.lenis.scrollTo(target, { duration: opts.duration || 1.5, easing: easeOutQuart, offset: opts.offset || 0, immediate: !!opts.immediate });
      return;
    }
    var top = typeof target === 'number' ? target : target.getBoundingClientRect().top + w.scrollY + (opts.offset || 0);
    w.scrollTo({ top: top, behavior: RM || opts.immediate ? 'auto' : 'smooth' });
  };
  OF.maxScroll = function () { return d.documentElement.scrollHeight - w.innerHeight; };

  // Same-page anchors use the smooth scroller
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
    var id = decodeURIComponent(url.hash.slice(1));
    var target = id === 'top' ? null : d.getElementById(id);
    if (id !== 'top' && !target) return;
    e.preventDefault();
    closePill(true);
    if (id === 'top') OF.scrollTo(0);
    else if (id === 'contact' && target.hasAttribute('data-contact')) OF.scrollTo(OF.maxScroll());
    else OF.scrollTo(target);
    if (history.replaceState) history.replaceState(null, '', id === 'top' ? location.pathname : '#' + id);
    var focusEl = target || d.getElementById('main');
    if (focusEl) {
      if (!focusEl.hasAttribute('tabindex')) focusEl.setAttribute('tabindex', '-1');
      focusEl.focus({ preventScroll: true });
    }
  });

  /* ---------- Island pill ---------- */
  var pill = d.querySelector('[data-pill]');
  var toggle = pill && pill.querySelector('.pill__toggle');
  var current = pill && pill.querySelector('[data-pill-current]');
  var hovering = false, scrollWantsOpen = false, tapOpen = false, closeTimer = 0;

  function setOpen(open) {
    if (!pill) return;
    pill.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function evaluatePill() {
    if (!pill) return;
    var focusInside = pill.contains(d.activeElement) && d.activeElement !== d.body;
    if (MOBILE.matches) { setOpen(tapOpen || (focusInside && tapOpen)); return; }
    setOpen(hovering || focusInside || scrollWantsOpen);
  }
  function closePill(force) {
    tapOpen = false;
    if (force && MOBILE.matches) setOpen(false);
    else evaluatePill();
  }
  OF.closePill = closePill;

  if (pill) {
    pill.addEventListener('mouseenter', function () { if (!FINE) return; clearTimeout(closeTimer); hovering = true; evaluatePill(); });
    pill.addEventListener('mouseleave', function () {
      if (!FINE) return;
      closeTimer = setTimeout(function () { hovering = false; evaluatePill(); }, 220);
    });
    pill.addEventListener('focusin', function () { if (!MOBILE.matches) evaluatePill(); });
    pill.addEventListener('focusout', function () { setTimeout(evaluatePill, 0); });
    toggle.addEventListener('click', function () {
      tapOpen = !pill.classList.contains('is-open');
      if (MOBILE.matches) setOpen(tapOpen);
      else { scrollWantsOpen = tapOpen; setOpen(tapOpen); }
      if (tapOpen) {
        var first = pill.querySelector('.pill__links a');
        if (first && MOBILE.matches) setTimeout(function () { first.focus({ preventScroll: true }); }, 50);
      }
    });
    pill.querySelectorAll('.pill__links a').forEach(function (a) {
      a.addEventListener('click', function () { tapOpen = false; if (MOBILE.matches) setOpen(false); });
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && pill.classList.contains('is-open')) {
        tapOpen = false; scrollWantsOpen = false; hovering = false; setOpen(false);
        if (pill.contains(d.activeElement)) toggle.focus();
      }
    });
    d.addEventListener('pointerdown', function (e) {
      if (MOBILE.matches && tapOpen && !pill.contains(e.target)) { tapOpen = false; setOpen(false); }
    });

    // Scroll direction: scrolling up (or being near the top) expands it on larger screens
    var lastY = w.scrollY, acc = 0;
    var onScroll = function () {
      var y = w.scrollY, dy = y - lastY; lastY = y;
      if (MOBILE.matches) { if (tapOpen && Math.abs(dy) > 2) { tapOpen = false; setOpen(false); } return; }
      if ((dy > 0 && acc < 0) || (dy < 0 && acc > 0)) acc = 0;
      acc += dy;
      var want = scrollWantsOpen;
      if (y < 120) want = true;
      else if (acc < -36) want = true;
      else if (acc > 24) want = false;
      if (want !== scrollWantsOpen) { scrollWantsOpen = want; tapOpen = false; evaluatePill(); }
    };
    if (OF.lenis) OF.lenis.on('scroll', onScroll); else w.addEventListener('scroll', onScroll, { passive: true });
    scrollWantsOpen = w.scrollY < 120 && !MOBILE.matches;
    evaluatePill();
  }

  // Current section label (home page): sections with data-section
  OF.setPillLabel = function (text) {
    if (!current || current.textContent === text) return;
    if (hasGsap && !RM) {
      gsap.to(current, { yPercent: -60, opacity: 0, duration: 0.22, ease: 'power2.in', onComplete: function () {
        current.textContent = text;
        gsap.fromTo(current, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'power3.out' });
      } });
    } else current.textContent = text;
    if (pill) pill.querySelectorAll('[data-nav]').forEach(function (a) {
      if (a.getAttribute('data-nav') === text) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  };
  // Position based, because the contact section sits (sticky) under the page the whole time
  var sections = Array.prototype.slice.call(d.querySelectorAll('[data-section]'));
  var mainEl = d.getElementById('main');
  if (sections.length) {
    var labelTick = 0;
    var updateLabel = function () {
      labelTick = 0;
      var mid = w.innerHeight * 0.5, name = null;
      sections.forEach(function (s) {
        if (s.hasAttribute('data-contact')) {
          if (mainEl && mainEl.getBoundingClientRect().bottom < mid) name = s.getAttribute('data-section');
        } else if (s.getBoundingClientRect().top <= mid) {
          if (!(mainEl && mainEl.getBoundingClientRect().bottom < mid)) name = s.getAttribute('data-section');
        }
      });
      if (name) OF.setPillLabel(name);
    };
    var queueLabel = function () { if (!labelTick) labelTick = requestAnimationFrame(updateLabel); };
    if (OF.lenis) OF.lenis.on('scroll', queueLabel);
    w.addEventListener('scroll', queueLabel, { passive: true });
    w.addEventListener('resize', queueLabel);
    updateLabel();
  }

  /* ---------- Cursor ---------- */
  var cursor = d.querySelector('.cursor');
  OF.cursor = { set: function () {}, down: function () {} };
  if (FINE && cursor) {
    h.classList.add('has-cursor');
    var cLabel = cursor.querySelector('.cursor__label');
    var x = -100, y = -100, cx = -100, cy = -100, forced = null;
    w.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      if (!cursor.classList.contains('is-visible')) { cx = x; cy = y; cursor.classList.add('is-visible'); }
    }, { passive: true });
    d.documentElement.addEventListener('mouseleave', function () { cursor.classList.remove('is-visible'); });
    d.addEventListener('pointerdown', function () { cursor.classList.add('is-down'); });
    w.addEventListener('pointerup', function () { cursor.classList.remove('is-down'); });

    var applyState = function (el) {
      var lbl = el ? el.getAttribute('data-cursor') : null;
      if (forced !== null) lbl = forced;
      cursor.classList.toggle('has-label', !!lbl);
      cursor.classList.toggle('is-link', !!el && !lbl);
      if (lbl) cLabel.textContent = lbl;
    };
    var lastEl = null;
    d.addEventListener('pointerover', function (e) {
      var el = e.target.closest('[data-cursor], a, button, [role="button"], summary, label');
      lastEl = el; applyState(el);
    });
    OF.cursor.set = function (text) { forced = text; applyState(lastEl); };

    var tick = function () {
      var k = RM ? 1 : 0.2;
      cx += (x - cx) * k; cy += (y - cy) * k;
      cursor.style.transform = 'translate3d(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px,0)';
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Page transitions ---------- */
  // Mark internal navigations so the next page skips the intro
  w.addEventListener('pagehide', function () { try { sessionStorage.setItem('of-nav', String(Date.now())); } catch (e) {} });

  // Cross-document view transitions. This (outgoing) page picks the type and names
  // what morphs; the inline script in each page's head names the incoming side.
  //   zoom-in   home -> project: the cover (or row) zooms into the case hero
  //   zoom-out  project -> home: the hero shrinks back into its work row
  //   push / push-back  project -> project, by direction
  // Anything else keeps the default curtain.
  var lastLink = null, lastLinkAt = 0;
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (a) { lastLink = a; lastLinkAt = Date.now(); }
  }, true);
  var isCase = function (p) { return /^\/work\//.test(p); };
  var isHome = function (p) { return p === '/' || p === '/index.html'; };
  var slugOf = function (p) { return p.replace(/^\/work\//, '').replace(/\.html$/, '').replace(/\/$/, ''); };
  var onScreen = function (el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < w.innerHeight;
  };
  w.addEventListener('pageswap', function (e) {
    var vt = e.viewTransition;
    if (!vt) return;
    var vtn = function () {};
    try {
      vt.finished.catch(vtn);
      vt.ready.catch(vtn);
      if (vt.updateCallbackDone) vt.updateCallbackDone.catch(vtn);
    } catch (x) {}
    var from = location.pathname, to = null, back = false;
    try {
      if (e.activation && e.activation.entry) {
        to = new URL(e.activation.entry.url).pathname;
        back = e.activation.navigationType === 'traverse' && !!e.activation.from && e.activation.entry.index < e.activation.from.index;
      } else if (lastLink && Date.now() - lastLinkAt < 3000) {
        to = new URL(lastLink.href, location.href).pathname;
      }
    } catch (x) {}
    var t = '', slug = '', shared = false;
    if (to !== null) {
      if (isCase(to) && isHome(from)) {
        t = 'zoom-in'; slug = slugOf(to);
        var row = d.querySelector('.work-row[href="/work/' + slug + '"]');
        var card = d.querySelector('[data-work-card].is-visible');
        var inline = row && row.querySelector('.work-row__inline .cover');
        var src = card && onScreen(card) ? card : (inline && onScreen(inline) ? inline : (onScreen(row) ? row : null));
        if (src) {
          src.style.viewTransitionName = 'cover';
          var title = row && row.querySelector('.work-row__title');
          if (title && onScreen(title)) title.style.viewTransitionName = 'title';
          shared = true;
        }
      } else if (isCase(from) && isHome(to)) {
        t = 'zoom-out'; slug = slugOf(from);
        var hero = d.querySelector('[data-vt-target]');
        if (onScreen(hero)) {
          hero.style.viewTransitionName = 'cover';
          var ct = d.querySelector('.case-title');
          if (ct) ct.style.viewTransitionName = 'title';
          shared = true;
        }
      } else if (isCase(from) && isCase(to) && from !== to) {
        t = back ? 'push-back' : 'push';
      }
    }
    try {
      if (t) {
        vt.types.add(t);
        sessionStorage.setItem('of-vt', t + '|' + slug + '|' + (shared ? 1 : 0));
      } else sessionStorage.removeItem('of-vt');
    } catch (x) {}
  });

  var curtain = d.querySelector('.curtain');
  // Fallback curtain for browsers without cross-document view transitions
  if (!VT && curtain) {
    if (h.classList.contains('arrived')) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          curtain.classList.add('is-leaving');
          h.classList.remove('arrived');
          setTimeout(function () { curtain.classList.remove('is-leaving'); }, 900);
        });
      });
    }
    var leaving = false;
    d.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || RM || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target && a.target !== '_self') return;
      if (a.hasAttribute('download')) return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      e.preventDefault();
      if (leaving) { location.href = url.href; return; } // second click never waits
      leaving = true;
      curtain.classList.add('is-covering');
      setTimeout(function () { location.href = url.href; }, 560);
    });
  }
  w.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      if (curtain) curtain.classList.remove('is-covering', 'is-leaving');
      // Back from the cache: drop names left over from leaving, before pagereveal sets new ones
      d.querySelectorAll('[style*="view-transition-name"]').forEach(function (el) { el.style.viewTransitionName = ''; });
      h.classList.remove('intro', 'arrived');
    }
  });

  /* ---------- Toast ---------- */
  var toast = d.querySelector('.toast'), toastTimer = 0;
  OF.toast = function (msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-shown'); }, 2600);
  };

  /* ---------- Lights off ----------
     A flashlight around the cursor (or finger). Toggle with the footer button
     or the L key; it lasts for the visit, across pages. */
  var lights = d.createElement('div');
  lights.className = 'lights';
  lights.setAttribute('aria-hidden', 'true');
  d.body.appendChild(lights);
  var lightsOn = false, lx = w.innerWidth / 2, ly = w.innerHeight / 2, lcx = lx, lcy = ly, lRaf = 0;
  var lightsTick = function () {
    lRaf = 0;
    var k = RM ? 1 : 0.2;
    lcx += (lx - lcx) * k; lcy += (ly - lcy) * k;
    lights.style.setProperty('--lx', lcx.toFixed(1) + 'px');
    lights.style.setProperty('--ly', lcy.toFixed(1) + 'px');
    if (lightsOn && (Math.abs(lx - lcx) > 0.3 || Math.abs(ly - lcy) > 0.3)) lRaf = requestAnimationFrame(lightsTick);
  };
  var kickLights = function () { if (lightsOn && !lRaf) lRaf = requestAnimationFrame(lightsTick); };
  var setLights = function (on, announce) {
    lightsOn = on;
    h.classList.toggle('lights-off', on);
    d.querySelectorAll('[data-lights]').forEach(function (b) {
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var t = b.querySelector('[data-lights-text]');
      if (t) t.textContent = on ? 'Lights on' : 'Lights off';
    });
    try { if (on) sessionStorage.setItem('of-lights', '1'); else sessionStorage.removeItem('of-lights'); } catch (e) {}
    if (announce && OF.toast) OF.toast(on ? 'Lights off. Press L to turn them back on' : 'Lights on');
    if (announce) d.dispatchEvent(new CustomEvent('of:lights', { detail: { on: on } }));
    lcx = lx; lcy = ly;
    lightsTick();
  };
  w.addEventListener('pointermove', function (e) { lx = e.clientX; ly = e.clientY; kickLights(); }, { passive: true });
  w.addEventListener('pointerdown', function (e) { lx = e.clientX; ly = e.clientY; kickLights(); }, { passive: true });
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lights]');
    if (b) { setLights(!lightsOn, true); OF.sfx('switch', { on: lightsOn }); }
  });
  var plainKey = function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return false;
    var t = e.target;
    return !(t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName)));
  };
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'l' && e.key !== 'L') return;
    if (e.repeat || !plainKey(e)) return;
    setLights(!lightsOn, true);
    OF.sfx('switch', { on: lightsOn });
  });
  try { if (sessionStorage.getItem('of-lights')) setLights(true, false); } catch (e) {}

  var loadScript = OF.loadScript = function (src) {
    return new Promise(function (resolve, reject) {
      var s = d.createElement('script');
      s.src = src; s.async = true; s.onload = resolve; s.onerror = reject;
      d.head.appendChild(s);
    });
  };

  /* ---------- Sound (off by default) ----------
     OF.sfx is a no-op until the visitor turns sound on; then
     assets/js/sound.js loads and synthesizes everything with Web Audio. */
  OF.sfx = function () {};
  var soundOn = false, soundLoad = null;
  var setSound = function (on, byClick) {
    soundOn = on;
    d.querySelectorAll('[data-sound]').forEach(function (b) {
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var t = b.querySelector('[data-sound-text]');
      if (t) t.textContent = on ? 'Sound on' : 'Sound off';
    });
    try { if (on) localStorage.setItem('of-sound', '1'); else localStorage.removeItem('of-sound'); } catch (e) {}
    if (on) {
      (soundLoad || (soundLoad = loadScript('/assets/js/sound.js'))).then(function () {
        if (!soundOn || !OF.sound) return;
        OF.sound.enable(byClick);
        if (byClick) OF.sfx('switch', { on: true });
      }, function () { soundLoad = null; });
    } else if (OF.sound) OF.sound.disable();
    if (byClick) d.dispatchEvent(new CustomEvent('of:sound', { detail: { on: on } }));
  };
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-sound]');
    if (b) setSound(!soundOn, true);
  });
  try { if (localStorage.getItem('of-sound')) setSound(true, false); } catch (e) {}

  /* ---------- Blueprint mode ----------
     Hold D to see the page as a wireframe with real sizes, fonts and spacing.
     Double-tap D (or the footer button) keeps it on; D or Esc turns it off.
     The drawing code (assets/js/blueprint.js) loads on first use. */
  var bpOn = false, bpLocked = false, bpHeld = false, bpTap = 0, bpLoad = null, bpTold = false;
  var setBlueprint = function (on) {
    if (on === bpOn) return;
    bpOn = on;
    d.querySelectorAll('[data-blueprint]').forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    OF.sfx('switch', { on: on });
    OF.sfx(on ? 'hum-start' : 'hum-stop');
    d.dispatchEvent(new CustomEvent('of:blueprint', { detail: { on: on } }));
    if (on && !bpTold) { bpTold = true; OF.toast('Blueprint mode. Hold D to look under the hood, double-tap to keep it'); }
    (bpLoad || (bpLoad = loadScript('/assets/js/blueprint.js'))).then(function () {
      if (OF.blueprint) OF.blueprint.set(bpOn);
    }, function () { bpLoad = null; });
  };
  d.addEventListener('keydown', function (e) {
    if (h.classList.contains('intro')) return;
    if (e.key === 'Escape' && bpOn) { bpLocked = false; setBlueprint(false); return; }
    if (e.key !== 'd' && e.key !== 'D') return;
    if (e.repeat || !plainKey(e)) return;
    var now = Date.now();
    if (bpLocked) { bpLocked = false; bpHeld = false; setBlueprint(false); return; }
    if (now - bpTap < 380) { bpLocked = true; setBlueprint(true); OF.toast('Blueprint locked. Press D or Esc to exit'); return; }
    bpTap = now; bpHeld = true;
    setBlueprint(true);
  });
  d.addEventListener('keyup', function (e) {
    if (e.key !== 'd' && e.key !== 'D') return;
    if (bpHeld && !bpLocked) setBlueprint(false);
    bpHeld = false;
  });
  w.addEventListener('blur', function () { if (bpHeld && !bpLocked) setBlueprint(false); bpHeld = false; });
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-blueprint]');
    if (!b) return;
    bpLocked = !bpOn;
    setBlueprint(!bpOn);
  });

  /* ---------- Bug, the talking sidekick ----------
     On by default; assets/js/bug.js loads once the intro is done.
     The footer button turns it off (remembered on this device). */
  var bugOn = true, bugLoad = null;
  try { bugOn = localStorage.getItem('of-bug') !== 'off'; } catch (e) {}
  var markBug = function () {
    d.querySelectorAll('[data-bug-toggle]').forEach(function (b) { b.setAttribute('aria-pressed', bugOn ? 'true' : 'false'); });
  };
  var loadBug = function () { return bugLoad || (bugLoad = loadScript('/assets/js/bug.js').catch(function () { bugLoad = null; })); };
  markBug();
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-bug-toggle]');
    if (!b) return;
    bugOn = !bugOn;
    markBug();
    try { if (bugOn) localStorage.removeItem('of-bug'); else localStorage.setItem('of-bug', 'off'); } catch (err) {}
    if (!bugOn) { if (OF.bug) OF.bug.hide(); return; }
    if (OF.bug) OF.bug.show();
    else { OF.bugWasOff = true; loadBug(); }
  });

  /* ---------- Back to top ---------- */
  d.querySelectorAll('[data-back-top]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      OF.scrollTo(0, { duration: 2 });
      var main = d.getElementById('top') || d.body;
      var first = d.querySelector('.pill__home');
      if (first) first.focus({ preventScroll: true });
    });
  });

  /* ---------- Preloader (all pages) ----------
     One requestAnimationFrame timeline writes styles straight to the DOM.
     Sequence: counter intro, stepped count with the arc, the hundred,
     image flash, name reveal, kinetic welcome, curved-curtain exit. */
  OF.introDone = new Promise(function (resolve) {
    // Any error tears the overlay down so the page is never left covered or scroll-locked
    try { runIntro(resolve); } catch (err) {
      var el = d.querySelector('div.intro');
      if (el) el.innerHTML = '';
      h.classList.remove('intro');
      if (OF.lenis) OF.lenis.start();
      resolve(false);
      if (w.console) console.error(err);
    }
  });
  OF.introDone.then(function () { if (bugOn) setTimeout(loadBug, 250); });
  function runIntro(resolve) {
    var root = d.querySelector('div.intro'); // not the <html> element, which carries the same class
    if (!h.classList.contains('intro') || !root) {
      h.classList.remove('intro');
      resolve(false);
      return;
    }

    var NAME = 'Omar Farouk';
    var FOOT = ['Software engineer', 'Cairo, Egypt'];
    var IMAGES = [
      '/assets/img/me/flash-boat-600.webp',
      '/assets/img/me/flash-talk-600.webp',
      '/assets/img/me/flash-graduation-600.webp',
      '/assets/img/me/flash-idb-600.webp'
    ];
    /* Welcome copy (kinetic text after the name reveal) */
    var WELCOME = 'Welcome.';
    var WORDS = "You're about to scroll through my work.";
    var KICKER = 'Spoiler:', MIX = 'it ships.';
    var STACK = 'OPEN TO', ROLES = ['internships.', 'part-time roles.'];
    var READY = 'Ready when you are.';
    var esc = function (t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    var words = WORDS.split(' ');
    var mb = function (id) { return '<filter id="' + id + '" x="-60%" y="-10%" width="220%" height="120%"><feGaussianBlur stdDeviation="0 0"/></filter>'; };
    var welcomeHTML =
      '<div class="intro__welcome">' +
        '<p class="wl wl--whip">' + esc(WELCOME) + '</p>' +
        '<p class="wl wl--words">' + words.map(function (x) { return '<span class="wl__w">' + esc(x) + '</span>'; }).join(' ') + '</p>' +
        '<p class="wl wl--mix"><span class="wl__kicker">' + esc(KICKER) + '</span>' +
          MIX.split('').map(function (c, k) {
            if (c === ' ') return ' ';
            var v = ['a', 'b', 'c'][k % 3], hi = (k === 0 || k === MIX.length - 2) ? ' wl__x--hi' : '';
            return '<span class="wl__x wl__x--' + v + hi + '">' + esc(c) + '</span>';
          }).join('') + '</p>' +
        '<div class="wl wl--stack">' + [0, 1, 2, 3].map(function () {
          return '<span class="wl__row">' + STACK.split('').map(function (c) {
            return c === ' ' ? '<span class="wl__l wl__l--sp"> </span>' : '<span class="wl__l">' + esc(c) + '</span>';
          }).join('') + '</span>';
        }).join('') +
          '<span class="wl__roll">' + ROLES.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</span>' +
        '</div>' +
        '<p class="wl wl--ready">' + esc(READY) + '</p>' +
      '</div>';
    var defsHTML = '<svg class="intro__defs" aria-hidden="true" focusable="false"><defs>' + mb('of-mb-0') + mb('of-mb-line') +
      words.map(function (x, k) { return mb('of-mb-w' + k); }).join('') + '</defs></svg>';

    /* Build */
    var chars = function (text, cls) {
      return text.split('').map(function (c) {
        return c === ' ' ? '<span class="intro__ch intro__ch--space"> </span>'
          : '<span class="intro__ch' + (cls ? ' ' + cls : '') + '">' + c + '</span>';
      }).join('');
    };
    var strip = '';
    for (var i = 0; i < 20; i++) strip += '<span>' + (i % 10) + '</span>';
    // The overlay itself stays reachable so the Skip button can be focused; its visuals are hidden from assistive tech
    root.removeAttribute('aria-hidden');
    root.innerHTML = defsHTML +
      '<svg class="intro__curtain" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
        '<path class="intro__back" d="M0 0H100V100H0Z"/><path class="intro__front" d="M0 0H100V100H0Z"/></svg>' +
      '<div class="intro__stage" aria-hidden="true">' +
        '<div class="intro__counter">' +
          '<svg class="intro__ring" viewBox="0 0 100 100"><circle class="intro__track" cx="50" cy="50" r="49.5"/>' +
          '<circle class="intro__arc" cx="50" cy="50" r="49.5" pathLength="100"/></svg>' +
          '<div class="intro__num">' +
            '<span class="intro__pair"><span class="intro__d"><span class="intro__strip">' + strip + '</span></span>' +
            '<span class="intro__d"><span class="intro__strip">' + strip + '</span></span></span>' +
            '<span class="intro__hundred"><span class="intro__c"><span>1</span></span><span class="intro__c"><span>0</span></span><span class="intro__c"><span>0</span></span></span>' +
          '</div>' +
        '</div>' +
        '<p class="intro__label mono">Loading</p>' +
        '<div class="intro__stack">' + IMAGES.map(function (src) {
          return '<div class="intro__img"><img src="' + src + '" alt="" width="600" height="800" decoding="async"></div>';
        }).join('') + '</div>' +
        '<p class="intro__name"><span class="intro__mask">' + chars(NAME) + '</span></p>' +
        '<div class="intro__foot mono">' + FOOT.map(function (t) {
          return '<span class="intro__mask"><span class="intro__ch">' + t + '</span></span>';
        }).join('') + '</div>' +
        welcomeHTML +
      '</div>' +
      '<button class="intro__skip mono" type="button">Skip intro</button>';

    var $ = function (s) { return root.querySelector(s); };
    var $$ = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
    var front = $('.intro__front'), back = $('.intro__back'), stage = $('.intro__stage');
    var counter = $('.intro__counter'), track = $('.intro__track'), arc = $('.intro__arc');
    var pair = $('.intro__pair'), strips = $$('.intro__strip'), digitBoxes = $$('.intro__d');
    var hundred = $$('.intro__c > span'), label = $('.intro__label');
    var stack = $('.intro__stack'), frames = $$('.intro__img'), imgs = $$('.intro__img img');
    var name = $('.intro__name'), nameChars = $$('.intro__name .intro__ch:not(.intro__ch--space)');
    var foot = $$('.intro__foot .intro__ch');

    /* Scroll lock while playing */
    if (OF.lenis) OF.lenis.stop();
    w.scrollTo(0, 0);

    /* Heading auto-fits any name length */
    var fit = function () {
      name.style.fontSize = '100px';
      var wd = name.scrollWidth || 1;
      var size = Math.min(100 * (w.innerWidth * 0.9) / wd, w.innerHeight * 0.24, 210);
      name.style.fontSize = size.toFixed(1) + 'px';
    };
    fit();
    w.addEventListener('resize', fit);

    /* Easing */
    var E = {
      lin: function (t) { return t; },
      out3: function (t) { return 1 - Math.pow(1 - t, 3); },
      out4: function (t) { return 1 - Math.pow(1 - t, 4); },
      inOut3: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
      outExpo: function (t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); },
      inOutExpo: function (t) {
        return t === 0 ? 0 : t === 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2;
      },
      in3: function (t) { return t * t * t; },
      backOut: function (t) { var c = 1.7, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; },
      inOut4: function (t) { return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }
    };
    var clamp01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    var lerp = function (a, b, t) { return a + (b - a) * t; };

    /* Timeline: each tween runs fn(easedProgress) between at and at + dur */
    var tweens = [];
    var add = function (at, dur, ease, fn) { tweens.push({ at: at, dur: dur, ease: E[ease], fn: fn, done: false }); };
    var calls = [];
    var call = function (at, fn) { calls.push({ at: at, fn: fn, done: false }); };

    /* Randomized stops, different on every load */
    var r = function (a, b) { return Math.round(a + Math.random() * (b - a)); };
    var stops = [0, r(14, 38), r(52, 79)];
    var state = { v: 0, tens: 0, ones: 0 };
    var setDigits = function (tens, ones) {
      strips[0].style.transform = 'translate3d(0,' + (-tens) + 'em,0)';
      strips[1].style.transform = 'translate3d(0,' + (-ones) + 'em,0)';
    };
    var setArc = function (v) { arc.style.strokeDashoffset = (100 - v).toFixed(3); };
    var countStep = function (at, dur, to) {
      var from = null;
      add(at, dur, 'inOut4', function (t) {
        if (!from) {
          var ft = state.tens, fo = state.ones % 10;
          var tt = Math.floor(to / 10), to1 = to % 10;
          from = { v: state.v, t: ft, o: fo, tt: tt, to: to1 <= fo && to !== state.v ? to1 + 10 : to1 };
        }
        state.v = lerp(from.v, to, t);
        state.tens = lerp(from.t, from.tt, t);
        state.ones = lerp(from.o, from.to, t);
        setDigits(state.tens, state.ones);
        setArc(state.v);
      });
    };

    /* 1. Counter intro: "00" rises into a faint ring, label fades in */
    setDigits(0, 0); setArc(0);
    add(0, 0.9, 'outExpo', function (t) {
      pair.style.transform = 'translate3d(0,' + lerp(110, 0, t) + '%,0)';
    });
    pair.style.transform = 'translate3d(0,110%,0)';
    add(0.05, 1.0, 'out3', function (t) {
      track.style.opacity = t;
      counter.style.transform = 'scale(' + lerp(0.92, 1, t) + ')';
    });
    track.style.opacity = 0;
    add(0.35, 0.7, 'out3', function (t) { label.style.opacity = t; });

    /* 2. Stepped count; the arc draws in sync */
    countStep(1.0, 0.7, stops[1]);
    countStep(1.95, 0.7, stops[2]);

    /* Gate: hold before the hundred until fonts and images are ready (never longer than 4s) */
    var GATE = 2.85, ready = false;
    var waits = [d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()].concat(imgs.map(function (im) {
      return (im.decode ? im.decode() : Promise.resolve()).catch(function () {});
    }));
    Promise.all(waits).then(function () { ready = true; }, function () { ready = true; });
    setTimeout(function () { ready = true; }, 4000);

    /* 3. The hundred: digits cross into a staggered "100" as the arc completes */
    add(GATE, 0.75, 'inOut3', function (t) { setArc(lerp(stops[2], 100, t)); });
    digitBoxes.forEach(function (b, k) {
      add(GATE + 0.05 + k * 0.06, 0.55, 'inOut3', function (t) {
        b.style.transform = 'translate3d(0,' + (-115 * t) + '%,0)';
      });
    });
    hundred.forEach(function (c, k) {
      add(GATE + 0.22 + k * 0.07, 0.7, 'outExpo', function (t) {
        c.style.transform = 'translate3d(0,' + lerp(110, 0, t) + '%,0)';
      });
    });
    add(GATE + 0.55, 0.45, 'out3', function (t) { label.style.opacity = 1 - t; });

    /* 4. Image flash: frames open one over another in a tilted stack that straightens */
    var F0 = GATE + 1.25, STEP = 0.24;
    add(F0 - 0.1, 0.55, 'inOut3', function (t) {
      counter.style.opacity = 1 - t;
      counter.style.transform = 'scale(' + lerp(1, 0.9, t) + ')';
    });
    var flashDur = STEP * (frames.length - 1) + 0.7;
    add(F0, flashDur, 'out3', function (t) {
      stack.style.transform = 'rotate(' + lerp(-9, 0, t) + 'deg) scale(' + lerp(0.92, 1, t) + ')';
    });
    stack.style.transform = 'rotate(-9deg) scale(0.92)';
    frames.forEach(function (f, k) {
      var tilt = (k % 2 ? 1 : -1) * (frames.length - k) * 1.4;
      add(F0 + k * STEP, 0.62, 'inOutExpo', function (t) {
        f.style.clipPath = 'inset(' + lerp(100, 0, t) + '% 0 0 0)';
        f.style.transform = 'rotate(' + lerp(tilt, tilt * 0.25, t) + 'deg)';
        imgs[k].style.transform = 'scale(' + lerp(1.25, 1, t) + ')';
      });
    });

    /* 5. Name reveal: letter by letter, footer lines follow */
    var N0 = F0 + STEP * (frames.length - 1) + 0.35;
    nameChars.forEach(function (c, k) {
      add(N0 + k * 0.04, 0.9, 'outExpo', function (t) {
        c.style.transform = 'translate3d(0,' + lerp(115, 0, t) + '%,0)';
      });
    });
    foot.forEach(function (c, k) {
      add(N0 + 0.3 + k * 0.08, 0.8, 'outExpo', function (t) {
        c.style.transform = 'translate3d(0,' + lerp(115, 0, t) + '%,0)';
      });
    });

    /* 6. Welcome: kinetic text, five beats */
    var wWhip = $('.wl--whip'), wWords = $('.wl--words'), wWordEls = $$('.wl__w');
    var wMix = $('.wl--mix'), wMixEls = [$('.wl__kicker')].concat($$('.wl__x'));
    var wStack = $('.wl--stack'), wRows = $$('.wl__row'), wRoll = $$('.wl__roll > span'), wReady = $('.wl--ready');
    var blurOf = function (id) { return root.querySelector('#' + id + ' feGaussianBlur'); };
    // Horizontal motion blur through an SVG filter; removed when still so it costs nothing at rest
    var setBlur = function (el, id, amount) {
      if (amount < 0.3) { el.style.filter = ''; return; }
      blurOf(id).setAttribute('stdDeviation', amount.toFixed(1) + ' 0');
      el.style.filter = 'url(#' + id + ')';
    };
    var vw = function () { return w.innerWidth / 100; };
    var rand = function (a, b) { return a + Math.random() * (b - a); };

    // The stacked rows fill about 88% of the width, and five lines fit the height
    var fitStack = function () {
      wStack.style.fontSize = '100px';
      var wd = wRows[0].scrollWidth || 1;
      wStack.style.fontSize = Math.min(100 * (w.innerWidth * 0.88) / wd, w.innerHeight * 0.16, 240).toFixed(1) + 'px';
    };
    fitStack();
    w.addEventListener('resize', fitStack);

    // Lift the name, footer and photos out
    var W0 = N0 + 1.75; // the name holds for a moment first
    nameChars.forEach(function (c, k) {
      add(W0 + k * 0.018, 0.5, 'in3', function (t) { c.style.transform = 'translate3d(0,' + lerp(0, -115, t) + '%,0)'; });
    });
    foot.forEach(function (c) { add(W0, 0.4, 'in3', function (t) { c.style.transform = 'translate3d(0,' + lerp(0, -115, t) + '%,0)'; }); });
    add(W0 + 0.05, 0.5, 'in3', function (t) {
      stack.style.opacity = 1 - t;
      stack.style.transform = 'scale(' + lerp(1, 0.9, t) + ')';
    });

    // Beat 1: "Welcome." whips in from the right, snaps, whips out left
    var S1 = W0 + 0.4;
    add(S1, 0.45, 'outExpo', function (t) {
      wWhip.style.opacity = t > 0 ? 1 : 0;
      wWhip.style.transform = 'translate3d(' + lerp(70, 0, t) * vw() + 'px,0,0)';
      setBlur(wWhip, 'of-mb-0', 40 * Math.pow(1 - t, 2));
    });
    add(S1 + 0.62, 0.3, 'in3', function (t) {
      wWhip.style.transform = 'translate3d(' + lerp(0, -80, t) * vw() + 'px,0,0)';
      setBlur(wWhip, 'of-mb-0', 40 * t * t);
      if (t >= 1) wWhip.style.opacity = 0;
    });

    // Beat 2: the sentence arrives word by word, then leaves as one line
    var S2 = S1 + 0.78;
    call(S2, function () { wWords.style.opacity = 1; });
    wWordEls.forEach(function (el, k) {
      el.style.opacity = 0;
      add(S2 + k * 0.06, 0.4, 'outExpo', function (t) {
        el.style.opacity = t > 0 ? 1 : 0;
        el.style.transform = 'translate3d(' + lerp(45, 0, t) * vw() + 'px,0,0)';
        setBlur(el, 'of-mb-w' + k, 30 * Math.pow(1 - t, 2));
      });
    });
    var S2out = S2 + 0.06 * (wWordEls.length - 1) + 0.4 + 0.3;
    add(S2out, 0.3, 'in3', function (t) {
      wWords.style.transform = 'translate3d(' + lerp(0, -70, t) * vw() + 'px,0,0)';
      setBlur(wWords, 'of-mb-line', 36 * t * t);
      if (t >= 1) wWords.style.opacity = 0;
    });

    // Beat 3: mixed type pops in letter by letter with a little overshoot
    var S3 = S2out + 0.3;
    call(S3, function () { wMix.style.opacity = 1; });
    wMixEls.forEach(function (el, k) {
      var rot = k ? rand(-14, 14) : 0, dy = k ? rand(-0.06, 0.06) : 0;
      el.style.transform = 'scale(0)';
      add(S3 + k * 0.03, 0.42, 'backOut', function (t) {
        el.style.transform = 'translate3d(0,' + (dy * t).toFixed(3) + 'em,0) rotate(' + (rot * (1 - t * 0.7)).toFixed(2) + 'deg) scale(' + t + ')';
      });
      add(S3 + 1.05 + k * 0.012, 0.25, 'in3', function (t) {
        el.style.transform = 'translate3d(0,' + (dy + 0.6 * t).toFixed(3) + 'em,0) rotate(' + (rot * 0.3).toFixed(2) + 'deg) scale(' + (1 - t * 0.3) + ')';
        el.style.opacity = 1 - t;
      });
    });

    // Beat 4: "OPEN TO" stacked in outline with a filled wave running through, then the roles roll in
    var S4 = S3 + 1.38;
    call(S4, function () { wStack.style.opacity = 1; });
    wRoll.forEach(function (el) { el.style.transform = 'translate3d(0,110%,0)'; });
    wRows.forEach(function (row, r) {
      row.style.opacity = 0;
      add(S4 + r * 0.06, 0.45, 'outExpo', function (t) {
        row.style.opacity = t;
        row.style.transform = 'translate3d(0,' + lerp(40, 0, t) + '%,0)';
      });
    });
    var letters = wRows.map(function (row) { return Array.prototype.slice.call(row.querySelectorAll('.wl__l:not(.wl__l--sp)')); });
    add(S4 + 0.15, 1.15, 'lin', function (t) {
      letters.forEach(function (row, r) {
        row.forEach(function (el, c) {
          var dpos = (c / Math.max(row.length - 1, 1)) * 0.7 + r * 0.18;
          var a = Math.max(0, 1 - Math.abs(t * 1.9 - dpos) * 3.2);
          if (r === letters.length - 1 && t * 1.9 > dpos) a = 1; // the last row stays filled
          el.style.color = r === letters.length - 1 && a === 1
            ? 'var(--accent)' : 'rgba(236,235,231,' + a.toFixed(3) + ')';
        });
      });
    });
    add(S4 + 0.85, 0.45, 'outExpo', function (t) { wRoll[0].style.transform = 'translate3d(0,' + lerp(110, 0, t) + '%,0)'; });
    add(S4 + 1.5, 0.45, 'inOut3', function (t) {
      wRoll[0].style.transform = 'translate3d(0,' + lerp(0, -110, t) + '%,0)';
      wRoll[1].style.transform = 'translate3d(0,' + lerp(110, -100, t) + '%,0)';
    });
    add(S4 + 2.2, 0.32, 'in3', function (t) {
      wStack.style.opacity = 1 - t;
      wStack.style.transform = 'translate3d(0,' + lerp(0, -8, t) + 'vh,0) scale(' + lerp(1, 0.96, t) + ')';
    });

    // Beat 5: a quiet blur-to-sharp line, then the curtain
    var S5 = S4 + 2.5;
    add(S5, 0.8, 'outExpo', function (t) {
      wReady.style.opacity = (t * 0.85).toFixed(3);
      wReady.style.filter = t < 0.98 ? 'blur(' + ((1 - t) * 14).toFixed(2) + 'px)' : '';
      wReady.style.letterSpacing = lerp(0.18, -0.02, t).toFixed(3) + 'em';
    });

    /* 7. Curtain exit: a lagging curved edge sweeps the preloader away */
    var C0 = S5 + 1.25, CD = 1.05, LAG = 0.12;
    var edge = function (t) {
      var y = lerp(100, 0, t), bend = Math.sin(Math.PI * t) * 30;
      return 'M0 0H100V' + y.toFixed(3) + 'Q50 ' + (y + bend).toFixed(3) + ' 0 ' + y.toFixed(3) + 'Z';
    };
    call(C0, function () { root.classList.add('is-leaving'); if (OF.lenis) OF.lenis.start(); });
    add(C0, CD, 'inOutExpo', function (t) {
      front.setAttribute('d', edge(t));
      var y = lerp(100, 0, t);
      stage.style.clipPath = 'inset(0 0 ' + (100 - y).toFixed(3) + '% 0)';
      stage.style.transform = 'translate3d(0,' + lerp(0, -14, t) + 'vh,0)';
    });
    add(C0 + LAG, CD, 'inOutExpo', function (t) { back.setAttribute('d', edge(t)); });
    var resolved = false;
    var finish = function () { if (!resolved) { resolved = true; resolve(true); } };
    call(C0 + CD * 0.55, finish);
    var END = C0 + LAG + CD + 0.02;

    /* Skip: Esc, a click anywhere, or the button jump straight to the curtain */
    var time = 0, last = 0, skipped = false;
    var skipBtn = root.querySelector('.intro__skip');
    var skip = function () {
      if (skipped || time >= C0) return;
      skipped = true; ready = true;
      // settle everything before the curtain in order, so nothing is left half-finished
      tweens.filter(function (tw) { return !tw.done && tw.at < C0; })
        .sort(function (a, b) { return a.at - b.at; })
        .forEach(function (tw) { tw.fn(tw.ease(1)); tw.done = true; });
      calls.forEach(function (c) { if (!c.done && c.at < C0) { c.done = true; c.fn(); } });
      time = C0;
    };
    var onKey = function (e) { if (e.key === 'Escape') skip(); };
    call(W0, function () {
      skipBtn.classList.add('is-shown');
      d.addEventListener('keydown', onKey);
      root.addEventListener('click', skip);
    });

    /* Engine: dt is clamped so a hidden tab resumes where it left off */
    var frame = function (now) {
      var dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      if (time < GATE || ready) time += dt;
      else time = Math.min(time + dt, GATE);
      for (var i = 0; i < tweens.length; i++) {
        var tw = tweens[i];
        if (tw.done || time < tw.at) continue;
        var p = clamp01((time - tw.at) / tw.dur);
        tw.fn(tw.ease(p));
        if (p >= 1) tw.done = true;
      }
      for (var j = 0; j < calls.length; j++) {
        if (!calls[j].done && time >= calls[j].at) { calls[j].done = true; calls[j].fn(); }
      }
      if (time < END) { requestAnimationFrame(guarded); return; }
      h.classList.remove('intro');
      w.removeEventListener('resize', fit);
      w.removeEventListener('resize', fitStack);
      d.removeEventListener('keydown', onKey);
      root.innerHTML = '';
      if (OF.lenis) OF.lenis.start();
      finish();
    };
    // Errors inside a frame happen outside the try in the promise above, so guard them here too
    var guarded = function (now) {
      try { frame(now); } catch (err) {
        h.classList.remove('intro');
        root.innerHTML = '';
        if (OF.lenis) OF.lenis.start();
        finish();
        if (w.console) console.error(err);
      }
    };
    requestAnimationFrame(guarded);
  }

  /* ---------- Analytics (cookie-free, only on the deployed site) ---------- */
  if (/\.vercel\.app$/.test(location.hostname) || d.body.hasAttribute('data-analytics')) {
    var s = d.createElement('script'); s.defer = true; s.src = '/_vercel/insights/script.js'; d.head.appendChild(s);
  }

  /* ---------- Contact focus helper (sticky contact sits under the page) ---------- */
  var contact = d.querySelector('[data-contact]');
  if (contact) {
    contact.addEventListener('focusin', function () {
      if (OF.maxScroll() - w.scrollY > 4) OF.scrollTo(OF.maxScroll(), { duration: 1.2 });
    });
  }
})();

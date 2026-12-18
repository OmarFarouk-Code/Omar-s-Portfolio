/* Home page: hero, work list, about, experience, contact */
(function () {
  'use strict';
  var d = document, h = d.documentElement, w = window;
  var OF = w.OF || {};
  var RM = OF.RM, FINE = OF.FINE;
  var hasGsap = !!w.gsap, hasST = !!w.ScrollTrigger;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ================= Hero ================= */
  var nameEl = d.querySelector('[data-hero-name]');
  var subEl = d.querySelector('[data-hero-sub]');
  var chars = [];
  if (nameEl) {
    nameEl.querySelectorAll('.hero__line').forEach(function (line) {
      var text = line.textContent.trim();
      line.textContent = '';
      for (var i = 0; i < text.length; i++) {
        var o = d.createElement('span'); o.className = 'ch';
        var inner = d.createElement('span'); inner.className = 'ch__i'; inner.textContent = text[i];
        o.appendChild(inner); line.appendChild(o);
        chars.push(o);
      }
    });
  }
  if (subEl) {
    var words = subEl.textContent.trim().split(/\s+/);
    subEl.innerHTML = words.map(function (wd, i) {
      var cs = wd.split('').map(function (c) { return '<span class="c">' + c.replace(/&/g, '&amp;') + '</span>'; }).join('');
      return '<span class="w' + (i < 2 ? ' w--strong' : '') + '">' + cs + '</span>';
    }).join(' ');
  }

  function revealHero() {
    if (!hasGsap || RM) { h.classList.add('hero-ready'); return; }
    var inners = nameEl ? nameEl.querySelectorAll('.ch__i') : [];
    var ws = subEl ? subEl.querySelectorAll('.w') : [];
    // Words use CSS transitions (GSAP would re-insert the spans while measuring, which moves the spaces)
    ws.forEach(function (wd, i) { wd.style.transitionDelay = (0.45 + i * 0.05).toFixed(2) + 's'; });
    requestAnimationFrame(function () { h.classList.add('hero-words'); });
    var tl = gsap.timeline({ onComplete: function () {
      h.classList.add('hero-ready');
      gsap.set(inners, { clearProps: 'all' });
      ws.forEach(function (wd) { wd.style.transitionDelay = ''; });
    } });
    // Each letter drifts up out of a soft blur, so the name settles in instead of popping
    tl.fromTo(inners,
      { y: 0, yPercent: 55, opacity: 0, filter: 'blur(10px)', scaleY: 1.18, transformOrigin: '50% 100%' },
      { y: 0, yPercent: 0, opacity: 1, filter: 'blur(0px)', scaleY: 1, duration: 1.9, ease: 'power3.out', stagger: { each: 0.075, ease: 'sine.inOut' } }, 0)
      .fromTo('.scroll-cue', { opacity: 0 }, { opacity: 1, duration: 1 }, 0.9);
  }
  // Start once the browser has a quiet moment (at most 350 ms later), so the
  // entrance isn't competing with page load and doesn't skip frames
  var revealWhenIdle = function () {
    if ('requestIdleCallback' in w) w.requestIdleCallback(function () { requestAnimationFrame(revealHero); }, { timeout: 350 });
    else setTimeout(revealHero, 60);
  };
  (OF.introDone || Promise.resolve()).then(revealWhenIdle);

  // Signature: letters scatter away from the cursor (or a touch) and spring back
  var heroSec = d.querySelector('.hero');
  var subChars = subEl ? Array.prototype.slice.call(subEl.querySelectorAll('.c')) : [];
  if (heroSec && !RM && (chars.length || subChars.length)) {
    var items = chars.concat(subChars).map(function (el) {
      return { el: el, cx: 0, cy: 0, s: 0, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, spin: Math.random() < 0.5 ? -1 : 1 };
    });
    var px = -9999, py = -9999, pvx = 0, pvy = 0, inside = false, sraf = 0, live = false;
    var measureS = function () {
      items.forEach(function (it) {
        it.el.style.transform = ''; it.el.style.filter = '';
        it.x = it.y = it.r = it.vx = it.vy = it.vr = 0;
      });
      items.forEach(function (it) {
        var b = it.el.getBoundingClientRect();
        it.cx = b.left + b.width / 2 + w.scrollX; it.cy = b.top + b.height / 2 + w.scrollY; it.s = b.height;
      });
    };
    var step = function () {
      var busy = false;
      var speed = Math.min(Math.sqrt(pvx * pvx + pvy * pvy), 60);
      pvx *= 0.85; pvy *= 0.85;
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (inside) {
          var dx = it.cx + it.x - px, dy = it.cy + it.y - py;
          var dist = Math.sqrt(dx * dx + dy * dy) || 1;
          var R = clamp(it.s * 0.95, 70, 300);
          if (dist < R) {
            var f = 1 - dist / R; f *= f;
            var push = f * (1.4 + speed * 0.09) * (it.s / 120 + 0.6);
            it.vx += dx / dist * push; it.vy += dy / dist * push; it.vr += it.spin * push * 0.35;
          }
        }
        // damped spring back to rest
        it.vx = (it.vx - it.x * 0.05) * 0.86;
        it.vy = (it.vy - it.y * 0.05) * 0.86;
        it.vr = (it.vr - it.r * 0.05) * 0.86;
        it.x += it.vx; it.y += it.vy; it.r = clamp(it.r + it.vr, -25, 25);
        var v = Math.abs(it.vx) + Math.abs(it.vy);
        var still = Math.abs(it.x) < 0.05 && Math.abs(it.y) < 0.05 && Math.abs(it.r) < 0.05 && v + Math.abs(it.vr) < 0.05;
        if (still) {
          it.x = it.y = it.r = it.vx = it.vy = it.vr = 0;
          if (it.el.style.transform) { it.el.style.transform = ''; it.el.style.filter = ''; }
          continue;
        }
        busy = true;
        it.el.style.transform = 'translate3d(' + it.x.toFixed(2) + 'px,' + it.y.toFixed(2) + 'px,0) rotate(' + it.r.toFixed(2) + 'deg)';
        it.el.style.filter = v > 12 ? 'blur(' + Math.min((v - 12) * 0.05, 2).toFixed(2) + 'px)' : '';
      }
      sraf = busy ? requestAnimationFrame(step) : 0;
    };
    var wake = function () { if (!sraf) sraf = requestAnimationFrame(step); };
    var burst = function (x, y) {
      items.forEach(function (it) {
        var dx = it.cx - x, dy = it.cy - y, dist = Math.sqrt(dx * dx + dy * dy) || 1;
        var R = clamp(it.s * 1.6, 120, 420);
        if (dist > R) return;
        var k = (1 - dist / R) * 22 * (it.s / 160 + 0.5);
        it.vx += dx / dist * k; it.vy += dy / dist * k - k * 0.3; it.vr += it.spin * k * 0.6;
      });
      wake();
    };
    var start = function () {
      if (live) return; live = true;
      measureS();
      heroSec.addEventListener('pointermove', function (e) {
        var x = e.clientX + w.scrollX, y = e.clientY + w.scrollY;
        if (inside) { pvx = x - px; pvy = y - py; }
        px = x; py = y; inside = true; wake();
      }, { passive: true });
      heroSec.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse') burst(e.clientX + w.scrollX, e.clientY + w.scrollY);
      }, { passive: true });
      var out = function () { inside = false; wake(); };
      heroSec.addEventListener('pointerleave', out);
      heroSec.addEventListener('pointercancel', out);
      heroSec.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') out(); });
      var rt = 0;
      w.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(measureS, 150); });
      if (d.fonts && d.fonts.ready) d.fonts.ready.then(measureS);
    };
    (OF.introDone || Promise.resolve()).then(function () { setTimeout(start, 1500); });
  }

  // Portrait card: entrance, pointer tilt and a colour spotlight
  var heroCard = d.querySelector('[data-hero-card]');
  if (heroCard) {
    var pimgs = heroCard.querySelectorAll('.hero__img');
    if (hasGsap && !RM) {
      var pwrap = heroCard.parentElement; // the reveal lives on the wrapper: the tilt tweens on the card would cancel it
      gsap.set(pwrap, { clipPath: 'inset(100% 0% 0% 0%)' });
      gsap.set(pimgs, { scale: 1.25 });
      (OF.introDone || Promise.resolve()).then(function () {
        gsap.fromTo(pwrap, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut', delay: 0.15, clearProps: 'clipPath' });
        gsap.to(pimgs, { scale: 1.06, duration: 1.8, ease: 'expo.out', delay: 0.25 });
      });
    }
    if (hasGsap && FINE && !RM && heroSec) {
      heroCard.classList.add('is-live');
      var q = function (t, p) { return gsap.quickTo(t, p, { duration: 0.9, ease: 'power3.out' }); };
      var rX = q(heroCard, 'rotationX'), rY = q(heroCard, 'rotationY'), iX = q(pimgs, 'x'), iY = q(pimgs, 'y');
      var spot = { x: 0, y: 0, r: 0 }, goal = { x: 0, y: 0, r: 0 }, lraf = 0;
      var lerpSpot = function () {
        spot.x += (goal.x - spot.x) * 0.18; spot.y += (goal.y - spot.y) * 0.18; spot.r += (goal.r - spot.r) * 0.12;
        heroCard.parentElement.style.setProperty('--mx', spot.x.toFixed(1) + 'px');
        heroCard.parentElement.style.setProperty('--my', spot.y.toFixed(1) + 'px');
        heroCard.parentElement.style.setProperty('--r', spot.r.toFixed(1) + 'px');
        var done = Math.abs(goal.r - spot.r) < 0.3 && Math.abs(goal.x - spot.x) < 0.3 && Math.abs(goal.y - spot.y) < 0.3;
        lraf = done ? 0 : requestAnimationFrame(lerpSpot);
      };
      var wakeSpot = function () { if (!lraf) lraf = requestAnimationFrame(lerpSpot); };
      heroSec.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var b = heroCard.getBoundingClientRect();
        var nx = clamp((e.clientX - (b.left + b.width / 2)) / (w.innerWidth / 2), -1, 1);
        var ny = clamp((e.clientY - (b.top + b.height / 2)) / (w.innerHeight / 2), -1, 1);
        rY(nx * 6); rX(-ny * 6); iX(-nx * 8); iY(-ny * 8);
        var over = e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom;
        goal.x = e.clientX - b.left; goal.y = e.clientY - b.top; goal.r = over ? 95 : 0;
        if (over && spot.r < 1) { spot.x = goal.x; spot.y = goal.y; }
        wakeSpot();
      }, { passive: true });
      heroSec.addEventListener('pointerleave', function () { rX(0); rY(0); iX(0); iY(0); goal.r = 0; wakeSpot(); });
    }
  }

  /* ================= Work ================= */
  var list = d.querySelector('[data-work-list]');
  var card = d.querySelector('[data-work-card]');
  var rows = list ? Array.prototype.slice.call(list.querySelectorAll('.work-row')) : [];
  var covers = card ? card.querySelectorAll('.cover') : [];
  var showCover = function (key) {
    covers.forEach(function (c) { c.classList.toggle('is-current', c.getAttribute('data-cover') === key); });
  };

  var touchMode = !FINE;
  if (touchMode && card) {
    // Inline cards under each row
    rows.forEach(function (row) {
      var src = card.querySelector('[data-cover="' + row.getAttribute('data-project') + '"]');
      if (!src) return;
      var holder = d.createElement('span');
      holder.className = 'work-row__inline';
      holder.setAttribute('aria-hidden', 'true');
      var clone = src.cloneNode(true);
      clone.classList.add('is-current');
      holder.appendChild(clone);
      row.appendChild(holder);
    });
  }

  if (!touchMode && card && rows.length) {
    var tx = -999, ty = -999, px = -999, py = -999, vx = 0, vy = 0, rot = 0, rx = 0, ox = 48;
    var visible = false, loop = 0, snapNext = true;
    var cw = function () { return card.offsetWidth; };
    var chh = function () { return card.offsetHeight; };
    var frame = function () {
      if (RM) { px = tx; py = ty; rot = 0; rx = 0; }
      else {
        if (snapNext) { px = tx; py = ty; vx = vy = 0; snapNext = false; }
        // spring smoothing
        vx += (tx - px) * 0.075; vy += (ty - py) * 0.075;
        vx *= 0.74; vy *= 0.74;
        px += vx; py += vy;
        var tr = clamp(vx * 0.55, -14, 14), trx = clamp(-vy * 0.35, -10, 10);
        rot += (tr - rot) * 0.15; rx += (trx - rx) * 0.15;
      }
      // The card rides beside the cursor (flipping sides near the edge) so the
      // hovered title, filled with screenshots, stays visible
      var want = tx + 48 + cw() > w.innerWidth - 16 ? -(cw() + 48) : 48;
      ox = RM || snapNext ? want : ox + (want - ox) * 0.15;
      card.style.transform = 'translate3d(' + (px + ox).toFixed(1) + 'px,' + (py - chh() / 2).toFixed(1) + 'px,0) perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotate(' + rot.toFixed(2) + 'deg)';
      var settled = Math.abs(want - ox) < 0.3 && Math.abs(tx - px) < 0.3 && Math.abs(ty - py) < 0.3 && Math.abs(vx) < 0.05 && Math.abs(rot) < 0.05;
      loop = (!settled || visible) ? requestAnimationFrame(frame) : 0;
    };
    var kickCard = function () { if (!loop) loop = requestAnimationFrame(frame); };

    // Screenshots inside the letters: the hovered title fills with that project's
    // screenshots (two layers crossfade), on top of the floating card behaviour
    var fills = RM ? [] : rows.map(function (row) {
      var title = row.querySelector('.work-row__title');
      var shots = (row.getAttribute('data-shots') || '').split(',').filter(Boolean);
      if (!title || !shots.length) return null;
      var text = title.textContent;
      var mk = function () {
        var s = d.createElement('span');
        s.className = 'work-row__fill';
        s.setAttribute('aria-hidden', 'true');
        s.textContent = text;
        title.appendChild(s);
        return s;
      };
      return { row: row, title: title, shots: shots, layers: [mk(), mk()], idx: 0, front: 0, timer: 0, on: false };
    });
    // A soft accent gradient multiplied under the screenshot: dark and coloured parts
    // show as they are, white parts turn accent, so the filled letters read clearly
    var shotBg = function (u) { return 'url("' + u + '"), linear-gradient(115deg, #9cc9ff 0%, #c7b8ff 55%, #ffd2a8 100%)'; };
    var preloaded = false;
    var preload = function () {
      if (preloaded) return;
      preloaded = true;
      fills.forEach(function (f) { if (f) f.shots.forEach(function (u) { var im = new Image(); im.decoding = 'async'; im.src = u; }); });
    };
    var fillOn = function (f) {
      if (f.on) return;
      f.on = true;
      d.dispatchEvent(new CustomEvent('of:fill'));
      var a = f.layers[f.front];
      a.style.backgroundImage = shotBg(f.shots[f.idx]);
      a.classList.add('is-front');
      f.title.classList.add('is-filled');
      f.timer = setInterval(function () {
        f.idx = (f.idx + 1) % f.shots.length;
        var back = f.layers[1 - f.front];
        back.style.backgroundImage = shotBg(f.shots[f.idx]);
        back.classList.add('is-front');
        f.layers[f.front].classList.remove('is-front');
        f.front = 1 - f.front;
      }, 1600);
    };
    var fillOff = function (f) {
      if (!f.on) return;
      f.on = false;
      clearInterval(f.timer);
      f.title.classList.remove('is-filled');
      f.layers.forEach(function (l) { l.classList.remove('is-front'); });
    };
    if (fills.some(Boolean)) {
      list.addEventListener('pointerenter', preload);
      list.addEventListener('focusin', preload);
    }

    var setActive = function (row) {
      fills.forEach(function (f) { if (f) { if (f.row === row) fillOn(f); else fillOff(f); } });
      rows.forEach(function (r) { r.classList.toggle('is-active', r === row); });
      list.classList.toggle('is-hovering', !!row);
      if (row) {
        showCover(row.getAttribute('data-project'));
        if (!visible) snapNext = true;
        visible = true; card.classList.add('is-visible');
      } else {
        visible = false; card.classList.remove('is-visible');
      }
      kickCard();
    };
    rows.forEach(function (row) {
      row.addEventListener('pointerenter', function (e) {
        if (e.pointerType !== 'mouse') return;
        tx = e.clientX; ty = e.clientY; setActive(row);
      });
      row.addEventListener('pointermove', function (e) {
        tx = e.clientX; ty = e.clientY; kickCard();
        var f = fills[rows.indexOf(row)];
        if (f && f.on) {
          var r = f.title.getBoundingClientRect();
          f.title.style.setProperty('--fx', (30 + clamp((e.clientX - r.left) / (r.width || 1), 0, 1) * 40).toFixed(1) + '%');
        }
      }, { passive: true });
      row.addEventListener('focus', function () {
        if (!row.matches(':focus-visible')) return;
        var r = row.getBoundingClientRect();
        tx = Math.min(r.right - cw() / 2 - 40, w.innerWidth - cw() / 2 - 24);
        ty = r.top + r.height / 2;
        snapNext = true; setActive(row);
      });
      row.addEventListener('blur', function () { if (!list.matches(':hover')) setActive(null); });
    });
    list.addEventListener('pointerleave', function () { setActive(null); });
    // Keep the card under the cursor while the page scrolls
    w.addEventListener('scroll', function () {
      if (!visible) return;
      var over = d.elementFromPoint(tx, ty);
      var row = over && over.closest ? over.closest('.work-row') : null;
      if (!row) setActive(null); else if (!row.classList.contains('is-active')) setActive(row);
    }, { passive: true });
  }

  /* ================= About: words light up on scroll ================= */
  var about = d.querySelector('[data-about-text]');
  if (about) {
    var aw = about.textContent.trim().split(/\s+/);
    about.innerHTML = aw.map(function (x) { return '<span class="w">' + x.replace(/&/g, '&amp;') + '</span>'; }).join(' ');
    var spans = about.querySelectorAll('.w');
    if (hasST && !RM) {
      ScrollTrigger.create({
        trigger: about,
        start: 'top 82%',
        end: 'bottom 48%',
        scrub: true,
        onUpdate: function (self) {
          var n = Math.round(self.progress * spans.length);
          for (var i = 0; i < spans.length; i++) spans[i].classList.toggle('is-lit', i < n);
        }
      });
    } else spans.forEach(function (s) { s.classList.add('is-lit'); });
  }

  /* About portrait: opens upward as it enters, image settles */
  var portrait = d.querySelector('[data-portrait] .about__frame');
  if (portrait && hasST && !RM) {
    var pimg = portrait.querySelector('img');
    gsap.set(portrait, { clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set(pimg, { scale: 1.25 });
    gsap.timeline({ scrollTrigger: { trigger: portrait, start: 'top 88%', once: true } })
      .to(portrait, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut' }, 0)
      .to(pimg, { scale: 1.08, duration: 1.6, ease: 'expo.out' }, 0.1);
    gsap.fromTo(pimg, { yPercent: 3 }, { yPercent: -3, ease: 'none', scrollTrigger: { trigger: portrait, start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* ================= Skills: physics pit =================
     The grouped list is the real content. With motion allowed, Matter.js loads
     about a screen before the section, and the pills drop into a box when it
     comes into view. Desktop: grab and throw, the cursor nudges. Touch: tap to
     bounce (no grabbing, so the page still scrolls). */
  var skillsSec = d.querySelector('[data-skills]');
  var skillsPit = skillsSec && skillsSec.querySelector('[data-pit]');
  if (skillsSec && skillsPit && !RM && 'IntersectionObserver' in w) {
    skillsSec.classList.add('is-physics');
    var skillsHint = skillsSec.querySelector('[data-skills-hint]');
    if (!FINE && skillsHint) skillsHint.textContent = 'Tap to bounce.';
    if (FINE) skillsPit.setAttribute('data-cursor', 'Drag');
    var matterState = 0, wantDrop = false, pitApi = null;
    var pitFallback = function (err) {
      skillsSec.classList.remove('is-physics');
      if (err && w.console) console.error(err);
    };
    var addScript = function (src, done) {
      var s = d.createElement('script');
      s.src = src;
      s.onload = done;
      s.onerror = function () { pitFallback(); };
      d.head.appendChild(s);
    };
    // Matter.js and the pit code load only when the section is about a screen away
    var loadMatter = function () {
      if (matterState) return;
      matterState = 1;
      addScript('/assets/vendor/matter.min.js', function () {
        addScript('/assets/js/pit.js', function () {
          try { pitApi = OF.buildPit(skillsSec, skillsPit); if (wantDrop) pitApi.drop(); } catch (err) { pitFallback(err); }
        });
      });
    };
    new IntersectionObserver(function (en, ob) {
      if (en[0].isIntersecting) { ob.disconnect(); loadMatter(); }
    }, { rootMargin: '100% 0px' }).observe(skillsSec);
    new IntersectionObserver(function (en, ob) {
      if (!en[0].isIntersecting) return;
      ob.disconnect();
      wantDrop = true;
      if (pitApi) pitApi.drop(); else loadMatter();
    }, { threshold: 0.35 }).observe(skillsPit);
  }

  /* ================= Experience: scroll-drawn timeline ================= */
  var tl = d.querySelector('[data-timeline]');
  if (tl) {
    var prog = tl.querySelector('[data-timeline-progress]');
    var entries = tl.querySelectorAll('.entry');
    if (hasST && !RM) {
      gsap.to(prog, {
        scaleY: 1, ease: 'none',
        scrollTrigger: {
          trigger: tl, start: 'top 70%', end: 'bottom 70%', scrub: 0.6,
          onUpdate: function (self) {
            var railTop = tl.getBoundingClientRect().top;
            var reach = railTop + self.progress * tl.offsetHeight;
            entries.forEach(function (en) {
              var dot = en.querySelector('.entry__dot').getBoundingClientRect().top;
              en.classList.toggle('is-reached', dot <= reach + 2);
            });
          }
        }
      });
      entries.forEach(function (en) {
        gsap.from(en.querySelectorAll('.entry__dates, .entry__main'), {
          opacity: 0, y: 46, duration: 1.1, ease: 'power3.out', stagger: 0.08,
          scrollTrigger: { trigger: en, start: 'top 82%', toggleActions: 'play none none reverse' }
        });
      });
    } else entries.forEach(function (en) { en.classList.add('is-reached'); });
  }

  /* ================= Contact ================= */
  var contact = d.querySelector('[data-contact]');
  var main = d.getElementById('main');
  var checkContactFit = function () {
    if (!contact) return;
    contact.style.position = '';
    if (contact.offsetHeight > w.innerHeight + 2) contact.style.position = 'relative';
  };
  checkContactFit();
  w.addEventListener('resize', checkContactFit);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { checkContactFit(); if (hasST) ScrollTrigger.refresh(); });

  // Reveal underneath: content settles as the page slides away
  if (contact && main && hasST && !RM) {
    var inner = contact.querySelector('[data-contact-inner]');
    gsap.fromTo(inner, { yPercent: -14, opacity: 0 }, {
      yPercent: 0, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: main, start: 'bottom bottom', end: 'bottom 15%', scrub: true }
    });
  }
  h.classList.add('contact-ready');

  // Incoming call (assets/js/call.js) loads once Contact comes near
  var callEl = d.querySelector('[data-call]');
  if (callEl && ((w.SITE_CONFIG || {}).whatsapp || {}).n) {
    var loadCall = function () { if (OF.loadScript) OF.loadScript('/assets/js/call.js'); };
    if ('IntersectionObserver' in w) {
      var cio = new IntersectionObserver(function (es) {
        if (es.some(function (en) { return en.isIntersecting; })) { cio.disconnect(); loadCall(); }
      }, { rootMargin: '600px 0px' });
      cio.observe(contact || callEl);
    } else loadCall();
  }

  // Magnetic email, click copies
  var magnet = d.querySelector('[data-magnet]');
  var emailBtn = d.querySelector('[data-copy]');
  if (magnet && emailBtn && FINE && !RM && hasGsap) {
    var mInner = emailBtn.querySelector('[data-magnet-inner]');
    var xTo = gsap.quickTo(emailBtn, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.45)' });
    var yTo = gsap.quickTo(emailBtn, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.45)' });
    var ixTo = gsap.quickTo(mInner, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.45)' });
    var iyTo = gsap.quickTo(mInner, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.45)' });
    magnet.addEventListener('pointermove', function (e) {
      var r = emailBtn.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      xTo(dx * 0.32); yTo(dy * 0.42); ixTo(dx * 0.12); iyTo(dy * 0.16);
    });
    magnet.addEventListener('pointerleave', function () { xTo(0); yTo(0); ixTo(0); iyTo(0); });
  }
  // Liquid fill: starts where the cursor enters, drains toward where it leaves
  if (emailBtn && FINE && !RM) {
    var fillAt = function (e) {
      var r = emailBtn.getBoundingClientRect();
      emailBtn.style.setProperty('--fx', (e.clientX - r.left).toFixed(0) + 'px');
      emailBtn.style.setProperty('--fy', (e.clientY - r.top).toFixed(0) + 'px');
      emailBtn.style.setProperty('--fd', (Math.hypot(r.width, r.height) * 2.2).toFixed(0) + 'px');
    };
    emailBtn.addEventListener('pointerenter', function (e) { fillAt(e); emailBtn.classList.add('is-filled'); });
    emailBtn.addEventListener('pointerleave', function (e) { fillAt(e); emailBtn.classList.remove('is-filled'); });
  }

  // "Let's talk." letters lean and stretch toward the cursor, then spring back
  var big = d.querySelector('.contact__big');
  if (big && !RM) {
    var bigText = big.textContent;
    big.textContent = '';
    var mls = bigText.split('').map(function (ch) {
      var s = d.createElement('span');
      s.className = 'ml' + (ch === ' ' ? ' ml--sp' : '');
      s.textContent = ch === ' ' ? ' ' : ch;
      big.appendChild(s);
      return { el: s, x: 0, y: 0, sy: 1, vx: 0, vy: 0, vs: 0, cx: 0, cy: 0 };
    });
    var px2 = -9999, py2 = -9999, bRaf = 0, burstT = 0;
    var measureBig = function () {
      mls.forEach(function (m) {
        var r = m.el.getBoundingClientRect();
        m.cx = r.left + r.width / 2 - m.x; m.cy = r.top + r.height / 2 - m.y;
      });
    };
    var bigStep = function () {
      bRaf = 0;
      measureBig();
      var R = 220, moving = false, burst = burstT > 0;
      if (burstT > 0) burstT--;
      mls.forEach(function (m) {
        var dx = px2 - m.cx, dy = py2 - m.cy, dist = Math.hypot(dx, dy);
        var tx = 0, ty = 0, ts = 1;
        if (dist < R) {
          var f = 1 - dist / R;
          f = f * f * (3 - 2 * f);
          var sgn = burst ? -1 : 1; // a tap pushes them away instead
          tx = sgn * (dx / (dist || 1)) * 14 * f;
          ty = sgn * (dy / (dist || 1)) * 14 * f;
          ts = 1 + 0.12 * f * (burst ? -0.6 : 1);
        }
        m.vx = (m.vx + (tx - m.x) * 0.12) * 0.78;
        m.vy = (m.vy + (ty - m.y) * 0.12) * 0.78;
        m.vs = (m.vs + (ts - m.sy) * 0.12) * 0.78;
        m.x += m.vx; m.y += m.vy; m.sy += m.vs;
        if (Math.abs(m.x - tx) > 0.05 || Math.abs(m.y - ty) > 0.05 || Math.abs(m.sy - ts) > 0.001 || Math.abs(m.vx) > 0.05) moving = true;
        m.el.style.transform = 'translate3d(' + m.x.toFixed(2) + 'px,' + m.y.toFixed(2) + 'px,0) scaleY(' + m.sy.toFixed(3) + ')';
      });
      if (moving || burstT > 0) bRaf = requestAnimationFrame(bigStep);
    };
    var wakeBig = function () { if (!bRaf) bRaf = requestAnimationFrame(bigStep); };
    var contactSec = d.querySelector('[data-contact]') || big;
    contactSec.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      px2 = e.clientX; py2 = e.clientY; wakeBig();
    }, { passive: true });
    contactSec.addEventListener('pointerleave', function () { px2 = py2 = -9999; wakeBig(); });
    // Touch: a tap near the letters gives them a short push
    contactSec.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      px2 = e.clientX; py2 = e.clientY; burstT = 14; wakeBig();
      setTimeout(function () { px2 = py2 = -9999; wakeBig(); }, 260);
    }, { passive: true });
  }

  if (emailBtn) {
    emailBtn.addEventListener('click', function () {
      var email = emailBtn.getAttribute('data-copy');
      var done = function () { OF.toast && OF.toast('Email copied. Talk soon.'); if (OF.sfx) OF.sfx('pop'); d.dispatchEvent(new CustomEvent('of:copy')); };
      var fallback = function () {
        var ta = d.createElement('textarea');
        ta.value = email; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        d.body.appendChild(ta); ta.select();
        var ok = false; try { ok = d.execCommand('copy'); } catch (e) {}
        d.body.removeChild(ta);
        if (ok) done(); else location.href = 'mailto:' + email;
      };
      if (navigator.clipboard && w.isSecureContext) navigator.clipboard.writeText(email).then(done, fallback);
      else fallback();
    });
  }

  // Hover rows (same behaviour as the project list)
  var crow = d.querySelector('[data-contact-rows]');
  if (crow && FINE) {
    var cr = crow.querySelectorAll('.contact-row');
    cr.forEach(function (r) {
      r.addEventListener('pointerenter', function () {
        cr.forEach(function (o) { o.classList.toggle('is-active', o === r); });
        crow.classList.add('is-hovering');
      });
    });
    crow.addEventListener('pointerleave', function () {
      cr.forEach(function (o) { o.classList.remove('is-active'); });
      crow.classList.remove('is-hovering');
    });
  }

  // Live Cairo clock
  var clock = d.querySelector('[data-clock]');
  if (clock) {
    var fmt;
    try { fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', hour: 'numeric', minute: '2-digit', hour12: true }); } catch (e) { fmt = null; }
    var paint = function () {
      if (!fmt) { clock.textContent = 'Cairo, Egypt'; return; }
      clock.textContent = 'Cairo, ' + fmt.format(new Date());
    };
    paint();
    var schedule = function () { setTimeout(function () { paint(); schedule(); }, 60000 - (Date.now() % 60000) + 50); };
    schedule();
  }

  if (hasST) w.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();

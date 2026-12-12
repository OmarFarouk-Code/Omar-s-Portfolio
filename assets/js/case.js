/* Case-study pages: chapter counter, reveals, video slot, drag gallery, expanded view, next project */
(function () {
  'use strict';
  var d = document, w = window;
  var OF = w.OF || {};
  var RM = OF.RM, FINE = OF.FINE;
  var hasGsap = !!w.gsap;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* ---------- Chapter counter in the sticky bar ---------- */
  var chapters = Array.prototype.slice.call(d.querySelectorAll('[data-chapter]'));
  var counter = d.querySelector('[data-chapter-count]');
  var setChapter = function (i) {
    if (!counter || i < 0) return;
    counter.textContent = pad(i + 1) + ' / ' + pad(chapters.length) + ' ' + chapters[i].getAttribute('data-chapter');
  };
  if (chapters.length && 'IntersectionObserver' in w) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setChapter(chapters.indexOf(en.target)); });
    }, { rootMargin: '-48% 0px -50% 0px' });
    chapters.forEach(function (c) { cio.observe(c); });
  }
  setChapter(0);

  /* ---------- Reveals ---------- */
  var reveals = d.querySelectorAll('.reveal');
  if ('IntersectionObserver' in w && !RM) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); rio.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    reveals.forEach(function (r) { rio.observe(r); });
  } else reveals.forEach(function (r) { r.classList.add('is-in'); });

  /* ---------- Video slot (click to play; YouTube loads only on click) ---------- */
  var ytId = function (url) {
    var m = String(url).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : null;
  };
  var playIcon = '<span class="video__play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4l15 8-15 8z"/></svg></span>';
  d.querySelectorAll('[data-video-slot]').forEach(function (slot) {
    var key = slot.getAttribute('data-video-config');
    var src = key ? ((w.SITE_CONFIG || {})[key] || '') : slot.getAttribute('data-video');
    var title = slot.getAttribute('data-video-title') || 'Demo video';
    if (!src) { slot.hidden = true; return; }
    var id = ytId(src);
    slot.hidden = false;
    if (id) {
      // Replaces the no-JS fallback link with a click-to-play button
      slot.innerHTML = '<button class="video__btn" type="button" data-cursor="Play">' +
        '<img src="https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg" alt="" width="1280" height="720" loading="lazy" decoding="async">' +
        playIcon + '<span class="video__label mono"><span class="sr-only">Play </span>' + title + '</span></button>';
      var img = slot.querySelector('img');
      var fallback = function () { if (img.src.indexOf('hqdefault') < 0) img.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'; };
      img.addEventListener('error', fallback);
      img.addEventListener('load', function () { if (img.naturalWidth <= 120) fallback(); });
      slot.querySelector('.video__btn').addEventListener('click', function () {
        slot.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1" title="' + title + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
        var f = slot.querySelector('iframe'); if (f) f.focus();
      });
    } else {
      slot.innerHTML = '<video src="' + src + '" preload="metadata" playsinline muted></video>' +
        '<button class="video__btn" type="button" data-cursor="Play">' + playIcon + '<span class="video__label mono"><span class="sr-only">Play </span>' + title + '</span></button>';
      var v = slot.querySelector('video'), b = slot.querySelector('.video__btn');
      b.addEventListener('click', function () { b.remove(); v.controls = true; v.play(); });
    }
  });

  /* ---------- Expanded view (shared by gallery slides and build figures) ---------- */
  var lb = d.createElement('div');
  lb.className = 'lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Image view');
  lb.innerHTML = '<div class="lightbox__bg"></div><div class="lightbox__stage"><img alt=""></div>' +
    '<div class="lightbox__ui"><p class="lightbox__cap"></p><div class="lightbox__btns">' +
    '<button type="button" data-lb="prev" aria-label="Previous image">&larr;</button>' +
    '<button type="button" data-lb="next" aria-label="Next image">&rarr;</button>' +
    '<button type="button" data-lb="close">Close</button></div></div>';
  d.body.appendChild(lb);
  var lbStage = lb.querySelector('.lightbox__stage'), lbImg = lbStage.querySelector('img');
  var lbBg = lb.querySelector('.lightbox__bg'), lbUi = lb.querySelector('.lightbox__ui'), lbCap = lb.querySelector('.lightbox__cap');
  var lbPrev = lb.querySelector('[data-lb="prev"]'), lbNext = lb.querySelector('[data-lb="next"]'), lbClose = lb.querySelector('[data-lb="close"]');
  var lbItems = [], lbIndex = 0, lbReturn = null, lbOpen = false, lbAnimating = false;

  var itemData = function (el) {
    return {
      el: el,
      src: el.getAttribute('data-full'),
      w: +el.getAttribute('data-w') || 1600,
      h: +el.getAttribute('data-h') || 1000,
      cap: el.getAttribute('data-caption') || '',
      num: el.getAttribute('data-num') || '',
      paper: el.hasAttribute('data-paper'),
      origin: el.querySelector('.slide__frame, img') || el
    };
  };
  var fitRect = function (it) {
    var vw = w.innerWidth, vh = w.innerHeight;
    var mw = vw - Math.max(32, vw * 0.08), mh = vh - Math.max(130, vh * 0.2);
    var s = Math.min(mw / it.w, mh / it.h);
    var fw = it.w * s, fh = it.h * s;
    return { x: (vw - fw) / 2, y: Math.max(56, (vh - fh) / 2 - 24), w: fw, h: fh };
  };
  var paintItem = function (it) {
    lbImg.src = it.src;
    lbImg.alt = it.cap;
    lbStage.classList.toggle('is-paper', it.paper);
    lbCap.innerHTML = (it.num ? '<span class="mono">' + it.num + '</span>' : '') + it.cap;
    var many = lbItems.length > 1;
    lbPrev.hidden = lbNext.hidden = !many;
    lbPrev.disabled = lbIndex === 0; lbNext.disabled = lbIndex === lbItems.length - 1;
    var r = fitRect(it);
    lbStage.style.width = r.w + 'px'; lbStage.style.height = r.h + 'px';
    return r;
  };
  var openLightbox = function (items, index) {
    if (lbOpen || lbAnimating) return;
    lbItems = items; lbIndex = index; lbReturn = d.activeElement; lbOpen = true;
    var it = items[index];
    lb.classList.add('is-open');
    var r = paintItem(it);
    if (OF.lenis) OF.lenis.stop();
    if (OF.cursor) OF.cursor.set(null);
    var o = it.origin.getBoundingClientRect();
    if (hasGsap && !RM) {
      lbAnimating = true;
      gsap.set(lbStage, { x: o.left, y: o.top, scaleX: o.width / r.w, scaleY: o.height / r.h, borderRadius: 14 });
      gsap.to(lbStage, { x: r.x, y: r.y, scaleX: 1, scaleY: 1, borderRadius: 10, duration: 0.85, ease: 'expo.inOut', onComplete: function () { lbAnimating = false; } });
      gsap.fromTo(lbBg, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power2.out' });
      gsap.fromTo(lbUi, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, delay: 0.45, ease: 'power3.out' });
      it.origin.style.visibility = 'hidden';
    } else {
      lbStage.style.transform = 'translate(' + r.x + 'px,' + r.y + 'px)';
      lbBg.style.opacity = 1; lbUi.style.opacity = 1;
    }
    lbClose.focus({ preventScroll: true });
  };
  var closeLightbox = function () {
    if (!lbOpen || lbAnimating) return;
    var it = lbItems[lbIndex];
    var done = function () {
      lb.classList.remove('is-open');
      lbItems.forEach(function (x) { x.origin.style.visibility = ''; });
      lbOpen = false; lbAnimating = false;
      if (OF.lenis) OF.lenis.start();
      var back = it.el || lbReturn;
      if (back && back.focus) back.focus({ preventScroll: true });
    };
    if (hasGsap && !RM) {
      lbAnimating = true;
      var o = it.origin.getBoundingClientRect();
      var onScreen = o.bottom > 0 && o.top < w.innerHeight && o.right > 0 && o.left < w.innerWidth;
      var r = fitRect(it);
      gsap.to(lbUi, { opacity: 0, duration: 0.25 });
      gsap.to(lbBg, { opacity: 0, duration: 0.6, delay: 0.2 });
      if (onScreen) {
        gsap.to(lbStage, { x: o.left, y: o.top, scaleX: o.width / r.w, scaleY: o.height / r.h, borderRadius: 14, duration: 0.75, ease: 'expo.inOut', onComplete: done });
      } else {
        gsap.to(lbStage, { opacity: 0, duration: 0.4, onComplete: function () { gsap.set(lbStage, { opacity: 1 }); done(); } });
      }
    } else done();
  };
  var stepLightbox = function (dir) {
    var ni = clamp(lbIndex + dir, 0, lbItems.length - 1);
    if (ni === lbIndex || lbAnimating) return;
    lbItems[lbIndex].origin.style.visibility = '';
    lbIndex = ni;
    var it = lbItems[lbIndex];
    it.origin.style.visibility = 'hidden';
    if (hasGsap && !RM) {
      gsap.to(lbStage, { opacity: 0, x: '-=' + dir * 30, duration: 0.2, ease: 'power2.in', onComplete: function () {
        var r = paintItem(it);
        gsap.fromTo(lbStage, { x: r.x + dir * 30, y: r.y, opacity: 0 }, { x: r.x, opacity: 1, duration: 0.5, ease: 'power3.out' });
      } });
    } else {
      var r = paintItem(it);
      lbStage.style.transform = 'translate(' + r.x + 'px,' + r.y + 'px)';
    }
    if (it.el && it.el.__galleryReveal) it.el.__galleryReveal();
  };
  lbClose.addEventListener('click', closeLightbox);
  lbBg.addEventListener('click', closeLightbox);
  lbStage.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', function () { stepLightbox(-1); });
  lbNext.addEventListener('click', function () { stepLightbox(1); });
  d.addEventListener('keydown', function (e) {
    if (!lbOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1); }
    else if (e.key === 'Tab') {
      var f = Array.prototype.filter.call(lb.querySelectorAll('button'), function (b) { return !b.hidden && !b.disabled; });
      var i = f.indexOf(d.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  w.addEventListener('resize', function () {
    if (!lbOpen || lbAnimating) return;
    var r = paintItem(lbItems[lbIndex]);
    if (hasGsap) gsap.set(lbStage, { x: r.x, y: r.y, scaleX: 1, scaleY: 1 });
    else lbStage.style.transform = 'translate(' + r.x + 'px,' + r.y + 'px)';
  });

  // Build figures open in the same view
  d.querySelectorAll('[data-fig-group]').forEach(function (group) {
    var btns = Array.prototype.slice.call(group.querySelectorAll('[data-full]'));
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { openLightbox(btns.map(itemData), i); });
    });
  });

  /* ---------- Scroll and drag parallax gallery ---------- */
  d.querySelectorAll('[data-gallery]').forEach(function (root) {
    var track = root.querySelector('.gallery__track');
    var slides = Array.prototype.slice.call(root.querySelectorAll('.slide'));
    var btns = slides.map(function (s) { return s.querySelector('.slide__btn'); });
    var imgs = slides.map(function (s) { return s.querySelector('.slide__img'); });
    var wrap = root.parentElement;
    var bar = wrap.querySelector('.gallery__bar span');
    var count = wrap.querySelector('.gallery__count');
    var prevB = wrap.querySelector('[data-gallery-prev]'), nextB = wrap.querySelector('[data-gallery-next]');
    var target = 0, current = 0, max = 0, offsets = [], viewW = 0, padL = 0;
    var inView = false, running = false;

    var measure = function () {
      var cs = getComputedStyle(root);
      padL = parseFloat(cs.paddingLeft) || 0;
      viewW = root.clientWidth - padL - (parseFloat(cs.paddingRight) || 0);
      max = Math.max(0, track.scrollWidth - viewW);
      offsets = slides.map(function (s) { return s.offsetLeft - track.offsetLeft; });
      target = clamp(target, 0, max); current = clamp(current, 0, max);
    };
    var nearest = function (x) {
      var best = 0, bd = Infinity;
      offsets.forEach(function (o, i) { var dd = Math.abs(o - x); if (dd < bd) { bd = dd; best = i; } });
      return best;
    };
    var goTo = function (i) { target = clamp(offsets[clamp(i, 0, slides.length - 1)], 0, max); kick(); };
    var ensureVisible = function (i) {
      var o = offsets[i], sw = slides[i].offsetWidth;
      if (o < target) target = o;
      else if (o + sw > target + viewW) target = o + sw - viewW;
      target = clamp(target, 0, max); kick();
    };
    slides.forEach(function (s, i) { s.querySelector('.slide__btn').__galleryReveal = function () { ensureVisible(i); }; });

    var render = function () {
      if (RM) current = target;
      else current += (target - current) * 0.085;
      if (Math.abs(target - current) < 0.05) current = target;
      track.style.transform = 'translate3d(' + (-current).toFixed(2) + 'px,0,0)';
      if (!RM) {
        var vc = w.innerWidth / 2;
        for (var i = 0; i < slides.length; i++) {
          var r = slides[i].getBoundingClientRect();
          if (r.right < -200 || r.left > w.innerWidth + 200) continue;
          var rel = clamp((r.left + r.width / 2 - vc) / w.innerWidth, -1, 1);
          imgs[i].style.transform = 'translate3d(' + (rel * -8).toFixed(3) + '%,0,0)';
        }
      }
      var p = max ? current / max : 0;
      if (bar) bar.style.transform = 'scaleX(' + (max ? clamp(p, 0, 1) : 1).toFixed(4) + ')';
      var idx = nearest(current);
      if (current >= max - 2) idx = slides.length - 1;
      if (count) count.textContent = pad(idx + 1) + ' / ' + pad(slides.length);
      if (prevB) prevB.disabled = target <= 0.5;
      if (nextB) nextB.disabled = target >= max - 0.5;
      if (Math.abs(target - current) < 0.05 && !dragging) { running = false; return; }
      requestAnimationFrame(render);
    };
    var kick = function () { if (!running) { running = true; requestAnimationFrame(render); } };

    // Drag with hand-written momentum (no Inertia plugin)
    var dragging = false, captured = false, startX = 0, startY = 0, startT = 0, lastX = 0, lastT = 0, vel = 0, suppress = false, pid = null;
    root.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      dragging = true; captured = false; pid = e.pointerId;
      startX = lastX = e.clientX; startY = e.clientY; startT = target; lastT = performance.now(); vel = 0;
    });
    root.addEventListener('pointermove', function (e) {
      if (!dragging || e.pointerId !== pid) return;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      if (!captured) {
        if (Math.abs(dx) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) { dragging = false; return; }
        captured = true;
        try { root.setPointerCapture(pid); } catch (x) {}
        root.classList.add('is-dragging');
        if (OF.cursor) OF.cursor.set('Drag');
      }
      var now = performance.now(), dt = Math.max(1, now - lastT);
      vel = vel * 0.6 + ((lastX - e.clientX) / dt) * 0.4;
      lastX = e.clientX; lastT = now;
      target = clamp(startT - dx * 1.15, -60, max + 60);
      if (RM) target = clamp(target, 0, max);
      kick();
    });
    var endDrag = function () {
      if (!dragging) return;
      dragging = false;
      if (captured) {
        suppress = true;
        setTimeout(function () { suppress = false; }, 50);
        root.classList.remove('is-dragging');
        if (OF.cursor) OF.cursor.set(null);
        if (!RM && performance.now() - lastT < 80) target += vel * 260;
        target = clamp(target, 0, max);
        kick();
      }
      captured = false;
    };
    root.addEventListener('pointerup', endDrag);
    root.addEventListener('pointercancel', endDrag);
    root.addEventListener('lostpointercapture', endDrag);
    root.addEventListener('click', function (e) { if (suppress) { e.preventDefault(); e.stopPropagation(); } }, true);
    root.addEventListener('dragstart', function (e) { e.preventDefault(); });

    // Scroll: the wheel moves the slider until it reaches an end, then the page carries on
    root.addEventListener('wheel', function (e) {
      if (lbOpen) return;
      var delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1) delta *= 32;
      if ((delta > 0 && target < max - 0.5) || (delta < 0 && target > 0.5)) {
        e.preventDefault();
        e.stopPropagation();
        target = clamp(target + delta, 0, max);
        kick();
      }
    }, { passive: false });

    // Keyboard
    root.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
      e.preventDefault();
      var focusedIdx = btns.indexOf(d.activeElement);
      var base = focusedIdx >= 0 ? focusedIdx : nearest(target);
      var ni = e.key === 'Home' ? 0 : e.key === 'End' ? slides.length - 1 : base + (e.key === 'ArrowRight' ? 1 : -1);
      ni = clamp(ni, 0, slides.length - 1);
      if (focusedIdx >= 0) { btns[ni].focus({ preventScroll: true }); ensureVisible(ni); }
      else goTo(ni);
    });
    root.addEventListener('focusin', function (e) {
      var i = btns.indexOf(e.target);
      if (i >= 0) ensureVisible(i);
    });
    // Focus can scroll an overflow-hidden box natively; fold that into the slider position
    root.addEventListener('scroll', function () {
      if (root.scrollLeft) { root.scrollLeft = 0; }
    });

    if (prevB) prevB.addEventListener('click', function () { goTo(nearest(target) - 1); });
    if (nextB) nextB.addEventListener('click', function () {
      var i = nearest(target) + 1;
      goTo(i);
    });

    // Expand view
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { openLightbox(btns.map(itemData), i); });
    });

    measure();
    var rt = 0;
    w.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { measure(); kick(); }, 120); });
    w.addEventListener('load', function () { measure(); kick(); });
    if ('IntersectionObserver' in w) {
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; if (inView) kick(); }).observe(root);
    }
    kick();
  });

  if (w.ScrollTrigger) w.addEventListener('load', function () { ScrollTrigger.refresh(); });

  /* ---------- 3D laptop: loads after the page, so it never delays the first paint ---------- */
  if (d.querySelector('[data-laptop]')) {
    var loadLaptop = function () {
      var s = d.createElement('script');
      s.src = '/assets/js/laptop.js';
      s.async = true;
      d.head.appendChild(s);
    };
    var whenIdle = function () { if ('requestIdleCallback' in w) requestIdleCallback(loadLaptop, { timeout: 1200 }); else setTimeout(loadLaptop, 300); };
    if (d.readyState === 'complete') whenIdle(); else w.addEventListener('load', whenIdle);
  }
})();

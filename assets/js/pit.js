/* Skills physics pit. Loaded by home.js together with Matter.js, only when the
   Skills section is about a screen away. The pills are copied from the grouped
   list in the page, which stays as the accessible content. */
(function () {
  'use strict';
  var d = document, w = window;
  var OF = w.OF || {};
  var FINE = OF.FINE;

  OF.buildPit = function (skillsSec, skillsPit) {
    var M = w.Matter, Bodies = M.Bodies, Body = M.Body, Comp = M.Composite, Sleep = M.Sleeping;
    var pit = skillsPit;
    var STEP = 1000 / 60;
    var rand = function (a, b) { return a + Math.random() * (b - a); };
    var engine = M.Engine.create({ enableSleeping: true });
    var world = engine.world;
    // Collision taps when sound is on (OF.sfx is a no-op otherwise)
    M.Events.on(engine, 'collisionStart', function (ev) {
      var best = 0;
      ev.pairs.forEach(function (p) {
        var a = p.bodyA.velocity, b = p.bodyB.velocity;
        var s = Math.hypot(a.x - b.x, a.y - b.y);
        if (s > best) best = s;
      });
      if (best > 2.2 && OF.sfx) OF.sfx('thud', { v: Math.min(1, best / 14) });
    });

    var catName = {};
    skillsSec.querySelectorAll('.skills__group').forEach(function (g) {
      catName[g.getAttribute('data-cat')] = g.querySelector('.skills__cat').textContent;
    });
    var tip = d.createElement('div');
    tip.className = 'skills__tip';
    pit.appendChild(tip);

    // One pill per list item, shuffled so the categories mix as they fall
    var items = Array.prototype.slice.call(skillsSec.querySelectorAll('.skills__lists .skill')).map(function (li) {
      var el = d.createElement('span');
      el.className = li.className;
      el.textContent = li.textContent;
      pit.appendChild(el);
      return { el: el, used: li.getAttribute('data-used'), cat: catName[li.closest('.skills__group').getAttribute('data-cat')], body: null, w: 0, h: 0, key: '' };
    });
    for (var i = items.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = items[i]; items[i] = items[j]; items[j] = t; }

    var W = pit.clientWidth, H = pit.clientHeight;
    var measure = function () { items.forEach(function (it) { it.w = it.el.offsetWidth; it.h = it.el.offsetHeight; }); };
    measure();

    // Floor, tall side walls and a high ceiling, so a hard throw always comes back down
    var walls = [];
    var buildWalls = function () {
      if (walls.length) Comp.remove(world, walls);
      var T = 400, o = { isStatic: true, friction: 0.4, restitution: 0.2 };
      walls = [
        Bodies.rectangle(W / 2, H + T / 2, W + T * 2, T, o),
        Bodies.rectangle(-T / 2, -H / 2, T, H * 4, o),
        Bodies.rectangle(W + T / 2, -H / 2, T, H * 4, o),
        Bodies.rectangle(W / 2, -H * 1.6 - T / 2, W + T * 2, T, o)
      ];
      Comp.add(world, walls);
    };
    buildWalls();

    var makeBody = function (it) {
      var x = rand(it.w / 2 + 8, Math.max(it.w / 2 + 9, W - it.w / 2 - 8));
      it.body = Bodies.rectangle(x, -it.h - rand(10, 140), it.w, it.h, {
        chamfer: { radius: it.h / 2 - 0.5 },
        angle: rand(-0.45, 0.45),
        restitution: 0.42, friction: 0.25, frictionStatic: 0.6, frictionAir: 0.014, density: 0.0016
      });
      it.body.plugin = { item: it };
      Comp.add(world, it.body);
      it.el.classList.add('is-in');
    };
    var bodies = function () { return items.filter(function (it) { return it.body; }).map(function (it) { return it.body; }); };
    var wake = function (b) { Sleep.set(b, false); };

    // Tooltip: where the skill was used, or its category
    var tipItem = null, tipTimer = 0, dragging = false;
    var showTip = function (it) {
      tipItem = it;
      tip.textContent = '';
      if (it.used) { tip.appendChild(d.createTextNode('Used in ')); var b = d.createElement('b'); b.textContent = it.used; tip.appendChild(b); }
      else tip.textContent = it.cat;
      tip.classList.add('is-on');
      start();
    };
    var hideTip = function (it) { if (!it || tipItem === it) { tipItem = null; tip.classList.remove('is-on'); } };

    // Mouse: grab and throw
    var mouse = null, mc = null;
    if (FINE) {
      mouse = M.Mouse.create(pit);
      // Matter's wheel handler blocks page scroll, and touch is handled separately below
      pit.removeEventListener('wheel', mouse.mousewheel);
      pit.removeEventListener('touchmove', mouse.mousemove);
      pit.removeEventListener('touchstart', mouse.mousedown);
      pit.removeEventListener('touchend', mouse.mouseup);
      mc = M.MouseConstraint.create(engine, { mouse: mouse, constraint: { stiffness: 0.35, damping: 0.1, render: { visible: false } } });
      Comp.add(world, mc);
      M.Events.on(mc, 'startdrag', function () { dragging = true; hideTip(); OF.cursor.set('Throw'); });
      M.Events.on(mc, 'enddrag', function () { dragging = false; OF.cursor.set(null); document.dispatchEvent(new CustomEvent('of:pit-throw')); });
      // A release outside the box still lets go
      w.addEventListener('mouseup', function () { mouse.button = -1; });
      items.forEach(function (it) {
        it.el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !dragging) showTip(it); });
        it.el.addEventListener('pointerleave', function () { hideTip(it); });
      });
    }

    var local = function (e) { var r = pit.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

    // Cursor nudge: pills near a moving cursor get pushed aside a little
    var lastP = null;
    pit.addEventListener('pointermove', function (e) {
      start();
      if (e.pointerType !== 'mouse') return;
      var p = local(e);
      if (lastP && !dragging) {
        var speed = Math.min(Math.hypot(p.x - lastP.x, p.y - lastP.y), 30), R = 110;
        bodies().forEach(function (b) {
          var dx = b.position.x - p.x, dy = b.position.y - p.y, dist = Math.hypot(dx, dy);
          if (dist > R || dist < 1) return;
          var dv = (1 - dist / R) * speed * 0.08;
          wake(b);
          Body.applyForce(b, b.position, { x: dx / dist * dv * b.mass / 278, y: dy / dist * dv * b.mass / 278 });
        });
      }
      lastP = p;
    });
    pit.addEventListener('pointerleave', function () { lastP = null; });

    // Touch and pen: tap a pill to launch it, tap empty space for a small burst
    pit.addEventListener('pointerdown', function (e) {
      start();
      if (e.pointerType === 'mouse') return;
      var p = local(e), hit = M.Query.point(bodies(), p)[0];
      if (hit) {
        wake(hit);
        Body.setVelocity(hit, { x: rand(-5, 5), y: -rand(13, 17) });
        Body.setAngularVelocity(hit, rand(-0.3, 0.3));
        showTip(hit.plugin.item);
        clearTimeout(tipTimer);
        tipTimer = setTimeout(function () { hideTip(); }, 1800);
        return;
      }
      bodies().forEach(function (b) {
        var dx = b.position.x - p.x, dy = b.position.y - p.y, dist = Math.hypot(dx, dy);
        if (dist > 180) return;
        var k = (1 - dist / 180) * 12;
        wake(b);
        Body.setVelocity(b, { x: b.velocity.x + dx / (dist || 1) * k, y: b.velocity.y - Math.abs(dy / (dist || 1)) * k - k * 0.5 });
      });
    });

    // Render: copy each body's position and angle onto its pill
    var sync = function () {
      items.forEach(function (it) {
        var b = it.body;
        if (!b) return;
        var key = b.position.x.toFixed(1) + ',' + b.position.y.toFixed(1) + ',' + b.angle.toFixed(3);
        if (key === it.key) return;
        it.key = key;
        it.el.style.transform = 'translate3d(' + (b.position.x - it.w / 2).toFixed(1) + 'px,' + (b.position.y - it.h / 2).toFixed(1) + 'px,0) rotate(' + b.angle.toFixed(3) + 'rad)';
      });
      if (tipItem && tipItem.body) {
        var b = tipItem.body, tw = tip.offsetWidth, th = tip.offsetHeight;
        var tx = Math.max(8, Math.min(W - tw - 8, b.position.x - tw / 2));
        var ty = b.position.y - tipItem.h / 2 - th - 12;
        if (ty < 8) ty = b.position.y + tipItem.h / 2 + 12;
        tip.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0)';
      }
    };

    // Loop: runs while the pit is on screen and something is moving
    var visible = true, rafId = 0, last = 0, acc = 0, dropAt = -1, spawned = 0;
    var frame = function (now) {
      rafId = 0;
      if (!visible) return;
      acc += Math.min(now - last, 100);
      last = now;
      var steps = 0;
      while (acc >= STEP && steps < 4) {
        if (dropAt >= 0) {
          while (spawned < items.length && engine.timing.timestamp - dropAt >= spawned * 70) makeBody(items[spawned++]);
        }
        M.Engine.update(engine, STEP);
        acc -= STEP;
        steps++;
      }
      if (steps === 4) acc = 0;
      sync();
      var settled = spawned === items.length && !dragging && !tipItem && bodies().every(function (b) { return b.isSleeping; });
      if (!settled) rafId = requestAnimationFrame(frame);
    };
    var start = function () {
      if (rafId || !visible) return;
      last = performance.now();
      rafId = requestAnimationFrame(frame);
    };
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible) start();
    }).observe(pit);

    // Resize: move the walls, resize the pills, keep everything inside
    var rsz = 0;
    w.addEventListener('resize', function () {
      clearTimeout(rsz);
      rsz = setTimeout(function () {
        var nW = pit.clientWidth, nH = pit.clientHeight;
        items.forEach(function (it) {
          var ow = it.w, oh = it.h;
          it.w = it.el.offsetWidth; it.h = it.el.offsetHeight;
          if (it.body && (ow !== it.w || oh !== it.h)) Body.scale(it.body, it.w / ow, it.h / oh);
        });
        if (nW === W && nH === H) return;
        W = nW; H = nH;
        buildWalls();
        bodies().forEach(function (b) {
          var it = b.plugin.item;
          wake(b);
          Body.setPosition(b, {
            x: Math.max(it.w / 2 + 2, Math.min(W - it.w / 2 - 2, b.position.x)),
            y: Math.min(H - it.h / 2 - 2, b.position.y)
          });
        });
        start();
      }, 150);
    });

    return {
      drop: function () {
        if (dropAt >= 0) return;
        dropAt = engine.timing.timestamp;
        start();
      }
    };
  };
})();

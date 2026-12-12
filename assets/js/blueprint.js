/* Blueprint mode: the page drawn as a developer's wireframe.
   Loaded by site.js the first time Blueprint turns on. Every label is read
   from the live page (tag, id, class, size, font, spacing), nothing is made up. */
(function () {
  'use strict';
  var w = window, d = document, h = d.documentElement, OF = w.OF || (w.OF = {});
  if (OF.blueprint) return;

  var cv = d.createElement('canvas');
  cv.className = 'bp-canvas';
  cv.setAttribute('aria-hidden', 'true');
  d.body.appendChild(cv);
  var g = cv.getContext('2d');

  var INK = '150, 200, 255';
  var MONO = '11px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  var SEL = 'section, header, footer, h1, h2, h3, p, img, video, canvas, figure, ul, ol, a, button, [data-pit]';
  var SKIP = '.bp-canvas, .intro, .cursor, .toast, .lights, .curtain, script, style';

  var on = false, raf = 0, timer = 0, dpr = 1, vw = 0, vh = 0, mx = -1, my = -1;
  var items = [];

  var css = function (el) { return w.getComputedStyle(el); };
  var px = function (v) { return parseFloat(v) || 0; };
  var visible = function (el, cs) {
    return cs.display !== 'none' && cs.visibility !== 'hidden' && px(cs.opacity) > 0.05;
  };
  var nameOf = function (el) {
    var n = el.tagName.toLowerCase();
    if (el.id) n += '#' + el.id;
    var c = typeof el.className === 'string' ? el.className.trim().split(/\s+/)[0] : '';
    if (c) n += '.' + c;
    return n;
  };
  var fontOf = function (cs) {
    var fam = (cs.fontFamily || '').split(',')[0].replace(/["']/g, '').trim();
    return Math.round(px(cs.fontSize)) + 'px ' + fam;
  };

  // Collect once per activation and on resize; rects are re-read every draw
  var collect = function () {
    items = [];
    var list = d.querySelectorAll(SEL);
    for (var i = 0; i < list.length && items.length < 400; i++) {
      var el = list[i];
      if (el.closest(SKIP)) continue;
      var cs = css(el);
      if (!visible(el, cs)) continue;
      var tag = el.tagName;
      var kind = /^(SECTION|HEADER|FOOTER)$/.test(tag) ? 'box' : /^H[1-3]$/.test(tag) ? 'head' : /^(IMG|VIDEO|CANVAS|FIGURE)$/.test(tag) ? 'media' : /^(A|BUTTON)$/.test(tag) ? 'hit' : 'text';
      // Links inside text are noise; keep the ones that look like buttons or rows
      if (kind === 'hit' && cs.display === 'inline') continue;
      if (kind === 'text' && !el.hasAttribute('data-pit') && tag !== 'P') continue;
      var label = nameOf(el);
      if (kind === 'head' || kind === 'text') label += '  ' + fontOf(cs);
      items.push({ el: el, kind: kind, label: label, padTop: kind === 'box' ? px(cs.paddingTop) : 0 });
    }
  };

  var size = function () {
    dpr = Math.min(w.devicePixelRatio || 1, 2);
    vw = w.innerWidth; vh = w.innerHeight;
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    cv.style.width = vw + 'px'; cv.style.height = vh + 'px';
  };

  var tagBox = function (text, x, y, taken, strong) {
    g.font = MONO;
    var tw = g.measureText(text).width + 10, th = 16;
    x = Math.max(20, Math.min(x, vw - tw - 4));
    y = Math.max(20, Math.min(y, vh - th - 4));
    for (var i = 0; i < taken.length; i++) {
      var t = taken[i];
      if (x < t[0] + t[2] && x + tw > t[0] && y < t[1] + t[3] && y + th > t[1]) return false;
    }
    taken.push([x, y, tw, th]);
    g.fillStyle = strong ? 'rgb(' + INK + ')' : 'rgba(10, 30, 66, 0.92)';
    g.fillRect(x, y, tw, th);
    g.strokeStyle = 'rgba(' + INK + ', 0.6)';
    g.lineWidth = 1;
    g.strokeRect(x + 0.5, y + 0.5, tw - 1, th - 1);
    g.fillStyle = strong ? '#06142c' : 'rgb(' + INK + ')';
    g.fillText(text, x + 5, y + 11.5);
    return true;
  };

  var arrowV = function (x, y1, y2, text, taken) {
    if (y2 - y1 < 6) return;
    g.strokeStyle = 'rgba(255, 196, 120, 0.9)';
    g.setLineDash([]);
    g.beginPath();
    g.moveTo(x, y1); g.lineTo(x, y2);
    g.moveTo(x - 4, y1 + 5); g.lineTo(x, y1); g.lineTo(x + 4, y1 + 5);
    g.moveTo(x - 4, y2 - 5); g.lineTo(x, y2); g.lineTo(x + 4, y2 - 5);
    g.stroke();
    tagBox(text, x + 6, (y1 + y2) / 2 - 8, taken);
  };

  var draw = function () {
    raf = 0;
    if (!on) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, vw, vh);
    g.fillStyle = 'rgba(6, 22, 52, 0.72)';
    g.fillRect(0, 0, vw, vh);

    // 12-column grid on the content width
    var wrap = d.querySelector('main .wrap, .wrap');
    var left = 24, right = vw - 24;
    if (wrap) {
      var wr = wrap.getBoundingClientRect(), wcs = css(wrap);
      left = wr.left + px(wcs.paddingLeft); right = wr.right - px(wcs.paddingRight);
    }
    var gut = 24, colW = (right - left - gut * 11) / 12;
    if (colW > 8) {
      g.fillStyle = 'rgba(' + INK + ', 0.045)';
      for (var c = 0; c < 12; c++) g.fillRect(left + c * (colW + gut), 0, colW, vh);
    }
    // Fine grid
    g.strokeStyle = 'rgba(' + INK + ', 0.06)';
    g.lineWidth = 1;
    g.beginPath();
    var sy = w.scrollY || 0;
    for (var gx = 0; gx < vw; gx += 24) { g.moveTo(gx + 0.5, 0); g.lineTo(gx + 0.5, vh); }
    for (var gy = -(sy % 24); gy < vh; gy += 24) { g.moveTo(0, gy + 0.5); g.lineTo(vw, gy + 0.5); }
    g.stroke();

    var taken = [];
    var shown = 0;
    g.lineWidth = 1;
    items.forEach(function (it) {
      var r = it.el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return;
      shown++;
      var a = it.kind === 'box' ? 0.55 : it.kind === 'head' ? 0.9 : 0.7;
      g.strokeStyle = 'rgba(' + INK + ',' + a + ')';
      g.setLineDash(it.kind === 'box' ? [8, 6] : it.kind === 'media' ? [] : [3, 3]);
      g.strokeRect(Math.round(r.left) + 0.5, Math.round(r.top) + 0.5, Math.round(r.width) - 1, Math.round(r.height) - 1);
      if (it.kind === 'media') {
        g.setLineDash([]);
        g.strokeStyle = 'rgba(' + INK + ', 0.25)';
        g.beginPath();
        g.moveTo(r.left, r.top); g.lineTo(r.right, r.bottom);
        g.moveTo(r.right, r.top); g.lineTo(r.left, r.bottom);
        g.stroke();
      }
      g.setLineDash([]);
      var txt = it.label + '  ' + Math.round(r.width) + '×' + Math.round(r.height);
      tagBox(txt, r.left + 4, it.kind === 'box' ? Math.max(r.top + 4, 26) : r.top - 18, taken);
      if (it.kind === 'box' && it.padTop > 8 && r.top > -it.padTop && r.top < vh) {
        arrowV(Math.min(r.right - 40, right + 12), r.top, r.top + it.padTop, 'padding ' + Math.round(it.padTop), taken);
      }
    });

    // Box model of the element under the cursor
    if (mx >= 0) {
      var el = d.elementFromPoint(mx, my);
      if (el && el !== h && el !== d.body && !el.closest(SKIP)) {
        var cs = css(el), r2 = el.getBoundingClientRect();
        var m = [px(cs.marginTop), px(cs.marginRight), px(cs.marginBottom), px(cs.marginLeft)];
        var p = [px(cs.paddingTop), px(cs.paddingRight), px(cs.paddingBottom), px(cs.paddingLeft)];
        var b = [px(cs.borderTopWidth), px(cs.borderRightWidth), px(cs.borderBottomWidth), px(cs.borderLeftWidth)];
        g.fillStyle = 'rgba(255, 170, 90, 0.28)';
        g.fillRect(r2.left - m[3], r2.top - m[0], r2.width + m[1] + m[3], r2.height + m[0] + m[2]);
        g.clearRect(r2.left, r2.top, r2.width, r2.height);
        g.fillStyle = 'rgba(6, 22, 52, 0.72)';
        g.fillRect(r2.left, r2.top, r2.width, r2.height);
        g.fillStyle = 'rgba(120, 220, 150, 0.32)';
        g.fillRect(r2.left + b[3], r2.top + b[0], r2.width - b[1] - b[3], r2.height - b[0] - b[2]);
        var cx = r2.left + b[3] + p[3], cy = r2.top + b[0] + p[0];
        var cw = r2.width - b[1] - b[3] - p[1] - p[3], ch = r2.height - b[0] - b[2] - p[0] - p[2];
        g.fillStyle = 'rgba(110, 170, 255, 0.45)';
        if (cw > 0 && ch > 0) g.fillRect(cx, cy, cw, ch);
        g.strokeStyle = 'rgb(' + INK + ')';
        g.strokeRect(Math.round(r2.left) + 0.5, Math.round(r2.top) + 0.5, Math.round(r2.width) - 1, Math.round(r2.height) - 1);
        var tip = [
          nameOf(el) + '  ' + Math.round(r2.width) + '×' + Math.round(r2.height),
          'font ' + fontOf(cs) + '  color ' + cs.color.replace(/\s/g, ''),
          'margin ' + m.map(Math.round).join(' ') + '  padding ' + p.map(Math.round).join(' ')
        ];
        var hold = [];
        var ty = my + 22 + 3 * 18 > vh ? my - 22 - 3 * 18 : my + 22;
        tip.forEach(function (line, i) { tagBox(line, mx + 16, ty + i * 18, hold, i === 0); });
      }
    }

    // Rulers
    g.fillStyle = 'rgba(6, 20, 46, 0.96)';
    g.fillRect(0, 0, vw, 18); g.fillRect(0, 0, 18, vh);
    g.strokeStyle = 'rgba(' + INK + ', 0.55)';
    g.fillStyle = 'rgba(' + INK + ', 0.85)';
    g.font = '9px "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace';
    g.beginPath();
    for (var tx = 0; tx < vw; tx += 10) {
      var big = tx % 100 === 0;
      g.moveTo(tx + 0.5, 18); g.lineTo(tx + 0.5, big ? 6 : tx % 50 === 0 ? 11 : 14);
      if (big && tx) g.fillText(String(tx), tx + 3, 10);
    }
    var first = Math.ceil(sy / 10) * 10;
    for (var ty2 = first; ty2 - sy < vh; ty2 += 10) {
      var yy = ty2 - sy, big2 = ty2 % 100 === 0;
      g.moveTo(18, yy + 0.5); g.lineTo(big2 ? 6 : ty2 % 50 === 0 ? 11 : 14, yy + 0.5);
      if (big2 && yy > 24) {
        g.save(); g.translate(10, yy - 3); g.rotate(-Math.PI / 2); g.fillText(String(ty2), 0, 0); g.restore();
      }
    }
    g.stroke();
    if (mx >= 0) {
      g.strokeStyle = 'rgba(255, 196, 120, 0.9)';
      g.beginPath();
      g.moveTo(mx + 0.5, 0); g.lineTo(mx + 0.5, 18);
      g.moveTo(0, my + 0.5); g.lineTo(18, my + 0.5);
      g.stroke();
    }

    // Status line
    var status = 'BLUEPRINT  ' + vw + '×' + vh + '  scrollY ' + Math.round(sy) + '  ' + shown + ' boxes' +
      (mx >= 0 ? '  cursor ' + Math.round(mx) + ',' + Math.round(sy + my) : '') + '  D or Esc to exit';
    tagBox(status, 26, vh - 26, [], true);
  };

  var schedule = function () { if (on && !raf) raf = requestAnimationFrame(draw); };
  var onMove = function (e) {
    if (e.pointerType && e.pointerType !== 'mouse') { mx = my = -1; }
    else { mx = e.clientX; my = e.clientY; }
    schedule();
  };
  var onResize = function () { size(); collect(); schedule(); };

  OF.blueprint = {
    set: function (v) {
      if (v === on) return;
      on = v;
      h.classList.toggle('blueprint', on);
      if (on) {
        size(); collect();
        w.addEventListener('scroll', schedule, { passive: true });
        w.addEventListener('resize', onResize);
        w.addEventListener('pointermove', onMove, { passive: true });
        timer = setInterval(schedule, 400); // catches things that move on their own (the pit, the laptop)
        draw();
      } else {
        w.removeEventListener('scroll', schedule);
        w.removeEventListener('resize', onResize);
        w.removeEventListener('pointermove', onMove);
        clearInterval(timer);
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
      }
    }
  };
})();

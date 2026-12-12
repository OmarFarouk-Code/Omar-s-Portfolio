/* 3D laptop for the case-study heroes.
   Bundled with esbuild into assets/js/laptop.js (npm run build:laptop).
   case.js loads the bundle after the page has loaded. It reads the hero's
   data-laptop (comma-separated screenshot paths) and data-laptop-target
   (the chapter id that clicking the screen scrolls to). */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, PlaneGeometry,
  MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, ShaderMaterial,
  CanvasTexture, TextureLoader, SRGBColorSpace, PMREMGenerator,
  ACESFilmicToneMapping, Raycaster, Vector2
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

(function () {
  var d = document, w = window;
  var OF = w.OF || (w.OF = {});
  var hero = d.querySelector('[data-laptop]');
  if (!hero) return;
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var shots = hero.getAttribute('data-laptop').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  if (!shots.length) return;

  var holder = d.createElement('div');
  holder.className = 'case-hero__laptop';
  holder.setAttribute('aria-hidden', 'true');
  hero.appendChild(holder);

  // Software WebGL (no GPU) would draw every frame on the CPU and stall the page,
  // so those visitors keep the flat hero art instead.
  var softwareGL = function () {
    try {
      var c = d.createElement('canvas');
      var gl = c.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) || c.getContext('webgl', { failIfMajorPerformanceCaveat: true });
      if (!gl) return true;
      var ext = gl.getExtension('WEBGL_debug_renderer_info');
      var name = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
      var lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
      return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
    } catch (e) { return true; }
  };
  if (softwareGL()) { holder.remove(); return; }
  var renderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  } catch (e) { holder.remove(); return; }
  renderer.setPixelRatio(Math.min(w.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  holder.appendChild(renderer.domElement);

  var scene = new Scene();
  var pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();

  var camera = new PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 2.5, 8.2);
  camera.lookAt(0, 0.75, 0);

  // Dimensions: a 16:10 screen in a slim aluminium body
  var W = 3.3, D = 2.25, H = 0.11, LT = 0.07, LH = 2.12;
  var SW = 2.98, SH = SW / 1.6;

  var metal = new MeshPhysicalMaterial({ color: 0x2c2d32, metalness: 0.85, roughness: 0.34, clearcoat: 0.35, clearcoatRoughness: 0.3 });
  var rig = new Group();
  scene.add(rig);
  var laptop = new Group();
  rig.add(laptop);

  var base = new Mesh(new RoundedBoxGeometry(W, H, D, 4, 0.05), metal);
  laptop.add(base);

  // Keyboard deck: a canvas of keys plus a trackpad, laid on top of the base
  var kc = d.createElement('canvas');
  kc.width = 1024; kc.height = 700;
  var k = kc.getContext('2d');
  k.fillStyle = '#1b1c20'; k.fillRect(0, 0, 1024, 700);
  k.fillStyle = '#111215';
  k.fillRect(70, 40, 884, 330);
  var cols = 14, kw = 884 / cols;
  for (var r = 0; r < 6; r++) {
    for (var c = 0; c < cols; c++) {
      if (r === 5 && c > 3 && c < 10) continue;
      k.fillStyle = '#0a0a0c';
      k.fillRect(70 + c * kw + 4, 40 + r * 55 + 4, kw - 8, 47);
    }
  }
  k.fillStyle = '#0a0a0c'; k.fillRect(70 + 4 * kw + 4, 40 + 5 * 55 + 4, 6 * kw - 8, 47);
  k.fillStyle = '#26272c'; k.fillRect(352, 420, 320, 230);
  k.strokeStyle = 'rgba(255,255,255,0.07)'; k.lineWidth = 3; k.strokeRect(352, 420, 320, 230);
  var deckTex = new CanvasTexture(kc);
  deckTex.colorSpace = SRGBColorSpace;
  deckTex.anisotropy = 4;
  var deck = new Mesh(new PlaneGeometry(W - 0.16, D - 0.16), new MeshStandardMaterial({ map: deckTex, metalness: 0.4, roughness: 0.6 }));
  deck.rotation.x = -Math.PI / 2;
  deck.position.y = H / 2 + 0.002;
  laptop.add(deck);

  // Lid on a hinge at the back edge
  var hinge = new Group();
  hinge.position.set(0, H / 2, -D / 2 + 0.04);
  laptop.add(hinge);
  var lid = new Mesh(new RoundedBoxGeometry(W, LH, LT, 4, 0.04), metal);
  lid.position.set(0, LH / 2, 0);
  hinge.add(lid);
  var bezel = new Mesh(new PlaneGeometry(W - 0.1, LH - 0.1), new MeshBasicMaterial({ color: 0x050506 }));
  bezel.position.set(0, LH / 2, LT / 2 + 0.002);
  hinge.add(bezel);

  // Screen: two screenshots and a crossfade, with a faint glass sheen
  var blank = new CanvasTexture((function () { var c = d.createElement('canvas'); c.width = c.height = 4; var x = c.getContext('2d'); x.fillStyle = '#141518'; x.fillRect(0, 0, 4, 4); return c; })());
  blank.colorSpace = SRGBColorSpace;
  var screenMat = new ShaderMaterial({
    uniforms: { tA: { value: blank }, tB: { value: blank }, mixK: { value: 0 }, power: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: [
      'uniform sampler2D tA; uniform sampler2D tB; uniform float mixK; uniform float power; varying vec2 vUv;',
      'void main(){',
      '  vec3 c = mix(texture2D(tA, vUv).rgb, texture2D(tB, vUv).rgb, mixK);',
      '  float sheen = smoothstep(0.42, 0.5, vUv.x * 0.6 + vUv.y * 0.4) - smoothstep(0.5, 0.62, vUv.x * 0.6 + vUv.y * 0.4);',
      '  c = c * power + sheen * 0.045;',
      '  gl_FragColor = vec4(c, 1.0);',
      '  #include <colorspace_fragment>',
      '}'
    ].join('\n'),
    toneMapped: false
  });
  var screen = new Mesh(new PlaneGeometry(SW, SH), screenMat);
  screen.position.set(0, LH / 2 + 0.03, LT / 2 + 0.004);
  hinge.add(screen);

  // Soft contact shadow
  var sc = d.createElement('canvas');
  sc.width = sc.height = 256;
  var sx = sc.getContext('2d');
  var g = sx.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  sx.fillStyle = g; sx.fillRect(0, 0, 256, 256);
  var shadow = new Mesh(new PlaneGeometry(W * 1.7, D * 1.9), new MeshBasicMaterial({ map: new CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -H / 2 - 0.01;
  laptop.add(shadow);

  laptop.rotation.y = -0.38;

  // Screenshots: the first loads now, the rest when they are needed
  var loader = new TextureLoader();
  var cache = {};
  var load = function (i) {
    if (cache[i]) return cache[i];
    cache[i] = new Promise(function (res) {
      loader.load(shots[i], function (t) {
        t.colorSpace = SRGBColorSpace;
        t.anisotropy = renderer.capabilities.getMaxAnisotropy();
        res(t);
      }, undefined, function () { res(null); });
    });
    return cache[i];
  };

  // Sizing
  var size = function () {
    var r = holder.getBoundingClientRect();
    if (!r.width || !r.height) return;
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
    dirty = true;
  };

  // State
  var clock = 0, last = 0, open = RM ? 1 : 0, openT0 = -1, current = 0, fadeT0 = -1, nextAt = 0;
  var mx = 0, my = 0, tmx = 0, tmy = 0, scrollP = 0, visible = true, dirty = true, running = false, rafId = 0;
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var backOut = function (t) { var c = 1.4, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };

  var readScroll = function () {
    var r = hero.getBoundingClientRect();
    scrollP = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height)));
  };

  var pose = function () {
    var lidOpen = lerp(Math.PI / 2, -0.28, open) + scrollP * 0.75;
    hinge.rotation.x = Math.min(Math.PI / 2, lidOpen);
    screenMat.uniforms.power.value = Math.max(0, Math.min(1, (open - 0.35) / 0.5));
    var sway = RM ? 0 : Math.sin(clock * 0.6) * 0.02;
    rig.position.y = sway - scrollP * 1.1 + (1 - Math.min(1, open * 1.5)) * -0.25;
    rig.rotation.y = mx * 0.14 + (FINE || RM ? 0 : Math.sin(clock * 0.35) * 0.08);
    rig.rotation.x = -my * 0.08 + scrollP * 0.25;
  };

  var frame = function (now) {
    rafId = 0;
    var dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    clock += dt;
    mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
    if (openT0 >= 0 && open < 1) open = Math.min(1, backOut(Math.min(1, (clock - openT0) / 1.7)));
    if (open >= 1) open = 1;
    // Cycle the screenshots
    if (!RM && shots.length > 1 && open >= 1) {
      if (fadeT0 < 0 && clock >= nextAt) {
        fadeT0 = -2; // waiting for the next texture
        var ni = (current + 1) % shots.length;
        load(ni).then(function (t) {
          if (!t) { current = ni; nextAt = clock + 3.5; fadeT0 = -1; return; }
          screenMat.uniforms.tB.value = t;
          fadeT0 = clock;
        });
      }
      if (fadeT0 >= 0) {
        var f = Math.min(1, (clock - fadeT0) / 0.8);
        screenMat.uniforms.mixK.value = f * f * (3 - 2 * f);
        if (f >= 1) {
          screenMat.uniforms.tA.value = screenMat.uniforms.tB.value;
          screenMat.uniforms.mixK.value = 0;
          current = (current + 1) % shots.length;
          fadeT0 = -1;
          nextAt = clock + 3.5;
          load((current + 1) % shots.length); // warm the next one
        }
      }
    }
    pose();
    renderer.render(scene, camera);
    if (!running) return;
    rafId = requestAnimationFrame(frame);
  };

  var start = function () {
    if (RM) { pose(); renderer.render(scene, camera); return; }
    if (running || !visible || d.hidden) return;
    running = true;
    last = 0;
    rafId = requestAnimationFrame(frame);
  };
  var stop = function () { running = false; if (rafId) cancelAnimationFrame(rafId); rafId = 0; };

  // Input
  if (FINE && !RM) {
    w.addEventListener('pointermove', function (e) {
      tmx = (e.clientX / w.innerWidth) * 2 - 1;
      tmy = -((e.clientY / w.innerHeight) * 2 - 1);
    }, { passive: true });
  }
  w.addEventListener('scroll', function () { readScroll(); if (RM) { pose(); renderer.render(scene, camera); } }, { passive: true });
  w.addEventListener('resize', function () { size(); if (RM) renderer.render(scene, camera); });
  if ('ResizeObserver' in w) new ResizeObserver(function () { size(); if (RM) renderer.render(scene, camera); }).observe(holder);
  d.addEventListener('visibilitychange', function () { if (d.hidden) stop(); else start(); });
  new IntersectionObserver(function (en) {
    visible = en[0].isIntersecting;
    if (visible) start(); else stop();
  }).observe(hero);

  // Clicking the screen opens the gallery chapter
  var target = hero.getAttribute('data-laptop-target');
  var ray = new Raycaster(), pt = new Vector2();
  var overScreen = function (e) {
    var r = renderer.domElement.getBoundingClientRect();
    pt.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pt, camera);
    return ray.intersectObject(screen).length > 0;
  };
  var hovering = false;
  holder.addEventListener('pointermove', function (e) {
    var on = overScreen(e);
    if (on === hovering) return;
    hovering = on;
    holder.classList.toggle('is-over', on);
    if (OF.cursor && OF.cursor.set) OF.cursor.set(on ? 'Gallery' : null);
  });
  holder.addEventListener('pointerleave', function () {
    if (hovering && OF.cursor && OF.cursor.set) OF.cursor.set(null);
    hovering = false;
    holder.classList.remove('is-over');
  });
  holder.addEventListener('click', function (e) {
    if (!target || !overScreen(e)) return;
    var el = d.getElementById(target);
    if (!el) return;
    if (OF.lenis && OF.lenis.scrollTo) OF.lenis.scrollTo(el, { duration: 1.4 });
    else el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  });

  // Go: first screenshot, then show the canvas over the SVG art and open the lid
  size();
  readScroll();
  load(0).then(function (t) {
    if (t) { screenMat.uniforms.tA.value = t; screenMat.uniforms.tB.value = t; }
    load(1 % shots.length);
    pose();
    renderer.render(scene, camera);
    hero.classList.add('has-laptop');
    openT0 = clock + (RM ? 0 : 0.25);
    nextAt = clock + 3.5;
    start();
  });
})();

/* Bug: the site's talking sidekick.
   Loaded by site.js after the intro (unless turned off in the footer).
   Every factual claim below comes from the portfolio spec; the jokes are
   Bug's own feelings or obvious exaggeration. Edit lines here only. */
(function (w, d) {
  'use strict';
  var OF = w.OF || (w.OF = {});
  if (OF.bug) return;
  var h = d.documentElement;
  var RM = !!OF.RM;
  var store = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; };
  var lstore = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; };

  /* ---------- The script ---------- */
  var L = {
    hello: ['happy', [
      "Oh, hi. I'm Bug. The one he never fixed.",
      "Hi! I'm Bug. Every developer has one. He just gave his a name.",
      "Oh! A visitor! I'm Bug. Technically a feature now.",
      "Hello. I'm Bug. He tried to fix me. I got promoted instead."
    ]],
    omar: ['smug', [
      "That's Omar. Software engineer, Computer & AI Engineering student. Yes, he studies AI. No, I'm not his final project. I hope.",
      "That's Omar. He likes owning a problem end to end. I was one of the problems.",
      "Meet Omar. Software engineer. Likes shipping things that actually work. I'm the exception.",
      "That's him. Computer & AI Engineering student. I'm the AI. Allegedly."
    ]],
    back: ['wink', [
      "You're back! He's going to be unbearable about this.",
      "Oh, it's you again. I'll pretend I don't remember. I remember.",
      "Welcome back. Nothing's changed. Except me. I'm slightly cooler.",
      "Back already? Careful, I'll start thinking you like him."
    ]],
    work: ['starry', [
      "Three projects. He led two teams and built the third alone. He'll bring it up. He's bringing it up right now. Through me.",
      "Selected work. “Selected” makes it sound like there were hundreds. There are three. They're good, though.",
      "Hover a title. The letters fill with real screenshots. He spent ages on that. Act impressed.",
      "Three projects, two teams led, one built solo. That's the summary. The rest is him showing off."
    ]],
    loqma: ['surprised', [
      "Four teams, and he led all four. Bold. Possibly sleep-deprived.",
      "Loqma. Food ordering and delivery. He built it. He did not deliver any food. I asked.",
      "Owner, admin, driver, customer. Four teams. One guy in charge of all of them.",
      "Spring Boot, MySQL, vanilla JavaScript. And four teams to herd. Respect."
    ]],
    idb: ['skeptic', [
      "Built solo during his internship at the Industrial Development Bank. He wrote the docs too. Voluntarily.",
      "A whole appraisal platform. One person. He even wrote the BRD. Nobody writes the BRD.",
      "He interned at a bank and came back with software instead of money. Rookie mistake.",
      "ASP.NET MVC, SQL Server, role-based access. He built who-sees-what. I see everything. Nobody asked me."
    ]],
    hotel: ['wink', [
      "A hotel system in Java with a team of five. Zero actual hotels. No room service either. I checked.",
      "Java and JavaFX. Five people. He was in charge. The rooms are imaginary. The code isn't.",
      "Hotel reservations. I tried to book a room. Turns out I'm not a guest. I'm a bug.",
      "Team of five, one lead. Guess which one."
    ]],
    fill: ['starry', [
      "Those are real screenshots inside the letters. Yes, he's like this about everything.",
      "See that? Real app screens, inside the title. He couldn't just use a picture like a normal person.",
      "Fancy letters. Real screens. Mildly unhinged attention to detail."
    ]],
    about: ['surprised', [
      "Two universities: Ain Shams and the University of East London. Meanwhile I can't even leave this page.",
      "Computer & AI Engineering, at two universities. I have zero universities. I'm self-taught.",
      "He has two universities and a graduation photo. I have two eyes. We all peak differently.",
      "He likes owning a problem end to end. I know. I've seen him own me."
    ]],
    skills: ['dizzy', [
      "Go on, throw his skills around. Five languages in there. Show-off.",
      "These are throwable. He made his skills physically throwable. For a portfolio.",
      "Java, C++, Python, C#, JavaScript. He collects languages like I collect nothing.",
      "Grab one and fling it. Gravity is free here."
    ]],
    thrown: ['dizzy', [
      "You threw Java. He's going to feel that.",
      "Wheee! Do C++ next. It's sturdy.",
      "Careful, that one's load-bearing.",
      "Ten out of ten throw. The judges are me.",
      "You've thrown more skills than most recruiters read. Keep going."
    ]],
    experience: ['starry', [
      "He taught Scratch to 30 kids and all 30 published a project. He's been chasing that success rate ever since.",
      "Competitive programming at ASUFE CPC. Even his loops are competitive.",
      "Frontend trainee at Almdrasa, heading towards React. If he rebuilds me in React, I want better eyes.",
      "Interned at a bank, trains at CPC, learns frontend at Almdrasa. When does he sleep? Asking for me.",
      "Thirty kids aged 11 to 14, four weeks, thirty finished projects. Harder than any bank."
    ]],
    contact: ['shy', [
      "Open to internships and part-time roles. Please hire him. He keeps rewriting me.",
      "Say hi. He actually replies. I don't. No fingers.",
      "Internships, part-time roles. He's available. I come free with him.",
      "This is the part where you email him. I'll wait. I'm very good at waiting."
    ]],
    copied: ['happy', [
      "Copied. Now write something better than “hey”.",
      "Copied! He's going to be so smug about this.",
      "Got it. Tell him Bug sent you.",
      "Copied. The hard part's done. The rest is just typing."
    ]],
    lightsOff: ['surprised', [
      "Who turned off the lights? Good thing one of us glows.",
      "Spooky. I like it. Move the cursor around, it's a torch now.",
      "Lights off. Finally, I'm the main character."
    ]],
    lightsOn: ['shy', [
      "Ow. Warn a guy.",
      "And we're back. That was nice while it lasted.",
      "Lights on. Back to being the side character."
    ]],
    bpOn: ['shy', [
      "Hey! That's my skeleton. He lined everything up to the pixel. Of course he did.",
      "Every box, every margin, measured. This is what he does for fun.",
      "Blueprint mode. See? Twelve columns. He counts them at night.",
      "You found the X-ray. Please don't look at my padding."
    ]],
    bpOff: ['happy', [
      "Phew. Clothes back on.",
      "Back to normal. Pretend you didn't see my box model."
    ]],
    soundOn: ['smug', [
      "Finally, someone wants to hear me. He never asks.",
      "Sound on! That blip-blip? That's my voice. It's lovely, I know.",
      "Ah, sound. Now everything clicks. Literally."
    ]],
    soundOff: ['skeptic', [
      "Muted. Fine. I'll just type. Aggressively.",
      "Rude. I was mid-sentence."
    ]],
    footer: ['wink', [
      "That's the tour. He made me say that. He makes me say everything.",
      "You reached the bottom. Most people don't. He'll be thrilled.",
      "That's everything. Want more? Contact's right up there.",
      "The end. I'd wave, but, well, look at me."
    ]],
    idle: ['wink', [
      "Psst. Press L. He thinks nobody finds it.",
      "Hold D and see how much he cared about alignment.",
      "Just reading? Throw a skill. He'll never know.",
      "Turn the sound on. Bottom of the page. I have a voice. Allegedly a good one.",
      "Still there? Click me. I know things."
    ]],
    facts: [null, [
      ['starry', "He built a 3D laptop for his case pages. For a portfolio. Totally normal."],
      ['skeptic', "He designed an automated performance engine for employee appraisals. I'd score a two. Generously."],
      ['smug', "Java, C++, Python, C#, JavaScript. Five languages, and he still talks to me in comments."],
      ['shy', "Git, GitHub, Agile workflows. He has a process. I'm not in it."],
      ['happy', "He wrote a 4-week course for 30 kids. I'd have taken it. They don't let balls in."],
      ['wink', "His GitHub is in the contact section. Go look. It's where I was born."],
      ['dizzy', "Spring Boot, ASP.NET MVC, JavaFX. He picks a new framework like other people pick snacks."],
      ['smug', "He's studying data structures and algorithms at CPC. I'm a data structure. One field: vibes."]
    ]],
    poked: ['dizzy', [
      "Okay, okay. I'm awake.",
      "Stop poking me. I bruise. Digitally.",
      "Every click is a ticket. You've filed five. I'm still not fixed."
    ]],
    returned: ['surprised', [
      "Oh, you're back. I didn't move. I can't.",
      "Where'd you go? Another portfolio? I won't tell him.",
      "Welcome back. I kept your place."
    ]],
    late: ['skeptic', [
      "Browsing portfolios at this hour? Respect.",
      "It's late. Bugs come out at night. Hi."
    ]],
    bye: ['shy', ["Fine. I'll be quiet. Bugs always come back, though."]],
    hi: ['happy', ["I'm back! Told you. Bugs always come back."]],
    'case-loqma': ['happy', [
      "Food ordering, four teams, one guy in charge. Guess who.",
      "Welcome to Loqma. Hungry? Me neither. No mouth.",
      "This is the big one. Four teams. He held it all together."
    ]],
    'case-idb': ['skeptic', [
      "ASP.NET MVC, SQL Server, a BRD and a PID. One person. Somebody check on him.",
      "Solo build at the Industrial Development Bank. He was the whole dev team. And QA. And me.",
      "Performance appraisals, automated. Good thing nobody appraises me."
    ]],
    'case-hotel': ['wink', [
      "Java, JavaFX, five people, one reservation system, zero real hotel rooms.",
      "Welcome to the hotel. Check-in is whenever. Check-out is the back button.",
      "Team of five. He led. I lurked."
    ]],
    callOpen: ['surprised', [
      "He's calling you. Personally. Pick up.",
      "Incoming call! I'd answer, but no hands."
    ]],
    callDodge: ['dizzy', [
      "The decline button doesn't want to be pressed. Neither do I.",
      "It's shy. Like me."
    ]],
    callAnswer: ['happy', [
      "You picked up! He's going to be thrilled.",
      "Connecting\u2026 I'll wait here. As usual."
    ]],
    laptop: ['starry', [
      "Drag the laptop. It spins. He's very proud of this. Unreasonably.",
      "That laptop's 3D. Give it a spin. Gently, it's the only one he made.",
      "He put a real 3D laptop in his portfolio. I got two eyes and a circle."
    ]]
  };

  /* Lines already said this visit (one browser tab session) */
  var said = {};
  try { said = JSON.parse(store('of-bug-said') || '{}') || {}; } catch (e) { said = {}; }
  var pick = function (key, recycle) {
    var e = L[key]; if (!e) return null;
    var used = said[key] || [], free = [];
    e[1].forEach(function (_, i) { if (used.indexOf(i) < 0) free.push(i); });
    if (!free.length) {
      if (!recycle) return null;
      used = []; free = e[1].map(function (_, i) { return i; });
    }
    var i = free[Math.floor(Math.random() * free.length)];
    used.push(i); said[key] = used;
    store('of-bug-said', JSON.stringify(said));
    var v = e[1][i];
    var src = '/assets/audio/bug/' + key + '-' + i + '.mp3';
    return Array.isArray(v) ? { look: v[0], text: v[1], src: src } : { look: e[0], text: v, src: src };
  };

  /* ---------- Build ---------- */
  var root = d.createElement('div');
  root.className = 'bug';
  root.setAttribute('data-look', 'happy');
  root.innerHTML =
    '<div class="bug__float">' +
      '<button class="bug__btn" type="button" aria-label="Bug, the site’s sidekick. Click for a fact" data-cursor="Poke">' +
        '<svg class="bug__svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
          '<defs><radialGradient id="bug-g" cx="34%" cy="28%" r="80%">' +
            '<stop offset="0" stop-color="#ffffff"/><stop offset=".2" stop-color="#d6e9ff"/>' +
            '<stop offset=".5" stop-color="#9cc9ff"/><stop offset=".78" stop-color="#c7b8ff"/>' +
            '<stop offset="1" stop-color="#ffd2a8"/></radialGradient></defs>' +
          '<circle class="bug__body" cx="50" cy="50" r="44" fill="url(#bug-g)"/>' +
          '<ellipse cx="35" cy="26" rx="12" ry="6.5" fill="#fff" opacity=".55" transform="rotate(-20 35 26)"/>' +
          '<g class="bug__face">' +
            '<rect class="bug__eye bug__eye--l" x="31" y="37" width="11" height="19" rx="5.5"/>' +
            '<rect class="bug__eye bug__eye--r" x="58" y="37" width="11" height="19" rx="5.5"/>' +
            '<path class="bug__alt bug__alt--happy" d="M30 50 Q36.5 40 43 50 M57 50 Q63.5 40 70 50"/>' +
            '<path class="bug__alt bug__alt--wink" d="M57 47 Q63.5 52 70 47"/>' +
            '<path class="bug__alt bug__alt--brow" d="M56 33 L71 30"/>' +
            '<path class="bug__alt bug__alt--star" d="M36.5 37l2.6 6.2 6.6.4-5.1 4.2 1.7 6.5-5.8-3.6-5.8 3.6 1.7-6.5-5.1-4.2 6.6-.4zM63.5 37l2.6 6.2 6.6.4-5.1 4.2 1.7 6.5-5.8-3.6-5.8 3.6 1.7-6.5-5.1-4.2 6.6-.4z"/>' +
            '<path class="bug__alt bug__alt--dizzy" d="M36.5 46.5a1.6 1.6 0 1 1 2 1.5a3.6 3.6 0 1 1-4.6-4.2a5.6 5.6 0 1 1-1.2 9.6M63.5 46.5a1.6 1.6 0 1 1 2 1.5a3.6 3.6 0 1 1-4.6-4.2a5.6 5.6 0 1 1-1.2 9.6"/>' +
            '<ellipse class="bug__alt bug__alt--blush" cx="27" cy="62" rx="6" ry="3.4"/>' +
            '<ellipse class="bug__alt bug__alt--blush" cx="73" cy="62" rx="6" ry="3.4"/>' +
            '<path class="bug__mouth bug__mouth--smile" d="M43 65 Q50 71 57 65"/>' +
            '<path class="bug__mouth bug__mouth--smirk" d="M44 67 Q52 69 58 63"/>' +
            '<path class="bug__mouth bug__mouth--flat" d="M45 67 L55 66"/>' +
            '<ellipse class="bug__mouth bug__mouth--o" cx="50" cy="67" rx="3.6" ry="4.4"/>' +
            '<path class="bug__mouth bug__mouth--wave" d="M42 67 q2-3 4 0 t4 0 t4 0 t4 0"/>' +
          '</g>' +
        '</svg>' +
      '</button>' +
    '</div>' +
    '<div class="bug__bubble" aria-hidden="true"><span class="bug__text"></span>' +
      '<button class="bug__hear mono" type="button" tabindex="-1"><span aria-hidden="true">\u25B6</span> Hear me</button></div>' +
    '<span class="bug__live" aria-live="polite"></span>';
  d.body.appendChild(root);
  var btn = root.querySelector('.bug__btn'), face = root.querySelector('.bug__face');
  var bubble = root.querySelector('.bug__bubble'), textEl = root.querySelector('.bug__text');
  var live = root.querySelector('.bug__live');

  var coarse = w.matchMedia('(hover: none), (pointer: coarse), (max-width: 760px)');
  var size = function () { return coarse.matches ? 44 : 56; };

  /* ---------- Speaking ---------- */
  var queue = [], cur = null, typeTimer = 0, holdTimer = 0, lastSpoke = 0;
  var setLook = function (look) { root.setAttribute('data-look', look || 'happy'); };
  var say = function (key, prio, opts) {
    opts = opts || {};
    if (OF.bug && OF.bug.off) return;
    var line = pick(key, opts.recycle);
    if (!line) return;
    var item = { line: line, prio: prio || 1, polite: !!opts.polite };
    // A newer line replaces an older one of the same or lower priority, so
    // Bug always talks about what is on screen now. opts.after waits instead.
    if (cur && !opts.after && item.prio > 1 && item.prio >= cur.prio) { queue = [item]; finish(true); return; }
    if (cur || queue.length) {
      if (item.prio < 2) return; // idle tips never wait in line
      queue.push(item); queue.sort(function (a, b) { return b.prio - a.prio; });
      queue.length = Math.min(queue.length, 2);
      return;
    }
    start(item);
  };
  /* ---------- Voice ----------
     When sound is on, Bug says each line out loud. Every line is recorded as
     /assets/audio/bug/<key>-<n>.mp3 (Microsoft "Connor" neural voice), and a
     file is only downloaded when Bug says that line. To re-record after editing
     a line, delete its mp3 and run the recording script again. */
  var audio = new Audio(), voiceToken = 0, needGesture = false, pace = 52;
  audio.preload = 'auto';
  var soundIsOn = function () { var b = d.querySelector('[data-sound]'); return !!b && b.getAttribute('aria-pressed') === 'true'; };
  var voiceOn = function () { return soundIsOn() && !d.hidden; };
  var speak = function (item, done) {
    var token = ++voiceToken, len = item.line.text.length;
    var stops = (item.line.text.match(/[.,!?]/g) || []).length;
    var end = function (ok) { if (token !== voiceToken) return; voiceToken++; done(ok); };
    audio.onended = function () { end(true); };
    audio.onerror = function () { end(false); };
    // Typing keeps pace with the recording once its length is known
    audio.onloadedmetadata = function () {
      if (token === voiceToken && isFinite(audio.duration)) pace = Math.max(28, Math.min(95, audio.duration * 1000 * 0.9 / (len + 3 * stops)));
    };
    pace = 52;
    audio.src = item.line.src;
    audio.currentTime = 0;
    var p = audio.play();
    if (p && p.catch) p.catch(function (e) {
      // Autoplay rules: audio needs one click or key press on the page first
      if (e && e.name === 'NotAllowedError') needGesture = true;
      end(false);
    });
    setTimeout(function () { end(true); }, 4000 + len * 110); // never wait forever
  };
  var hush = function () { voiceToken++; try { audio.pause(); } catch (e) {} };
  // A line that could not be played before the first gesture is played on it
  var retry = function () {
    if (!needGesture) return;
    needGesture = false;
    if (cur && voiceOn()) speak(cur, function () {});
  };
  w.addEventListener('pointerdown', retry, true);
  w.addEventListener('keydown', retry, true);

  var start = function (item) {
    cur = item; lastSpoke = Date.now();
    setLook(item.line.look);
    root.classList.add('is-talking');
    bubble.classList.add('is-shown');
    bubble.classList.toggle('has-hear', !soundIsOn());
    var t = item.line.text, i = 0, typed = false, talked = true;
    if (item.polite) live.textContent = t;
    clearTimeout(typeTimer); clearTimeout(holdTimer);
    var hold = function () {
      if (!typed || !talked) return;
      root.classList.remove('is-talking');
      holdTimer = setTimeout(function () { finish(false); }, talking ? 1400 : Math.max(3200, t.length * 48));
    };
    var talking = voiceOn();
    if (talking) {
      talked = false;
      speak(item, function () { talked = true; hold(); });
    }
    if (RM) { textEl.textContent = t; typed = true; hold(); return; }
    textEl.textContent = '';
    var step = function () {
      i = Math.min(t.length, i + 1);
      textEl.textContent = t.slice(0, i);
      // Typing keeps pace with the voice; without it, Bug chirps instead
      if (!talking && i % 2 === 0 && /\w/.test(t.charAt(i - 1))) OF.sfx && OF.sfx('chirp');
      if (i < t.length) typeTimer = setTimeout(step, /[.,!?]/.test(t.charAt(i - 1)) ? (talking ? pace * 4 : 160) : (talking ? pace : 31));
      else { typed = true; hold(); }
    };
    step();
  };
  var finish = function (fast) {
    clearTimeout(typeTimer); clearTimeout(holdTimer);
    hush();
    root.classList.remove('is-talking');
    bubble.classList.remove('is-shown');
    cur = null;
    if (queue.length) setTimeout(function () { if (!cur && queue.length) start(queue.shift()); }, fast ? 180 : 650);
    else setTimeout(function () { if (!cur) setLook('happy'); }, 400);
  };

  // "Hear me": turns the site's sound on, which also gives Bug its voice
  bubble.querySelector('.bug__hear').addEventListener('click', function () {
    var sb = d.querySelector('[data-sound]');
    if (sb && !soundIsOn()) sb.click();
  });
  d.addEventListener('of:sound', function (e) { if (!(e.detail && e.detail.on)) hush(); });
  d.addEventListener('visibilitychange', function () { if (d.hidden) hush(); });

  /* ---------- Seats ----------
     [data-bug-seat] elements: Bug glides beside the seat's heading while it is
     on screen, otherwise it docks in the bottom-left corner. */
  var seats = [].slice.call(d.querySelectorAll('[data-bug-seat]')).map(function (el) {
    return { el: el, key: el.getAttribute('data-bug-seat'), anchor: el.querySelector('h2') || el, sec: el.closest('section, footer') || el, spoken: false };
  });
  var footerEl = d.querySelector('.site-footer');
  if (footerEl && d.querySelector('.home-main')) seats.push({ el: footerEl, key: 'footer', anchor: null, sec: footerEl, spoken: false, dock: true });

  var px = 24, py = w.innerHeight - 90, tx = px, ty = py, raf = 0, side = 'right', active = null, activeSince = 0, seatTimer = 0;
  var rng = d.createRange();
  var dockPos = function () { return { x: 20, y: w.innerHeight - size() - 20, side: 'up' }; };
  var target = function () {
    if (coarse.matches || !active || !active.anchor) return dockPos();
    // Measure the text itself, not its (often full-width) box
    rng.selectNodeContents(active.anchor);
    var r = rng.getBoundingClientRect();
    if (!r.width || r.top < 70 || r.bottom > w.innerHeight - 60) return dockPos();
    var x = r.right + 22, y = r.top + r.height / 2 - size() / 2;
    var s = x + size() + 320 > w.innerWidth ? 'left' : 'right';
    return { x: Math.min(x, w.innerWidth - size() - 12), y: y, side: s };
  };
  var place = function () {
    raf = 0;
    var t = target();
    tx = t.x; ty = t.y;
    var k = RM ? 1 : 0.14;
    px += (tx - px) * k; py += (ty - py) * k;
    if (t.side !== side) { side = t.side; root.setAttribute('data-side', side); }
    root.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0)';
    if (Math.abs(tx - px) > 0.4 || Math.abs(ty - py) > 0.4) raf = requestAnimationFrame(place);
  };
  var kick = function () { if (!raf) raf = requestAnimationFrame(place); };

  var pickSeat = function () {
    var mid = w.innerHeight * 0.58, best = null;
    seats.forEach(function (s) {
      var r = s.sec.getBoundingClientRect();
      if (s.dock ? r.top < w.innerHeight - 40 : (r.top < mid && r.bottom > w.innerHeight * 0.25)) best = s;
    });
    if (best !== active) {
      active = best; activeSince = Date.now();
      clearTimeout(seatTimer);
      // Only speak once the visitor settles on a section
      if (active && !active.spoken && started) seatTimer = setTimeout(function () {
        if (active && !active.spoken) { active.spoken = true; say(active.key, 2); }
      }, 550);
    }
    kick();
  };
  var started = false;
  if (OF.lenis) OF.lenis.on('scroll', pickSeat); else w.addEventListener('scroll', pickSeat, { passive: true });
  w.addEventListener('resize', pickSeat);

  /* ---------- Eyes follow the pointer, and blink ---------- */
  var eyeRaf = 0, ex = 0, ey = 0;
  w.addEventListener('pointermove', function (e) {
    if (RM || coarse.matches) return;
    var r = btn.getBoundingClientRect();
    var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    var m = Math.hypot(dx, dy) || 1, f = Math.min(1, m / 300);
    ex = dx / m * 5 * f; ey = dy / m * 4 * f;
    if (!eyeRaf) eyeRaf = requestAnimationFrame(function () {
      eyeRaf = 0; face.style.transform = 'translate(' + ex.toFixed(2) + 'px,' + ey.toFixed(2) + 'px)';
    });
  }, { passive: true });
  var blink = function () {
    if (!RM && !d.hidden) { root.classList.add('is-blink'); setTimeout(function () { root.classList.remove('is-blink'); }, 140); }
    setTimeout(blink, 3000 + Math.random() * 3000);
  };

  /* ---------- Clicking Bug ---------- */
  var pokes = [];
  btn.addEventListener('click', function () {
    var now = Date.now();
    pokes = pokes.filter(function (t) { return now - t < 4000; }); pokes.push(now);
    if (!RM) { root.classList.remove('is-poke'); void root.offsetWidth; root.classList.add('is-poke'); }
    if (pokes.length >= 5) { pokes = []; say('poked', 4, { recycle: true, polite: true }); return; }
    if (cur) { finish(true); }
    say('facts', 3, { recycle: true, polite: true });
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur) { queue = []; finish(true); } });

  /* ---------- Reactions ---------- */
  var on = function (name, fn) { d.addEventListener(name, fn); };
  on('of:lights', function (e) { say(e.detail && e.detail.on ? 'lightsOff' : 'lightsOn', 3, { recycle: true }); });
  on('of:blueprint', function (e) { say(e.detail && e.detail.on ? 'bpOn' : 'bpOff', 3, { recycle: true }); });
  on('of:sound', function (e) { say(e.detail && e.detail.on ? 'soundOn' : 'soundOff', 3, { recycle: true }); });
  on('of:copy', function () { say('copied', 3, { recycle: true }); });
  on('of:call-open', function () { say('callOpen', 3, { recycle: true }); });
  on('of:call-dodge', function () { say('callDodge', 3, { recycle: true }); });
  on('of:call-answer', function () { say('callAnswer', 4, { recycle: true }); });
  var lastThrow = 0;
  on('of:pit-throw', function () { var n = Date.now(); if (n - lastThrow < 8000) return; lastThrow = n; say('thrown', 3); });
  var filled = false;
  on('of:fill', function () { if (filled) return; filled = true; setTimeout(function () { say('fill', 2); }, 200); });

  // Project rows (desktop hover)
  var rowTimer = 0, rowSaid = {};
  d.querySelectorAll('.work-row[data-project]').forEach(function (row) {
    var p = row.getAttribute('data-project');
    row.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(rowTimer);
      rowTimer = setTimeout(function () { if (!rowSaid[p]) { rowSaid[p] = true; say(p, 3); } }, 380);
    });
    row.addEventListener('pointerleave', function () { clearTimeout(rowTimer); });
  });

  // The 3D laptop on case pages
  var laptopHero = d.querySelector('[data-laptop]');
  if (laptopHero && 'IntersectionObserver' in w) {
    var lio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting || !started || !laptopHero.classList.contains('has-laptop')) return;
        lio.disconnect(); setTimeout(function () { say('laptop', 2); }, 5500);
      });
    }, { threshold: 0.5 });
    lio.observe(laptopHero);
  }

  // Idle tips
  var lastInput = Date.now();
  ['pointermove', 'keydown', 'wheel', 'touchstart'].forEach(function (n) { w.addEventListener(n, function () { lastInput = Date.now(); }, { passive: true }); });
  setInterval(function () {
    if (!started || cur || d.hidden) return;
    var n = Date.now();
    if (n - lastInput > 25000 && n - lastSpoke > 25000) { lastInput = n; say('idle', 1); }
  }, 2000);

  // Leaving the tab and coming back
  var hiddenAt = 0;
  d.addEventListener('visibilitychange', function () {
    if (d.hidden) { hiddenAt = Date.now(); return; }
    if (started && hiddenAt && Date.now() - hiddenAt > 8000) setTimeout(function () { say('returned', 2); }, 600);
  });

  /* ---------- Show and hide (footer toggle) ---------- */
  OF.bug = {
    off: false,
    hide: function () {
      var api = this;
      queue = []; if (cur) finish(true);
      say('bye', 5, { recycle: true });
      api.off = true;
      setTimeout(function () { root.classList.add('is-gone'); }, RM ? 1200 : 2600);
    },
    show: function () {
      this.off = false;
      root.classList.remove('is-gone');
      say('hi', 5, { recycle: true });
    }
  };

  /* ---------- Arrival ---------- */
  var arrive = function () {
    started = true;
    root.classList.add('is-in');
    pickSeat();
    px = target().x; py = target().y + (RM ? 0 : 30); kick();
    blink();
    var caseKey = d.querySelector('main') && d.querySelector('main').getAttribute('data-bug-hello');
    var heroSeat = seats.filter(function (s) { return s.key === 'hero'; })[0];
    setTimeout(function () {
      if (caseKey) { say('case-' + caseKey, 2, { recycle: true }); }
      else {
        if (heroSeat) heroSeat.spoken = true;
        var seen = lstore('of-bug-seen');
        lstore('of-bug-seen', '1');
        if (seen && !store('of-bug-greeted')) say('back', 2, { recycle: true });
        else if (!store('of-bug-greeted')) { say('hello', 2, { recycle: true }); say('omar', 2, { recycle: true, after: true }); }
        store('of-bug-greeted', '1');
        if (active && active !== heroSeat && !active.spoken) { active.spoken = true; say(active.key, 2); }
      }
      var hr = new Date().getHours();
      if (hr < 5 && !store('of-bug-late')) { store('of-bug-late', '1'); setTimeout(function () { say('late', 2); }, 9000); }
    }, RM ? 200 : 700);
  };
  if (OF.bugWasOff) { OF.bug.off = false; arrive(); OF.bug.show(); }
  else arrive();
})(window, document);

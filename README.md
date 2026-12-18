# Omar Farouk, portfolio

Plain HTML, CSS and JavaScript. GSAP (with ScrollTrigger) and Lenis are vendored in `assets/vendor`. Fonts are self-hosted in `assets/fonts`. There is no build step, except the 3D laptop bundle (see below).

## Run locally

```
node .claude/serve.js
```

Then open http://localhost:5173. The small server mirrors Vercel's clean URLs (`/work/loqma` serves `work/loqma.html`) and the 404 page.

## Structure

- `index.html`: hero, work, about, experience, contact
- `work/*.html`: the three case studies (Overview, Problem, Build, Demo)
- `404.html`
- `assets/css`: `tokens.css` (colors, fonts, easing), `base.css`, `components.css` (pill, cursor, intro, transitions), `home.css`, `case.css`
- `assets/js`: `site.js` (shared parts, smooth scroll, pill, cursor, page transitions), `home.js`, `case.js` (gallery, expanded view, video slot), `config.js`
- `assets/img/projects/<project>/`: WebP images at two sizes each

## Loqma demo recording

Set one value in `assets/js/config.js`:

```js
loqmaVideo: 'https://www.youtube.com/watch?v=...'   // or '/assets/video/loqma-demo.mp4'
```

Empty means the Demo chapter shows the gallery only.

## Deploy

Vercel, static. `vercel.json` sets clean URLs and cache headers. Vercel Web Analytics (cookie-free) loads only on `*.vercel.app`. Enable it in the Vercel project settings. The live address is https://omar-farouk.vercel.app. It is written into each page head (`og:url`, `og:image`, `twitter:image`, `canonical`), `sitemap.xml` and `robots.txt`; if the address changes, replace it in all of those. For a custom domain, also update the hostname check at the end of `assets/js/site.js`.

## Preloader

The cinematic counter preloader lives in `assets/js/site.js` (look for "Preloader") with its styles in `assets/css/components.css`. Its name, footer lines, flash images and the kinetic welcome copy that plays after the name are set at the top of that block. Visitors can skip with Esc, a click or the Skip intro button.

How often it plays is set by `M` in the inline script in each page head: `always` (every direct visit or reload, the default), `session` (once per visit) or `once` (once ever per browser). Change it in `index.html`, `404.html` and the three pages in `work/`. It never plays on clicks between pages or with reduced motion.

## Page transitions

Native cross-document View Transitions (Chrome, Edge, Safari 18.2+; Firefox gets a JS curtain). Four types, styled in `assets/css/components.css` under "View transitions":

- `zoom-in` home to project: the cover card (or the row) zooms into the case hero and the title flies into place while home recedes.
- `zoom-out` project to home, including Back: the reverse, into that project's work row.
- `push` / `push-back` project to project: a horizontal slide by direction.

The outgoing page picks the type in `pageswap` (`assets/js/site.js`); the incoming side is named by the inline `pagereveal` script in each page head, so that script is the same in `index.html`, `404.html` and the three `work/` pages. Other links keep the default curtain. Reduced motion turns them off.

## Skills pit

The grouped list in the Skills section of `index.html` is the content. With motion allowed, `assets/vendor/matter.min.js` and `assets/js/pit.js` load when the section is about a screen away and turn the list into draggable pills. Edit skills in the list; a `data-used` attribute sets the "Used in" tooltip.

## 3D laptop on case pages

Each case hero lists its screenshots in `data-laptop` (comma-separated). After the page loads, `assets/js/case.js` loads `assets/js/laptop.js`: a Three.js laptop that opens, tilts with the cursor, cycles those screenshots and scrolls to the Demo chapter on click. Without WebGL the flat hero art stays; with reduced motion it renders one still frame.

`assets/js/laptop.js` is built from `src/laptop.js`, and is the site's only build step:

```
npm install
npm run build:laptop
```

Commit the rebuilt `assets/js/laptop.js`; Vercel serves it as is (`src/` and `node_modules/` are not deployed).

## Lights off and contact touches

- Lights off: the footer button or the `L` key darkens the page down to a flashlight at the cursor. It stays on across pages for the visit (sessionStorage `of-lights`). Code in `assets/js/site.js` ("Lights off"), styles in `components.css`.
- "Let's talk." letters lean toward the cursor (a tap pushes them on touch), and the email button fills from where the cursor enters. Code in `assets/js/home.js`.

## Blueprint mode

Hold `D` to see the page as a wireframe: a 12-column grid, rulers, every section, heading, image and button outlined with its real size and font, and a devtools-style box model under the cursor. Double-tap `D` (or the footer "Blueprint" button) keeps it on; `D` or Esc turns it off. The drawing lives in `assets/js/blueprint.js`, which loads on first use.

## Sounds

Off by default. The footer "Sound off" button turns them on, and the choice is remembered (localStorage `of-sound`). `assets/js/sound.js` loads only then and synthesizes everything with Web Audio: hover ticks, clicks, a whoosh on page changes, switch clicks, a hum in Blueprint mode, taps when skill pills collide and a pop when the email is copied. Call `OF.sfx(name)` from any script; it does nothing while sound is off. Browsers only start audio after a click or key press, so on a new page sounds begin with the first interaction.

## Bug, the talking sidekick

`assets/js/bug.js` loads after the intro. It glides beside each section heading (marked `data-bug-seat`) and types a short line, and it reacts to project hovers, thrown skills, lights, blueprint, sound and copying the email. Clicking it gives a random fact. Case pages read their opener from `data-bug-hello` on `<main>`. All the lines live at the top of `bug.js`; each one is said at most once per visit. The footer "Bug" button turns it off, and the choice is remembered on that device. When sound is on, Bug says each line out loud: every line is recorded as `assets/audio/bug/<key>-<n>.mp3` in Microsoft's "Connor" voice, and a file only downloads when Bug says it. After editing a line, delete its mp3 and run `npm run record:bug` (needs `npm i -D msedge-tts`). With sound off, a "Hear me" button in the bubble turns it on.

## Incoming call

In Contact, Omar's photo rings. Clicking it opens a call card: **Answer** opens a WhatsApp chat (with a ready message), and **Decline** runs away from the mouse until it gives up (on touch and keyboard it asks once instead). The number lives in `assets/js/config.js` as `whatsapp: { cc, n }`, each part written backwards so it never sits in the page as plain text; `assets/js/call.js` (loaded when Contact comes near) puts it together on click. Empty `n` hides the call.

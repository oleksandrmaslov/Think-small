# Think Small longread: build conventions

Static site, no bundler. `python3 build.py` concatenates `src/head.html` + `src/sections/NN-*.html` (filename order = page order) + `src/tail.html` into `index.html`, and links every `css/*.css` and `js/sections/*.js`.

## One chapter = up to four things, all prefixed with the same NN
- `src/sections/NN-name.html`: one or more top-level `<section ... data-section="name">` elements (plus `<template>`s for poster copy).
- `css/NN-name.css`: styles, every selector scoped under the section's class. Do not edit `css/00-base.css`.
- `js/sections/NN-name.js`: plain script (not a module). `TS.section('name', (el) => {...})` for scroll motion, and `TS.carZone(order, fn)` at top level for the 3D Beetle. Do not edit `js/main.js` or `js/scene3d.js`; if you need a core change, describe it in your final report.
- `img/NN-*.png|jpg`: images.

Page order: 00 hero, 01 preface, 02 horizon, 03 war, 04 alien, 05 bold, 06 boom, 07 nobody, 08 lemon, 09 rumors, 10 generation, 11 epilogue, 12 finale, 13 footer.

## Units and layout
- `--u` = one px of the 1440 design frame. Everything is sized in `calc(N*var(--u))`. Colours: `--paper #dbdee0`, `--blue #bac3c9`, `--ink #2d2d2d`, `--pale #ebeff3`.
- Grid: 8 columns, 20u side margins, no gutter: column lines at x = 20, 195, 370, 545, 720, 895, 1070, 1245, 1420. Snap text and images to them.
- `.abs` + `style="--x:..;--y:..;--w:.."` positions in design px inside a positioned parent.
- `.flow` + `style="--h:N"`: a normally scrolling block N design px tall. `.scene` + inner `.stage` (800u tall, vertically centred): a 100vh screen meant to be pinned.
- Type: `.t20 .t32 .t47 .t59 .t80 .t101 .t160 .t295`, `.med` (fake medium), `<em>` italic. Giant condensed word: `<div class="giant" data-fit="W,H" style="--x:..;--y:.."><span class="giant__in">СЛОВО</span></div>` (fitted to W x H design px, split into masked `.ch` letters by main.js; set its colour in your css).

## Generic motion you get for free (main.js `generic`)
- `.stair` with `.line > i` children: lines rise from masks; `.line.punch` and `.late` spans arrive late and slanted.
- `figure.reveal-img.ph` (`--h`, optional `data-speed="-.2"` parallax) with an `<img>`: clip reveal.
- `.fade`, `.label`: fade up. `.words`: paragraph inks in word by word on scroll. `.whisper`: fade in.
- Poster viewer: `<button class="abs poster-thumb" data-title data-year data-full="img/big.png" data-copy="#tplId">` with `.poster-thumb__img > img` and `.poster-thumb__cap`.
- `TS`: `$ $$ u() reduce chars(el, masked) splitWords(p) lenis car`. Use gsap + ScrollTrigger (scrub pins like `bold` in main.js). Respect `TS.reduce` where cheap.

## The 3D Beetle (it is the lead actor, use it everywhere)
One fixed full-screen halftone canvas. `TS.carZone(order, (c) => pose | null)` is called every frame; `c = { st, lerp, smooth, clamp01, through(rect), FRONT, vw, vh, u }`. Return `{ x, y, w, yaw, pitch?, roll?, reveal?, ink?, weight }`: x,y = car centre in viewport px, w = car length in px, yaw 0 = side view nose right, `c.FRONT` = facing the reader, FRONT+PI = rear, `reveal` 0..1 dot size, `ink: 1` = light dots for dark backgrounds, `weight` 0..1 how much this zone overrides everything registered before it (lower `order`). Use `order = NN*100 + k`. Query your DOM elements inside the function or lazily (scripts run before `load`, DOM is already parsed, so top-level `document.querySelector` works). Return `null` or weight 0 when your section is far away, and fade weight in and out smoothly (see zones 410 to 700 in `js/scene3d.js`). Wheels spin from x movement automatically. A zone's weight must return to 0 after your section, unless you hand over on purpose.

## Testing (stills, headless Chrome)
Use your own port, prefix and output page so parallel workers do not collide:
`ONLY=02,03 OUT=index-a.html /home/user/scripts/run.sh 8201 a ".horizon+0" ".horizon+900" 5200`
(ONLY builds just those sections plus the hero; stops are page px or `selector+offset`; shots go to `/home/user/shots/<prefix>NN.png`, contact sheets `<prefix>-sheetN.png`; Read the sheets.) Console errors are printed. Do not write `index.html` itself.

## Source material
- Figma text dump with y|x|width|size|text is in the lead session's context. Figma reference renders at half size: `/home/user/figma-ref/sheet00..04.png`, `full.png` (720 x 19116, so design y / 2).
- Figma images: find node ids with a read-only `use_figma` (file `HnBNcBV6ZW4Y5TEPx2OX6Q`, frame `3864:42`, session `9df6de74-fc13-49fb-a716-47e1a177918f`), export with `get_screenshot` `enableBase64Response:true, contentsOnly:true`, which saves a PNG under `/tmp/claude-tool-results/`; copy it to `img/NN-name.png`. No web images are reachable. Empty placeholders: design a typographic or 3D-Beetle composition instead of a grey box.
- The Figma layout is a starting point, not a rule: Alex wants it bolder. Keep the text content and reading order exactly.

## Languages
`index.html` is Russian; `python3 build.py` also writes `en.html` and `de.html`. Every Russian text node and attribute (alt, aria-label, data-title, data-year, title, content) must have an entry in `i18n/strings.json` under `"html"` (key = the Russian text with whitespace collapsed), or the build stops and names it. Strings set from scripts go through `TS.t('русский текст')` and live under `"js"`. CSS `content:` text needs `:lang(en)` / `:lang(de)` rules (see `css/92-lang.css`). DAMN has no Ä, Ö, Ü: avoid them in giant words and menu chapter names.

/* Think Small longread — core toolkit.
   Sections register themselves with TS.section(name, init) from js/sections/NN-name.js;
   init(el) runs once, in page order, after fonts are ready. See CONVENTIONS.md. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const u = () => window.innerWidth / 1440; // one design pixel of the 1440 frame, in CSS px
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  gsap.registerPlugin(ScrollTrigger);

  /* split an element's text into .ch spans (masked = each wrapped in an overflow:hidden .chm) */
  const chars = (el, masked) => {
    const text = el.textContent;
    el.textContent = '';
    el.setAttribute('aria-label', text);
    return [...text].map((c) => {
      const ch = document.createElement('span');
      ch.className = 'ch';
      ch.textContent = c;
      if (masked) {
        const m = document.createElement('span');
        m.className = 'chm';
        m.appendChild(ch);
        el.appendChild(m);
      } else el.appendChild(ch);
      return ch;
    });
  };

  /* split a paragraph into .w word spans, keeping inline images; returns words and images in order */
  const splitWords = (p) => {
    const items = [];
    [...p.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part.trim()) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span');
          w.className = 'w'; w.textContent = part;
          frag.appendChild(w); items.push(w);
        });
        p.replaceChild(frag, n);
      } else items.push(n);
    });
    return items;
  };

  const sections = {};
  const carZones = [];
  /* state shared with the 3D Beetle (js/scene3d.js reads it every frame) */
  const car = { intro: reduce ? 1 : 0, heroP: 0, boldP: reduce ? 1 : 0, reduce };
  const TS = window.TS = {
    $, $$, u, reduce, chars, splitWords, car, carZones, lenis: null,
    section: (name, init) => { sections[name] = init; },
    /* register a pose for the 3D Beetle; see CONVENTIONS.md */
    lang: window.TS_LANG || 'ru',
    t: (s) => (window.TS_DICT && window.TS_DICT[s]) || s,
    carZone: (order, fn) => { carZones.push({ order, fn }); carZones.sort((a, b) => a.order - b.order); },
  };

  /* ---------- giant words fitted to their Figma boxes (data-fit="width,capHeight" in design px) ---------- */
  $$('.giant__in').forEach((el) => chars(el, true));
  const fitGiants = () => $$('.giant').forEach((g) => {
    const inner = $('.giant__in', g);
    const [w, h] = g.dataset.fit.split(',').map(Number);
    inner.style.setProperty('--sx', (w * u()) / inner.offsetWidth);
    inner.style.setProperty('--sy', (h * u()) / inner.offsetHeight);
  });

  $$('.words').forEach((p) => { p._items = splitWords(p); });

  /* ---------- poster viewer: any button.poster-thumb opens it ----------
     data-title, data-year, optional data-full (large image url), optional data-copy="#templateId" */
  const viewer = $('.viewer');
  const openViewer = (thumb) => {
    const poster = $('.viewer__poster');
    const timg = $('img', thumb);
    poster.src = thumb.dataset.full || timg.getAttribute('src');
    poster.alt = timg.alt;
    $('.viewer__title').textContent = thumb.dataset.title || '';
    $('.viewer__year').textContent = thumb.dataset.year || '';
    const tpl = thumb.dataset.copy && $(thumb.dataset.copy);
    $('.viewer__copy').innerHTML = tpl ? tpl.innerHTML : '';
    viewer.hidden = false;
    TS.lenis && TS.lenis.stop();
    const run = () => {
      const from = timg.getBoundingClientRect();
      const to = poster.getBoundingClientRect();
      gsap.fromTo('.viewer__bg', { opacity: 0 }, { opacity: 1, duration: .6 });
      gsap.fromTo(poster, { x: from.left - to.left, y: from.top - to.top, scaleX: from.width / to.width, scaleY: from.height / to.height },
        { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: reduce ? 0 : 1.1, ease: 'expo.inOut' });
      gsap.fromTo(['.viewer__head p', '.viewer__close', '.viewer__copy p'], { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .9, ease: 'expo.out', stagger: .07, delay: .55 });
    };
    if (poster.complete && poster.naturalWidth) run(); else poster.addEventListener('load', run, { once: true });
  };
  const closeViewer = () => {
    if (viewer.hidden) return;
    gsap.to(viewer, { opacity: 0, duration: .4, onComplete: () => { viewer.hidden = true; viewer.style.opacity = ''; $('.viewer__scroll').scrollTop = 0; TS.lenis && TS.lenis.start(); } });
  };
  $$('button.poster-thumb').forEach((b) => b.addEventListener('click', () => openViewer(b)));
  $('.viewer__close').addEventListener('click', closeViewer);
  $('.viewer__bg').addEventListener('click', closeViewer);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeViewer();
    if (e.key === 'g' || e.key === 'G' || e.key === 'п' || e.key === 'П') document.body.classList.toggle('show-grid');
  });

  /* ---------- generic motion, applied to every [data-section] ---------- */
  const generic = (root) => {
    // staircase headlines: lines rise out of masks; .punch lines and .late words arrive late and slanted
    $$('.stair', root).forEach((stair) => {
      const lines = $$('.line', stair);
      const tl = gsap.timeline({ scrollTrigger: { trigger: lines[0], start: 'top 82%' } });
      lines.forEach((line, i) => {
        const inner = $('i', line);
        const at = i * .1;
        if (line.classList.contains('punch')) tl.from(inner, { yPercent: 115, skewX: -28, xPercent: -18, duration: 1.3, ease: 'expo.out' }, at + .35);
        else tl.from(inner, { yPercent: 115, duration: 1.2, ease: 'expo.out' }, at);
        const late = $('.late', line);
        if (late) tl.from(late, { yPercent: 120, skewX: -28, duration: 1.2, ease: 'expo.out' }, at + .45);
      });
    });
    // images: printed sheets sliding out, with parallax (data-speed)
    $$('.reveal-img', root).forEach((fig) => {
      gsap.fromTo(fig, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: fig, start: 'top 88%' } });
      gsap.fromTo($('img', fig), { scale: 1.35 }, { scale: 1, duration: 1.9, ease: 'expo.out', scrollTrigger: { trigger: fig, start: 'top 88%' } });
      gsap.to(fig, { y: () => parseFloat(fig.dataset.speed || 0) * 500 * u(), ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('.fade, .label', root).forEach((el) => gsap.from(el, { opacity: 0, y: 24, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
    // paragraphs that ink in word by word as you read
    $$('.words', root).forEach((p) => ScrollTrigger.create({
      trigger: p, start: 'top 78%', end: 'bottom 48%',
      onUpdate: (self) => { const n = Math.round(self.progress * p._items.length); p._items.forEach((w, i) => w.classList.toggle('on', i < n)); },
    }));
    $$('.whisper', root).forEach((w) => gsap.fromTo(w, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: w, start: 'top 80%' } }));
  };

  /* ---------- sections built in the first prototype ---------- */
  TS.section('hero', () => {
    const think = chars($('.hero__think'));
    gsap.set('.hero__think', { overflow: 'hidden' });
    const kafer = $$('.giant--kafer .ch');
    const year = { v: 1938 };
    const count = $('.loader__count span');
    TS.lenis.stop();
    window.scrollTo(0, 0);
    gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => TS.lenis.start() })
      .from(kafer, { yPercent: 102, duration: 1.6, stagger: .09 }, .1)
      .from(count, { yPercent: 110, duration: 1 }, .2)
      .from('.loader__quote', { opacity: 0, y: 30, duration: 1 }, .4)
      .to(year, { v: 1959, duration: 2.3, ease: 'power2.inOut', onUpdate: () => { count.textContent = Math.round(year.v); } }, .5)
      .to(count, { yPercent: -110, duration: .9, ease: 'expo.in' }, 2.9)
      .to('.loader__quote', { opacity: 0, y: -20, duration: .6, ease: 'power2.in' }, 3)
      .addLabel('go', 3.7)
      .to(car, { intro: 1, duration: 2.6, ease: 'power3.out' }, 'go')
      .from(think, { yPercent: 110, duration: 1.3, stagger: .05 }, 'go+=.05')
      .from('.hero__small', { opacity: 0, xPercent: -40, duration: 1.1 }, 'go+=.6')
      .from(['.hero__meta span', '.hero__hint'], { opacity: 0, y: 20, duration: 1, stagger: .08 }, 'go+=.6')
      .set('.hero__think', { overflow: 'visible' })
      .set(['.loader__count', '.loader__quote'], { display: 'none' });

    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=130%', pin: true, scrub: 1, onUpdate: (s) => { car.heroP = s.progress; } } })
      .to(kafer, { yPercent: (i) => (i % 2 ? 102 : -102), stagger: .05, duration: .7, ease: 'power2.in' }, 0)
      .to('.hero__think', { scale: 80 / 295, duration: .8, ease: 'power2.inOut' }, .05)
      .to('.hero__small', { x: () => -500 * u(), y: () => 71 * u(), duration: .6, ease: 'power3.inOut' }, .3)
      .to(['.hero__meta span', '.hero__hint'], { opacity: 0, duration: .25 }, 0)
      .to({}, { duration: .15 });
  });

  TS.section('bold', () => {
    const smelo = $$('.giant--smelo .ch');
    gsap.set('.bold__think', { scale: 3.05, x: () => -351 * u() });
    const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: () => { car.boldP = tl.progress(); }, scrollTrigger: { trigger: '.bold', start: 'top top', end: '+=230%', pin: true, scrub: 1, invalidateOnRefresh: true } });
    tl.to('.bold__disc', { yPercent: -60, duration: 1.1, ease: 'power1.out' }, 0)
      .to('.bold__think', { scale: 1, x: 0, duration: 1.2, ease: 'power3.inOut' }, 0)
      .from(smelo, { yPercent: 102, duration: .9, stagger: .08, ease: 'power3.out' }, .25)
      .from('.bold__modest', { xPercent: 55, skewX: -30, opacity: 0, duration: .5, ease: 'power3.out' }, 1.2)
      .from('.bold__sub', { opacity: 0, y: () => 40 * u(), duration: .35 }, 1.6)
      .from('.bold .poster-thumb__img', { clipPath: 'inset(100% 0% 0% 0%)', duration: .45, ease: 'power2.out' }, 1.6)
      .from('.bold .poster-thumb__cap', { opacity: 0, duration: .2 }, 1.95)
      .to({}, { duration: .5 });
  });

  TS.section('nobody', () => {
    const nikto = chars($('.nobody__word'));
    const off = [[-90, 14], [70, -9], [-50, 7], [110, -12], [-70, 10]];
    gsap.timeline({ scrollTrigger: { trigger: '.nobody', start: 'top 75%', end: 'top 5%', scrub: 1 } })
      .from(nikto, { y: (i) => off[i][0] * u() * 2, rotate: (i) => off[i][1], ease: 'power2.out', stagger: .06 }, 0)
      .to(nikto[4], { rotate: 6, y: () => 10 * u(), transformOrigin: '0% 100%', ease: 'power2.in', duration: .25 }, '>-.05');
    gsap.from('.nobody__rest i', { yPercent: 115, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.nobody__rest', start: 'top 90%' } });
    gsap.fromTo('.nobody__bg img', { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.nobody', start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  const start = () => {
    fitGiants();
    window.addEventListener('resize', fitGiants);

    if (reduce) {
      $$('.words').forEach((p) => p._items.forEach((w) => w.classList.add('on')));
      gsap.set('.whisper', { opacity: 1 });
      gsap.set('.bold__disc', { yPercent: -60 });
      gsap.set(['.loader__count', '.loader__quote'], { display: 'none' });
      document.body.classList.add('reduced');
      return;
    }

    TS.lenis = new Lenis({ lerp: .09 });
    TS.lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => TS.lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);

    /* cursor: a "Смотреть" bubble over anything that opens the viewer.
       Hit-test on every pointer move and every scroll frame, so the bubble
       appears and disappears when the page moves under a still mouse, snaps to
       the pointer instead of flying in from where it was last shown, and turns
       light over dark sections. */
    const cur = $('.cursor');
    const cx = gsap.quickTo(cur, 'x', { duration: .35, ease: 'power3' });
    const cy = gsap.quickTo(cur, 'y', { duration: .35, ease: 'power3' });
    let px = -1, py = -1, over = null, queued = false;
    const ground = (el) => {
      for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
        const m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g);
        if (m && (m[3] === undefined || +m[3] > .5)) return (.3 * m[0] + .59 * m[1] + .11 * m[2]) / 255;
      }
      return 1;
    };
    const test = () => {
      queued = false;
      if (px < 0) return;
      const hit = document.elementFromPoint(px, py);
      const thumb = hit && hit.closest('button.poster-thumb');
      if (thumb === over) return;
      over = thumb;
      if (thumb) {
        cur.classList.toggle('cursor--light', ground(thumb.parentElement) < .35);
        if (gsap.getProperty(cur, 'scale') < .05) { gsap.set(cur, { x: px, y: py }); cx(px); cy(py); }
        gsap.to(cur, { scale: 1, duration: .5, ease: 'back.out(1.6)', overwrite: 'auto' });
      } else gsap.to(cur, { scale: 0, duration: .3, overwrite: 'auto' });
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(test); } };
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX; py = e.clientY; cx(px); cy(py); queue();
    }, { passive: true });
    document.addEventListener('pointerleave', () => { px = -1; over = null; gsap.to(cur, { scale: 0, duration: .3, overwrite: 'auto' }); });
    TS.lenis.on('scroll', queue);
    window.addEventListener('blur', () => { over = null; });
    document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('button.poster-thumb')) { over = null; gsap.to(cur, { scale: 0, duration: .3, overwrite: 'auto' }); } });

    /* giant words breathe with scroll speed */
    const stretch = $$('.giant').map((g) => gsap.quickTo(g, 'scaleY', { duration: .5, ease: 'power3' }));
    gsap.set('.giant', { transformOrigin: '50% 100%' });
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => { const v = Math.min(Math.abs(self.getVelocity()) / 4000, 1); stretch.forEach((s) => s(1 + v * .09)); } });

    /* every section, top to bottom: generic motion first, then its own init */
    $$('[data-section]').forEach((el) => {
      generic(el);
      const init = sections[el.dataset.section];
      if (init) { try { init(el); } catch (e) { console.error('section ' + el.dataset.section, e); } }
    });

    /* the reading beetle along the bottom edge */
    gsap.to('.runner', { x: () => window.innerWidth - 70 * u(), ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .6, invalidateOnRefresh: true } });

    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  };

  const fonts = () => (document.fonts ? Promise.all([document.fonts.load('400 100px Giant', 'СМЕЛО KAFER'), document.fonts.load('400 20px Text', 'Никто'), document.fonts.load('italic 400 20px Text', 'нелепо')]).catch(() => {}) : Promise.resolve());
  window.addEventListener('load', () => fonts().then(start));
})();

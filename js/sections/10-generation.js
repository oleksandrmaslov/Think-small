/* 10 Символ поколения */
(() => {
  const { $, $$, u, car } = TS;
  car.shapesP = TS.reduce ? 1 : 0;

  TS.section('shapes', (el) => {
    const letters = $$('.giant--shapes .ch', el);
    const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: () => { car.shapesP = tl.progress(); },
      scrollTrigger: { trigger: el, start: 'top top', end: '+=220%', pin: true, scrub: 1, invalidateOnRefresh: true } });
    tl.from(letters, { yPercent: 68, duration: .9, stagger: .06, ease: 'power3.out' }, 0)
      .from($$('.shapes__title .line i', el), { yPercent: 115, duration: .6, stagger: .12, ease: 'power3.out' }, .2)
      .from('.shapes__bottle', { clipPath: 'inset(0 0 100% 0)', duration: .62, ease: 'power3.inOut' }, .42)
      .fromTo($('.stage',el),{'--covered':'100%'},{'--covered':'0%',duration:.66,ease:'power3.inOut'},1.52)
      .from('.shapes__ring--a', { scale: .8, opacity: 0, duration: .6, ease: 'power2.out' }, .75)
      .from('.shapes__ring--b', { scale: 0, opacity: 0, duration: .9, ease: 'power2.out' }, 1.7)
      .to(letters, { opacity: .35, duration: .6 }, 1.7)
      .from($('.poster-thumb__img', el), { clipPath: 'inset(100% 0% 0% 0%)', duration: .5, ease: 'power2.out' }, 2.1)
      .from($('.poster-thumb__cap', el), { opacity: 0, duration: .2 }, 2.5)
      .to({}, { duration: .5 });
  });

  TS.section('herbie', (el) => {
    gsap.from('.herbie__helmets', { yPercent: 18, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.herbie__helmets', start: 'top 85%' } });
    gsap.to('.herbie__helmets', { y: () => -70 * u(), ease: 'none', scrollTrigger: { trigger: '.herbie__helmets', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.giant--53', { y: () => 160 * u() }, { y: () => -220 * u(), ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top -120%', scrub: true } });
    gsap.fromTo('.herbie__wide img', { yPercent: -13 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.herbie__wide', start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---- the Beetle ---- */
  const q = (s) => document.querySelector(s);
  const aIntro = q('[data-car="gen-intro"]'), elIntro = q('.gen--intro'), aShapes = q('[data-car="shapes"]'), elShapes = q('.shapes'),
    aPeople = q('[data-car="people"]'), elPeople = q('.gen--people'), elWide = q('.herbie__wide'), aSil = q('[data-car="silhouette"]');

  // beside the headline, light ink on the dark sheet
  TS.carZone(1000, (c) => {
    const s = elIntro.getBoundingClientRect();
    if (s.top > c.vh * 1.2 || elPeople.getBoundingClientRect().bottom < 0) return null;
    const a = aIntro.getBoundingClientRect();
    return { x: a.left, y: a.top, w: 330 * c.u, yaw: -0.5 - c.smooth(c.vh, -c.vh, s.top) * 0.6, pitch: 0.1, ink: 1,
      reveal: c.smooth(c.vh * 0.6, c.vh * 0.3, s.top), weight: c.smooth(c.vh * 0.95, c.vh * 0.6, s.top) };
  });
  // "Две формы": side view turns to the famous face, next to the bottle
  TS.carZone(1010, (c) => {
    const s = elShapes.getBoundingClientRect();
    if (s.top > c.vh * 1.2 || elPeople.getBoundingClientRect().bottom < 0) return null;
    const a = aShapes.getBoundingClientRect();
    const p = c.smooth(.46, .71, c.st.shapesP);
    return { x: a.left + c.lerp(-180, 0, p) * c.u, y: a.top + c.lerp(10, 0, p) * c.u, w: c.lerp(780, 1060, p) * c.u, yaw: c.lerp(-0.25, c.FRONT, p), pitch: 0.03, ink: 1, reveal: c.smooth(.47,.64,c.st.shapesP), weight: c.smooth(c.vh * 0.85, c.vh * 0.15, s.top) };
  });
  // hippies: a slow turntable between the photo and the text
  TS.carZone(1020, (c) => {
    const s = elPeople.getBoundingClientRect();
    if (s.top > c.vh * 1.2 || s.bottom < 0) return null;
    const a = aPeople.getBoundingClientRect();
    const t = c.clamp01((c.vh - s.top) / (c.vh + s.height));
    return { x: a.left, y: a.top, w: 440 * c.u, yaw: -0.8 - t * Math.PI * 2, pitch: 0.12, ink: 1,
      reveal: 1 - c.smooth(c.vh * 0.75, c.vh * 0.35, s.bottom), weight: c.smooth(c.vh * 0.9, c.vh * 0.3, s.top) };
  });
  // Herbie: races along the bottom edge of the film still
  TS.carZone(1030, (c) => {
    const r = elWide.getBoundingClientRect();
    if (r.top > c.vh * 1.3 || r.bottom < -c.vh * 0.6) return null;
    const t = c.through(r);
    return { x: c.lerp(-0.25 * c.vw, 1.3 * c.vw, c.smooth(0.12, 0.9, t)), y: r.bottom + 28 * c.u, w: 360 * c.u, yaw: -0.1, pitch: 0.02,
      weight: c.smooth(0.02, 0.1, t) * (1 - c.smooth(0.9, 0.98, t)) };
  });
  // the silhouette the whole world knows: huge, pure side view
  TS.carZone(1040, (c) => {
    const a = aSil.getBoundingClientRect();
    if (a.top > c.vh * 2 || a.top < -c.vh * 4) return null;
    const sp = c.clamp01((c.vh * 1.5 - a.top) / (c.vh * 1.5));
    return { x: a.left + c.lerp(-900, 0, c.smooth(0, 0.8, sp)) * c.u, y: a.top+a.height/2, w: 1270 * c.u, yaw: 0, pitch: 0, weight: c.smooth(0.02, 0.3, sp) };
  });
})();

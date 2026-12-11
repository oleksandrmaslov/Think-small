/* 06 Маркетинговый бум: the empty ad sheet, УСПЕХ, and the "small, but genius" transition */
(() => {
  const { $, $$, u } = TS;
  const P = { success: TS.reduce ? 1 : 0, small: TS.reduce ? 1 : 0 };

  TS.section('success', (el) => {
    const letters = $$('.giant--uspeh .ch', el);
    const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: () => { P.success = tl.progress(); }, scrollTrigger: { trigger: el, start: 'top top', end: '+=190%', pin: true, scrub: 1, invalidateOnRefresh: true } });
    tl.from(letters, { yPercent: 102, duration: .8, stagger: .07, ease: 'power3.out' }, 0)
      .from($$('.success__title .line i', el), { yPercent: 118, duration: .55, stagger: .16, ease: 'power3.out' }, .55)
      .from($('.success__card', el), { yPercent: 40, rotate: 9, opacity: 0, duration: .4, ease: 'power3.out' }, 1.25)
      .to(letters, { yPercent: (i) => (i % 2 ? 0 : 7), duration: .6 }, 1.4)
      .to({}, { duration: .25 });
  });

  TS.section('small', (el) => {
    const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: () => { P.small = tl.progress(); }, scrollTrigger: { trigger: el, start: 'top top', end: '+=220%', pin: true, scrub: 1, invalidateOnRefresh: true } });
    tl.from($$('.giant--ddb .ch', el), { yPercent: 102, duration: .7, stagger: .1, ease: 'power3.out' }, 0)
      .from($('.small__a i', el), { yPercent: 118, duration: .5, ease: 'power3.out' }, .1)
      .from($('.small__word', el), { opacity: 0, x: () => 200 * u(), skewX: -24, duration: .4, ease: 'power3.out' }, .45)
      .to($('.small__word', el), { scale: .3, duration: .9, ease: 'power3.inOut' }, .9)
      .from($('.small__no', el), { opacity: 0, x: () => -60 * u(), duration: .3, ease: 'power2.out' }, 1.75)
      .from($('.small__c i', el), { yPercent: 118, skewX: -28, xPercent: -14, duration: .55, ease: 'expo.out' }, 2.05)
      .to({}, { duration: .5 });
  });

  /* the car on the empty ad sheet: tiny, top left, like the 1959 page */
  const sheet = $('.boom__sheet');
  TS.carZone(610, (c) => {
    const r = sheet.getBoundingClientRect();
    if (r.top > c.vh * 1.3 || r.bottom < -c.vh) return null;
    const t = c.through(r);
    return { x: r.left + r.width * c.lerp(.3, .36, t), y: r.top + r.height * .3, w: 190 * c.u, yaw: -0.95 + t * .5, pitch: .14,
      reveal: c.smooth(c.vh * .95, c.vh * .6, r.top) * c.smooth(-r.height * .25, r.height * .1, r.top + r.height * .3),
      weight: c.smooth(c.vh * 1.25, c.vh * .95, r.top) };
  });

  /* УСПЕХ: enormous at first, it shrinks until the headline (and your house) look big next to it */
  const sc = $('.success'), scStage = $('.success .stage'), scA = $('[data-car="success"]');
  TS.carZone(620, (c) => {
    const s = sc.getBoundingClientRect();
    if (s.top > c.vh * 1.2 || s.bottom < -c.vh * 1.5) return null;
    const st = scStage.getBoundingClientRect(), a = scA.getBoundingClientRect();
    const k = c.smooth(.12, .62, P.success);
    return { x: c.lerp(st.left + 760 * c.u, a.left + 112 * c.u, k), y: c.lerp(st.top + 430 * c.u, a.top, k), w: c.lerp(1650, 224, k) * c.u,
      yaw: c.lerp(-0.62, 0, k), pitch: c.lerp(.1, 0, k),
      reveal: c.smooth(c.vh * .4, 0, s.top) * c.smooth(-c.vh * .1, c.vh * .35, a.top),
      weight: c.smooth(c.vh * .9, c.vh * .5, s.top) };
  });

  /* «маленький»: shrinks together with the word and parks in the gap it leaves */
  const sm = $('.small'), smStage = $('.small .stage'), word = $('.small__word');
  TS.carZone(640, (c) => {
    const s = sm.getBoundingClientRect();
    if (s.top > c.vh * 1.2 || s.bottom < -c.vh * 1.5) return null;
    const st = smStage.getBoundingClientRect(), w = word.getBoundingClientRect();
    const k = c.smooth(.26, .62, P.small);
    return { x: c.lerp(st.left + 740 * c.u, w.right + 235 * c.u, k), y: c.lerp(st.top + 430 * c.u, w.bottom - 62 * c.u, k), w: c.lerp(2300, 330, k) * c.u,
      yaw: -0.5 - (1 - k) * Math.PI * 2, pitch: c.lerp(.16, .06, k),
      reveal: c.smooth(c.vh * .8, c.vh * .2, s.top) * c.smooth(-c.vh * .05, c.vh * .3, st.top + 350 * c.u),
      weight: c.smooth(c.vh * .9, c.vh * .5, s.top) };
  });
})();

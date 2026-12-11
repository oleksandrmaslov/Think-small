/* 02 Новый горизонт */
(() => {
  const { $, u } = TS;
  TS.section('horizon', (el) => {
    gsap.fromTo($('.horizon__blueprint', el), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: $('.horizon__blueprint', el), start: 'top 80%' } });
    gsap.fromTo($('.giant--narod', el), { y: () => 160 * u() }, { y: () => -160 * u(), ease: 'none', scrollTrigger: { trigger: $('.giant--narod', el), start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from(TS.$$('.giant--narod .ch', el), { yPercent: 102, duration: 1.4, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: $('.giant--narod', el), start: 'top 85%' } });
  });
  // the conveyor photograph opens from a window to the full sheet while pinned
  TS.section('horizon-line', (el) => {
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top top', end: '+=90%', pin: true, scrub: 1 } })
      .fromTo($('.horizon-line__img', el), { clipPath: 'inset(16% 26% 16% 26%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power2.inOut' }, 0)
      .fromTo($('.horizon-line__img img', el), { scale: 1.5 }, { scale: 1, duration: 1.3, ease: 'power1.out' }, 0)
      .from($('.horizon-line__thumb', el), { y: () => 80 * u(), opacity: 0, duration: .3 }, .9)
      .to({}, { duration: .2 });
  });

  // drawing-board Beetle: turns slowly on the blueprint grid beside the "народный автомобиль" paragraph
  const bp = document.querySelector('.horizon__blueprint');
  TS.carZone(210, (c) => {
    if (!bp) return null;
    const r = bp.getBoundingClientRect();
    if (r.top > c.vh * 1.3 || r.bottom < -c.vh * 0.6) return null;
    const t = c.through(r);
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.52, w: r.width * .85, yaw: -0.5 - t * Math.PI * 2, pitch: 0.16, reveal: c.smooth(0.1, 0.3, t) * (1 - c.smooth(0.8, 0.92, t)), weight: c.smooth(0.06, 0.1, t) * (1 - c.smooth(0.92, 0.96, t)) };
  });
  // tiny, nose to the reader, between its two fathers
  const eng = document.querySelector('[data-car="engineers"]');
  TS.carZone(220, (c) => {
    if (!eng) return null;
    const r = eng.getBoundingClientRect();
    if (r.top > c.vh * 1.2 || r.top < -c.vh * 0.5) return null;
    const t = c.clamp01((c.vh - r.top) / (c.vh * 1.3));
    return { x: r.left, y: r.top, w: 150 * c.u, yaw: c.FRONT + c.lerp(0.9, -0.9, t), pitch: 0.08, reveal: c.smooth(0.12, 0.3, t) * (1 - c.smooth(0.8, 0.93, t)), weight: c.smooth(0.08, 0.12, t) * (1 - c.smooth(0.93, 0.97, t)) };
  });
})();

/* 13 Футер */
(() => {
  const { $, $$, u } = TS;
  TS.section('footer', (el) => {
    gsap.from($$('.foot__nav a', el), { yPercent: 60, opacity: 0, duration: 1, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 65%' } });
    gsap.from($$('.foot__credits p, .foot__logo, .foot__lang, .foot__top, .foot__year', el), { opacity: 0, y: () => 24 * u(), duration: 1, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 55%' } });
    $$('a[href^="#"]', el).forEach((a) => a.addEventListener('click', (e) => {
      const t = document.querySelector(a.getAttribute('href'));
      if (!t || !TS.lenis) return;
      e.preventDefault();
      TS.lenis.scrollTo(t, { duration: 2.2 });
    }));
  });
  const panel = document.querySelector('.foot__panel'), anchor = document.querySelector('[data-car="footer"]');
  // parked for the night under the title, light ink on the dark panel
  TS.carZone(1300, (c) => {
    const r = panel.getBoundingClientRect();
    if (r.top > c.vh * 1.1) return null;
    const a = anchor.getBoundingClientRect();
    return { x: a.left, y: a.top, w: 330 * c.u, yaw: -0.75, pitch: 0.1, ink: 1, reveal: c.smooth(c.vh * 0.5, c.vh * 0.2, r.top), weight: c.smooth(c.vh * 0.8, c.vh * 0.45, r.top) };
  });
})();

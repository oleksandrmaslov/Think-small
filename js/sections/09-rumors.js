/* 09 Слухи: the car tries to drive into the sentence and gets stuck in the edge of the screen. It really does not fit. */
(() => {
  const { $, $$, u } = TS;
  const sec = $('.rumors'), stage = $('.rumors .stage');
  let p = TS.reduce ? 1 : 0;

  TS.section('rumors', (el) => {
    const letters = $$('.giant--rumors .ch', el);
    const lines = $$('.rumors__title .line i', el);
    const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: () => { p = tl.progress(); }, scrollTrigger: { trigger: el, start: 'top top', end: '+=240%', pin: true, scrub: 1, invalidateOnRefresh: true } });
    tl.from(letters, { yPercent: 102, duration: .7, stagger: .07, ease: 'power3.out' }, 0)
      .from(lines[0], { yPercent: 118, duration: .45, ease: 'power3.out' }, .2)
      .from(lines[1], { yPercent: 118, duration: .45, ease: 'power3.out' }, .4)
      .from($('.rumors__thumb', el), { opacity: 0, y: () => 40 * u(), duration: .4, ease: 'power2.out' }, .7)
      // the car shoves the last letters of СЛУХИ as it forces its way in
      .to(letters[4], { xPercent: -16, rotate: -5, duration: .35, ease: 'power2.out' }, 1.25)
      .to(letters[3], { xPercent: -9, rotate: -2.5, duration: .35, ease: 'power2.out' }, 1.32)
      .to(letters[2], { xPercent: -4, duration: .35, ease: 'power2.out' }, 1.38)
      .from(lines[2], { yPercent: 118, skewX: -28, xPercent: -14, duration: .5, ease: 'expo.out' }, 1.75)
      .from($('.rumors__aside', el), { opacity: 0, y: () => 30 * u(), duration: .35, ease: 'power2.out' }, 2.55)
      .to({}, { duration: .5 });
  });

  TS.carZone(910, (c) => {
    const s = sec.getBoundingClientRect();
    if (s.top > c.vh * 1.1 || s.bottom < -c.vh * 1.4) return null;
    const st = stage.getBoundingClientRect();
    const drive = c.smooth(.26, .5, p);              // rolls in from the right
    const push = c.smooth(.5, .92, p);               // three attempts to squeeze further
    const shove = Math.abs(Math.sin(push * Math.PI * 3)) * (1 - push * .55);
    const x = st.left + (c.lerp(2350, 1500, drive) - shove * 95 - push * 60) * c.u;
    return { x, y: st.top + 440 * c.u, w: 1180 * c.u, yaw: Math.PI - 0.42 + shove * .05, pitch: .05, roll: shove * .028, ink: 1,
      reveal: c.smooth(.18, .3, p) * c.smooth(c.vh * .25, c.vh * .7, st.bottom),
      weight: c.smooth(c.vh * .55, c.vh * .2, s.top) };
  });
})();

/* 08 Lemon: the Beetle turns its face to the reader, who then finds the scratch on the bumper */
(() => {
  const { $ } = TS;
  const sec = $('.lemon'), anchor = $('[data-car="lemon"]');
  let turn = TS.reduce ? 1 : 0;

  TS.section('lemon', (el) => {
    ScrollTrigger.create({ trigger: anchor, start: 'top 95%', end: 'top 48%', scrub: 1,
      onUpdate: (s) => { turn = s.progress; el.classList.toggle('found', s.progress > .93); } });
  });

  TS.carZone(810, (c) => {
    const s = sec.getBoundingClientRect();
    if (s.top > c.vh * 1.3 || s.bottom < -c.vh * .6) return null;
    const a = anchor.getBoundingClientRect();
    const k = c.smooth(0, 1, turn);
    return { x: a.left - (1 - k) * 420 * c.u, y: a.top, w: c.lerp(700, 900, k) * c.u, yaw: c.lerp(0.25, c.FRONT + 0.52, k), pitch: c.lerp(.02, .07, k),
      reveal: c.smooth(c.vh * 1.25, c.vh * .9, a.top) * c.smooth(-c.vh * .12, c.vh * .12, a.top),
      weight: c.smooth(c.vh * 1.4, c.vh * 1.1, a.top) };
  });
})();

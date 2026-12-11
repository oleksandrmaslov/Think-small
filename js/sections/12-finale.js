/* 12 Финал: "маленьким" flies through the reader, printed pages rush past, the Beetle shrinks to a dot */
(() => {
  const { $, $$, u, car, chars } = TS;
  car.finP = TS.reduce ? 1 : 0;

  TS.section('finale', (el) => {
    const space = $('.finale__space', el);
    const type = $('.finale__type', el);
    const small = chars($('.finale__small', el));
    const lines = $$('.finale__type .line i', el);

    /* pages: [kind, content, width, aspect] scattered in depth, never on the axis the Beetle travels along */
    const pages = [
      ['img', 'img/poster-think-small.png', 300, 1.32], ['ad', 'Lemon.', 280, 1.32], ['img', 'img/10-hippie.png', 300, 1], ['tone', '', 240, 1.32],
      ['img', 'img/10-poster-2shapes.png', 300, 1.32], ['ad', 'Think small.', 320, 1.32], ['img', 'img/10-herbie.png', 520, .5], ['img', 'img/poster-nobody-thumb.png', 260, 1.32],
      ['ad', 'Lemon.', 300, 1.32], ['tone', '', 200, 1], ['img', 'img/poster-think-small.png', 340, 1.32], ['ad', 'Think small.', 260, 1.32],
      ['img', 'img/10-hippie.png', 260, 1], ['img', 'img/10-poster-2shapes.png', 280, 1.32], ['tone', '', 260, 1.32], ['img', 'img/10-herbie.png', 460, .5],
      ['ad', 'Lemon.', 240, 1.32], ['img', 'img/poster-think-small.png', 280, 1.32],
    ];
    const deck = pages.concat(pages.slice(3), pages.slice(0, 8));
    const sheets = deck.map(([kind, content, w, ar], i) => {
      const d = document.createElement('div');
      d.className = 'fsheet fsheet--' + kind;
      d.style.width = `calc(${w}*var(--u))`; d.style.height = `calc(${w * ar}*var(--u))`;
      d.style.margin = `calc(${-w * ar / 2}*var(--u)) 0 0 calc(${-w / 2}*var(--u))`;
      if (kind === 'img') { const im = new Image(); im.src = content; im.alt = ''; d.appendChild(im); }
      if (kind === 'ad') { const b = document.createElement('b'); b.textContent = content; b.style.fontSize = `calc(${w * .13}*var(--u))`; d.appendChild(b); }
      space.appendChild(d);
      const ang = i * 2.399963 + .6; // golden angle: an even spiral around the axis
      const rad = 330 + (i % 5) * 95;
      return { d, x: Math.cos(ang) * rad * 1.5, y: Math.sin(ang) * rad * .8, z0: -700 - i * 500, rot: ((i * 37) % 30) - 15, ry: ((i * 53) % 50) - 25 };
    });
    const TRAVEL = 18500;
    const fly = { p: 0 };
    const place = () => sheets.forEach((s) => {
      const z = s.z0 + fly.p * TRAVEL;
      const near = z > 500 ? Math.max(0, 1 - (z - 500) / 300) : 1;
      const far = Math.min(1, Math.max(0, (z + 7000) / 1500));
      gsap.set(s.d, { x: s.x * u(), y: s.y * u(), z: z * u(), rotation: s.rot + fly.p * s.rot * 2, rotationY: s.ry * (1 - fly.p), opacity: fly.p <= 0 ? 0 : near * far });
    });
    place();

    /* zoom centre: the bowl of the soft sign, so the word opens like a door instead of flooding the page with ink */
    const origin = () => { const st = $('.stage', el).getBoundingClientRect(), r = small[5].getBoundingClientRect(); return `${r.left - st.left + r.width * .75}px ${r.top - st.top + r.height * .69}px`; };
    gsap.set(type, { transformOrigin: origin() });
    gsap.set(lines.slice(1), { yPercent: 115 });
    gsap.set(small, { yPercent: 120 });
    gsap.set('.finale__small', { overflow: 'hidden', display: 'inline-block' });
    const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: () => { car.finP = tl.progress(); },
      scrollTrigger: { trigger: el, start: 'top top', end: '+=520%', pin: true, scrub: 1, invalidateOnRefresh: true } });
    tl.to(lines.slice(1), { yPercent: 0, duration: .7, stagger: .28, ease: 'power3.out' }, .1)
      .from('.finale__vw', { rotate: -50, scale: .7, opacity: 0, duration: 2.2, ease: 'power2.out' }, 0)
      .to(small, { yPercent: 0, duration: .8, stagger: .06, ease: 'power3.out' }, 1.3)
      .set('.finale__small', { overflow: 'visible' }, 2.7)
      .to(fly, { p: 1, duration: 7, ease: 'power1.inOut', onUpdate: place }, 2.6)
      .to(type, { scale: 60, duration: 4.4, ease: 'power3.in' }, 3)
      .to('.finale__vw', { scale: 5, rotate: 90, opacity: 0, duration: 3.6, ease: 'power2.in' }, 3)
      .to(type, { opacity: 0, duration: .5 }, 7)
      .to('.finale__end', { opacity: 1, duration: .6 }, 9.2)
      .to({}, { duration: .5 }, 9.8);
  });

  const el = document.querySelector('.finale'), stage = document.querySelector('.finale .stage');
  TS.carZone(1200, (c) => {
    const r = el.getBoundingClientRect();
    if (r.top > c.vh * 1.2 || r.bottom < -c.vh) return null;
    const s = stage.getBoundingClientRect();
    const p = c.st.finP;
    const a = c.smooth(0.3, 0.9, p);
    const e = a * a * (3 - 2 * a);
    return { x: c.vw / 2, y: s.top + c.lerp(420, 400, e) * c.u, w: 4200 * Math.pow(58 / 4200, c.lerp(a, e, .5)) * c.u,
      yaw: c.lerp(c.FRONT - Math.PI * 2, -0.5, e), pitch: c.lerp(0.02, 0.14, e), roll: 0,
      reveal: c.smooth(0.27, 0.36, p) * (1 - c.smooth(-c.vh * 0.12, -c.vh * 0.4, r.top)), weight: c.smooth(c.vh * 0.9, c.vh * 0.15, r.top) };
  });
})();

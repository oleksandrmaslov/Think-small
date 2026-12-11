/* chapter menu, opened by the burger */
(() => {
  const { $, $$ } = TS;
  const menu = $('.menu'), burger = $('.burger');
  if (!menu || !burger) return;
  let open = false, tl = null;
  const items = $$('.menu__list i', menu);
  const set = (v) => {
    if (v === open) return;
    open = v;
    burger.setAttribute('aria-expanded', v);
    menu.setAttribute('aria-hidden', !v);
    if (tl) tl.kill();
    if (v) {
      menu.classList.add('open');
      TS.lenis && TS.lenis.stop();
      tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
        .fromTo('.menu__bg', { scaleY: 0 }, { scaleY: 1, duration: TS.reduce ? 0 : .9, ease: 'expo.inOut' }, 0)
        .fromTo('.menu__word', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.4 }, .35)
        .fromTo(items, { yPercent: 115, skewX: -20 }, { yPercent: 0, skewX: 0, duration: 1.1, stagger: .06 }, .4)
        .fromTo(['.menu__title', '.menu__lang'], { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .9, stagger: .1 }, .6);
    } else {
      tl = gsap.timeline({ onComplete: () => { menu.classList.remove('open'); } })
        .to(items, { yPercent: -115, duration: .45, ease: 'power3.in', stagger: .03 }, 0)
        .to(['.menu__title', '.menu__lang', '.menu__word'], { opacity: 0, duration: .3 }, 0)
        .to('.menu__bg', { scaleY: 0, duration: .7, ease: 'expo.inOut' }, .25);
      TS.lenis && TS.lenis.start();
    }
    if(TS.reduce) tl.progress(1);
  };
  burger.addEventListener('click', () => set(!open));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  $$('.menu__list a', menu).forEach((a) => a.addEventListener('click', (e) => {
    const t = document.querySelector(a.getAttribute('href'));
    e.preventDefault();
    set(false);
    if (!t) return;
    if (TS.lenis) TS.lenis.scrollTo(t, { duration: 2.4, lock: true });
    else t.scrollIntoView();
  }));
})();

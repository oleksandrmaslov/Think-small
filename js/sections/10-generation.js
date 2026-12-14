/* 10 Символ поколения */
(() => {
  const { $, $$, u, car } = TS;
  car.shapesP = TS.reduce ? 1 : 0;

  const spread=$('.shapes-print');
  spread.addEventListener('click',()=>{
    const covered=spread.getAttribute('aria-pressed')!=='true';
    spread.setAttribute('aria-pressed',String(covered));
    spread.setAttribute('aria-label',TS.t(covered?'Открыть правую страницу с автомобилем':'Прикрыть правую страницу с автомобилем'));
  });
  TS.section('shapes',el=>{
    gsap.timeline({scrollTrigger:{trigger:el,start:'top top',end:'+=125%',pin:true,scrub:.45}})
      .from('.two-forms .sort',{yPercent:i=>i<3?102:-102,duration:.48,stagger:.025,ease:'power3.out'},0)
      .from('.shapes-print>span',{clipPath:'inset(0 50% 0 0)',duration:.85,ease:'power3.inOut'},.1)
      .from('.shapes__title .line:last-child i',{yPercent:115,duration:.3,ease:'power2.out'},.56)
      .to({},{duration:.3});
  });

  TS.section('herbie', (el) => {
    gsap.from('.herbie__helmets', { yPercent: 18, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.herbie__helmets', start: 'top 85%' } });
    gsap.to('.herbie__helmets', { y: () => -70 * u(), ease: 'none', scrollTrigger: { trigger: '.herbie__helmets', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.giant--53', { y: () => 160 * u() }, { y: () => -220 * u(), ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top -120%', scrub: true } });
    gsap.from('.herbie__wide .negative',{clipPath:'inset(36% 0 36% 0)',ease:'power2.inOut',
      scrollTrigger:{trigger:'.herbie__wide',start:'top bottom',end:'center 58%',scrub:.26}});
    gsap.fromTo('.herbie__wide img', { yPercent: -13 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.herbie__wide', start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---- the Beetle ---- */
  const q = (s) => document.querySelector(s);
  const aIntro = q('[data-car="gen-intro"]'), elIntro = q('.gen--intro'), elShapes = q('.shapes'),
    aPeople = q('[data-car="people"]'), elPeople = q('.gen--people'), elWide = q('.herbie__wide'), aSil = q('[data-car="silhouette"]');

  // beside the headline, light ink on the dark sheet
  TS.carZone(1000, (c) => {
    const s = elIntro.getBoundingClientRect();
    if (s.top > c.vh * 1.2 || elPeople.getBoundingClientRect().bottom < 0) return null;
    const a = aIntro.getBoundingClientRect();
    return { x: a.left, y: a.top, w: 330 * c.u, yaw: -0.5 - c.smooth(c.vh, -c.vh, s.top) * 0.6, pitch: 0.1, ink: 1,
      reveal: c.smooth(c.vh * 0.6, c.vh * 0.3, s.top), weight: c.smooth(c.vh * 0.95, c.vh * 0.6, s.top) };
  });
  TS.carZone(1010,c=>{
    const a=elShapes.getBoundingClientRect();
    if(a.top>c.vh||a.bottom<0)return null;
    return {x:c.vw*.8,y:a.top,w:330*c.u,yaw:-1,reveal:0,weight:c.smooth(c.vh,.65*c.vh,a.top)};
  });
  // hippies: a slow turntable between the photo and the text
  TS.carZone(1020, (c) => {
    const s = elPeople.getBoundingClientRect();
    if (s.top > c.vh * 1.2 || s.bottom < 0) return null;
    const a = aPeople.getBoundingClientRect();
    const t = c.clamp01((c.vh - s.top) / (c.vh + s.height));
    return { x: a.left, y: a.top, w: 300 * c.u, yaw: -0.8 - t * Math.PI * 2, pitch: 0.12, ink: 1,
      reveal: 1 - c.smooth(c.vh * 0.75, c.vh * 0.35, s.bottom), weight: c.smooth(c.vh * 0.9, c.vh * 0.3, s.top) };
  });
  // Herbie: races along the bottom edge of the film still
  TS.carZone(1030, (c) => {
    const r = elWide.getBoundingClientRect();
    if (r.top > c.vh * 1.3 || r.bottom < -c.vh * 0.6) return null;
    const t = c.through(r);
    return { x: c.lerp(-0.25 * c.vw, 1.3 * c.vw, c.smooth(0.12, 0.9, t)), y: r.bottom - 82 * c.u, w: 360 * c.u, yaw: -0.1, pitch: 0.02,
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

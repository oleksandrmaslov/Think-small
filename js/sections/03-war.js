/* 03 Испытание войной */
(() => {
  const { $, $$, u } = TS;
  let nextP = 0;
  TS.section('war', (el) => {
    gsap.fromTo($('.giant--1945', el), { y: () => 220 * u() }, { y: () => -120 * u(), ease: 'none', scrollTrigger: { trigger: $('.giant--1945', el), start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from($$('.giant--1945 .ch', el), { yPercent: 102, duration: 1.4, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: $('.giant--1945', el), start: 'top 85%' } });
  });
  TS.section('war-next', (el) => {
    const lines = $$('.wl > i', el);
    gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 45%' } })
      .from(lines, { yPercent: 115, skewX: (i) => (i === 2 ? -24 : 0), duration: 1.3, stagger: .12, ease: 'expo.out' }, 0)
      .from($('.war-next__road', el), { scaleY: 0, duration: 1.6, ease: 'expo.out' }, .1);
    const travel = { p:0 };
    gsap.timeline({ onUpdate:()=>{ nextP=travel.p; }, defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top top', end: '+=120%', pin: true, scrub: 1,  } })
      .to($$('.wl', el), { x: (i) => [90, -120, 60][i] * u(), duration: 1 }, 0)
      .to(travel,{p:1,duration:1},0)
      .to('.war-next__road',{yPercent:18,duration:1},0)
      .to('.highway .print-car',{xPercent:0,yPercent:-36,scale:.12,duration:1,ease:'power2.inOut'},0);
  });

  // the Beetle after the war: a ghost of thin dots over the ruins, rebuilt as the British restart the line
  const ghost = document.querySelector('[data-car="ghost"]');
  const brit = document.querySelector('.war__british');
  TS.carZone(310, (c) => {
    if (!ghost || !brit) return null;
    const g = ghost.getBoundingClientRect(), b = brit.getBoundingClientRect();
    if (g.top > c.vh * 1.3 || b.bottom < -c.vh * 0.5) return null;
    const k = c.smooth(c.vh * 0.95, c.vh * 0.45, b.top);      // 0 ruined .. 1 rebuilt
    const a = { x: g.left, y: g.top+g.height/2, w: 440 * c.u };
    const d = c.vw<=1000 ? {...a,w:c.vw*.58} : { x: b.left - 175 * c.u, y: b.top + b.height * 0.5, w: 300 * c.u };
    const fin = c.smooth(c.vh * 1.15, c.vh * 0.6, g.top);
    const fout = 1 - c.smooth(c.vh * 0.14, -c.vh * 0.1, b.bottom);
    return { x: c.lerp(a.x, d.x, k), y: c.lerp(a.y, d.y, k), w: c.lerp(a.w, d.w, k), yaw: c.lerp(-2.5, -0.55, k), pitch: c.lerp(0.02, 0.12, k), roll: c.lerp(-0.16, 0, k), reveal: c.lerp(0.3, 1, k) * fin * fout, weight: c.smooth(0, 0.08, fin) * c.smooth(0, 0.06, fout) };
  });
  // Drive into the fold of a continuous strip of ad pages.
  const stage = $('.war-next .stage');
  TS.carZone(330,c=>{
    const r=stage.getBoundingClientRect();
    if(r.top>c.vh || r.bottom<0)return null;
    const t=c.smooth(0,1,nextP);
    return { x:c.vw*.5,y:r.top+c.lerp(644,568,t)*c.u,w:c.lerp(530,66,t)*c.u,
      yaw:c.lerp(.38,Math.PI/2,c.smooth(0,.44,nextP)),pitch:.09,
      reveal:c.smooth(c.vh*.6,0,r.top),weight:c.smooth(c.vh*.8,c.vh*.4,r.top) };
  });
})();

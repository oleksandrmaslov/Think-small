/* 02 Новый горизонт */
(() => {
  const { $, u } = TS;
  TS.section('horizon', el => {
    gsap.from('.werk img',{yPercent:10,ease:'none',scrollTrigger:{trigger:el,start:'top bottom',end:'top 8%',scrub:true}});
  });
  TS.section('horizon-line', el => {
    gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{trigger:el,start:'top top',end:'+=114%',pin:true,scrub:.38}})
      .fromTo('.horizon-line__img img',{yPercent:-9},{yPercent:0,duration:1.28,ease:'none'},0)
      .fromTo('.horizon-line__img',{'--recede':0},{'--recede':1,duration:.81},.08)
      .from('.unpaid .sort',{yPercent:104,stagger:.046,duration:.51,ease:'power3.out'},.49)
      .from('.horizon-line__thumb',{clipPath:'inset(100% 0 0 0)',duration:.32},.83)
      .to({},{duration:.22});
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

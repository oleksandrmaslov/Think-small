/* 02 Новый горизонт */
(() => {
  const { $, u } = TS;
  TS.section('horizon', el => {
    gsap.from('.werk img',{yPercent:10,ease:'none',scrollTrigger:{trigger:el,start:'top bottom',end:'top 8%',scrub:true}});
  });
  TS.section('horizon-line', el => {
    gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{trigger:el,start:'top top',end:'+=88%',pin:true,scrub:.38}})
      .from('.horizon-line__img',{clipPath:'inset(0% 38% 0% 2%)',duration:.57},0)
      .fromTo('.horizon-line__img img',{yPercent:-9},{yPercent:0,duration:1,ease:'none'},0)
      .from('.horizon-line__thumb',{clipPath:'inset(100% 0 0 0)',duration:.26},.39)
      .to('.horizon-line__img',{clipPath:'inset(0% 0% 0% 24%)',duration:.3},.74);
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

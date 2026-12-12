/* 03 Испытание войной */
(() => {
  const { $, $$, u } = TS;
  // Five rows of eleven. The total in the paragraph can be counted on the page.
  const run=$('.first-run');
  for(let i=0;i<55;i++){
    const car=new Image();
    car.src='img/beetle-side.png';car.alt='';run.append(car);
  }
  TS.section('war', (el) => {
    gsap.from(run.children,{clipPath:'inset(0 100% 0 0)',duration:5,stagger:1,ease:'none',
      scrollTrigger:{trigger:run,start:'top 93%',end:'bottom 74%',scrub:.25}});

    gsap.fromTo($('.giant--1945', el), { y: () => 220 * u() }, { y: () => -120 * u(), ease: 'none', scrollTrigger: { trigger: $('.giant--1945', el), start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from($$('.giant--1945 .ch', el), { yPercent: 102, duration: 1.4, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: $('.giant--1945', el), start: 'top 85%' } });
  });
  TS.section('war-next', el => {
    const lines=$$('.arrival-title span',el);
    gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{trigger:el,start:'top top',end:'+=154%',pin:true,scrub:.45}})
      .from('.arrival',{yPercent:-8,duration:.77},.06)
      .from('.arrival-page',{top:'64%',duration:.77},.06)
      .from(lines[1],{clipPath:'inset(0 100% 0 0)',duration:.4},.36)
      .from(lines[2],{clipPath:'inset(0 100% 0 0)',duration:.47},.65)
      .from('.pair img',{x:()=>-innerWidth,stagger:.13,duration:.82,ease:'power3.out'},.57)
      .to({},{duration:.14});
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
})();

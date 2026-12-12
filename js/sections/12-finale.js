/* 12 Финал: "маленьким" flies through the reader, printed pages rush past, the Beetle shrinks to a dot */
(() => {
  const { $, $$, u, car, chars } = TS;
  car.finP = TS.reduce ? 1 : 0;

  TS.section('finale', (el) => {
    const space = $('.finale__space', el);
    const type = $('.finale__type', el);
    const small = chars($('.finale__small', el));
    const lines = $$('.finale__type .line i', el);

    const deck = [
      ['poster-think-small',300,1.43],['08-poster-lemon',240,1.31],['10-hippie',300,1],
      ['09-poster-couldnt',210,1.31],['10-herbie',560,.29],['poster-nobody-thumb',225,1.31],
      ['10-poster-2shapes',450,1888/3080],['03-ruins',360,1.15],['cadillac',440,.69],
      ['02-porsche',320,.65],['beetle-front',320,.64],['poster-think-small',320,1.43]
    ];
    const sheets = deck.map(([name,w,ar],i)=>{
      const d=document.createElement('div'), im=new Image();
      d.className='fsheet';
      d.style.width='calc('+w+'*var(--u))';
      d.style.aspectRatio=1/ar;
      im.src='img/'+name+'.png';
      im.alt='';
      d.appendChild(im);
      space.appendChild(d);
      const angle=i*2.4+.4;
      return {d,x:Math.cos(angle)*720,y:Math.sin(angle)*475,z0:-900-i*700,rot:i%2?-12:12,ry:Math.cos(angle)*32};
    });
    const TRAVEL=9700;
    const fly = { p: 0 };
    const place = () => sheets.forEach((s) => {
      const z = s.z0 + fly.p * TRAVEL;
      const near = z > 500 ? Math.max(0, 1 - (z - 500) / 300) : 1;
      const far = Math.min(1, Math.max(0, (z + 7000) / 1500));
      gsap.set(s.d, { xPercent:-50, yPercent:-50, x: s.x * u(), y: s.y * u(), z: z * u(), rotation: s.rot + fly.p * s.rot * 2, rotationY: s.ry * (1 - fly.p), opacity: Math.min(1,fly.p*24) * near * far });
    });
    place();

    /* zoom centre: the bowl of the soft sign, so the word opens like a door instead of flooding the page with ink */
    const origin = () => { const st = $('.stage', el).getBoundingClientRect(), r = small[5].getBoundingClientRect(); return `${r.left - st.left + r.width * .75}px ${r.top - st.top + r.height * .69}px`; };
    gsap.set(type, { transformOrigin: origin() });
    addEventListener('resize',()=>{
      const mark=small[5];
      gsap.set(type,{transformOrigin:(mark.parentNode.offsetLeft+mark.offsetLeft+mark.offsetWidth*.75)+'px '+(mark.parentNode.offsetTop+mark.offsetTop+mark.offsetHeight*.69)+'px'});
      place();
    });
    gsap.set(lines.slice(1), { yPercent: 115 });
    gsap.set(small, { yPercent: 120 });
    gsap.set('.finale__small', { overflow: 'hidden', display: 'inline-block' });
    const centerDot = () => $('.finale__end span').offsetWidth * -.5;
    const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: () => { car.finP = tl.progress(); },
      scrollTrigger: { trigger: el, start: 'top top', end: '+=520%', pin: true, scrub: 1, invalidateOnRefresh: true } });
    tl.to(lines.slice(1), { yPercent: 0, duration: .7, stagger: .28, ease: 'power3.out' }, .1)
      .from('.finale__vw', { rotate: -50, scale: .7, opacity: 0, duration: 2.2, ease: 'power2.out' }, 0)
      .to(small, { yPercent: 0, duration: .8, stagger: .06, ease: 'power3.out' }, 1.3)
      .set('.finale__small', { overflow: 'visible' }, 2.7)
      .to(fly, { p: 1, duration: 6.4, ease: 'power1.inOut', onUpdate: place }, 2.6)
      .to(type, { scale: 60, duration: 4.4, ease: 'power3.in' }, 3)
      .to('.finale__vw', { scale: 5, rotate: 90, opacity: 0, duration: 3.6, ease: 'power2.in' }, 3)
      .to(type, { opacity: 0, duration: .5 }, 7)
      // Catch the car on a double spread, close both leaves, and resolve to the full stop.
      .fromTo('.finale__book',{scale:3.2,opacity:0},{scale:1,opacity:1,duration:.8,ease:'power2.out'},7.13)
      .to('.finale__book i:first-child',{rotationY:-89.9,duration:.88,ease:'power2.inOut'},7.95)
      .to('.finale__book i:last-child',{rotationY:89.9,duration:.88,ease:'power2.inOut'},7.95)
      .to('.finale__book',{scale:.025,duration:1.04,ease:'power2.in'},7.84)
      .set('.finale__book',{opacity:0},8.9)
      .fromTo('.finale__car',{scale:1.7,opacity:0},{scale:.9,opacity:1,duration:.8},6.7)
      .to('.finale__car',{scale:.045,duration:1.65,ease:'power2.inOut'},7.45)
      .to('.finale__car',{opacity:0,duration:.23},8.9)
      .fromTo('.finale__end b',{scale:0},{scale:1,duration:.3},8.84)
      .fromTo('.finale__end span',{clipPath:'inset(0 0 0 100%)'},{clipPath:'inset(0 0 0 0)',duration:.55,ease:'power2.out'},9.13)
      .fromTo('.finale__end',{x:centerDot,yPercent:-28},{x:0,yPercent:0,duration:.55,ease:'power2.out'},9.13)
      .to('.finale__end span',{clipPath:'inset(0 0 0 100%)',duration:.6,ease:'power3.inOut'},10.5)
      .to('.finale__end',{x:centerDot,yPercent:-28,duration:.6,ease:'power3.inOut'},10.5)
      .to('.runner',{opacity:0,duration:.38},7.8)
      .to({}, { duration: .5 },11.1);
  });

  const el = document.querySelector('.finale'), stage = document.querySelector('.finale .stage');
  TS.carZone(1200, (c) => {
    const r = el.getBoundingClientRect();
    if (r.top > c.vh * 1.2 || r.bottom < -c.vh) return null;
    const s = stage.getBoundingClientRect();
    const p = c.st.finP;
    const a = c.smooth(.53,.766,p);
    const e = a * a * (3 - 2 * a);
    // Separate the rotation from the pullback. Hold the full profile across the gutter.
    const width=c.lerp(1580,850,c.smooth(.57,.646,p));
    const fold=c.smooth(.662,.774,p);
    return { x: c.vw / 2, y: s.top + c.lerp(350,400,fold)*c.u, w: c.lerp(width,34,fold)*c.u,
      yaw: c.lerp(c.FRONT - Math.PI * 2, -0.5, e), pitch: c.lerp(0.02, 0.14, e), roll: 0,
      reveal: c.smooth(.57,.64,p) * (1-c.smooth(.76,.785,p)) * (1 - c.smooth(-c.vh * 0.12, -c.vh * 0.4, r.top)), weight: c.smooth(c.vh * 0.9, c.vh * 0.15, r.top) };
  });
})();

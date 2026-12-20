(() => {
  const { $, car } = TS;
  const page = $('.hero__page'), photo = $('.hero__car'), back = $('.hero__back');
  // The display face has its own cap-height. Fit it to the live paper, even in portrait.
  const fit=()=>back.style.setProperty('--stretch',back.clientHeight/(745*TS.u()));
  fit();
  new ResizeObserver(fit).observe(back);
  TS.section('hero', el => {
    const proof = $('.hero__proof'), skip = $('.skip-intro');
    const year = { n: 1938 }, digits = $('.loader__count span');
    const intro = gsap.timeline({onComplete: () => { proof.hidden = true; }});
    const finish = () => intro.progress(1);
    skip.addEventListener('click',finish);
    gsap.set(proof,{display:'block'});
    proof.removeAttribute('aria-hidden');
    intro.from('.proof-cars img',{xPercent:-470,stagger:.11,duration:1.38,ease:'power3.out'},0)
      .from(digits,{yPercent:105,duration:.55,ease:'expo.out'},0)
      .to(year,{n:1959,duration:1.6,ease:'power2.inOut',onUpdate:()=>digits.textContent=Math.round(year.n)},.1)
      .to(proof,{clipPath:'inset(0 0 100% 0)',duration:.6,ease:'power3.inOut'},1.75)
      .from('.hero__title',{clipPath:'inset(100% 0 0 0)',duration:.6,ease:'power3.inOut'},1.75)
      .from('.hero__title > span',{clipPath:'inset(0 100% 0 0)',duration:.46,ease:'power3.inOut'},2.12)
      .from('.hero__meta > *',{opacity:0,yPercent:35,duration:.55,stagger:.052,ease:'power3.out'},2.38)
      .from(photo,{xPercent:-130,duration:1.25,ease:'expo.out'},2.04)
      .to(car,{intro:1,duration:.36},2.08);
    if (location.hash || scrollY>0) finish();
    const trim=$('.hero__impression'), measure=()=>trim.clientWidth;
    const tl=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{
      trigger:el,start:'top top',end:'+=148%',pin:true,scrub:.6,invalidateOnRefresh:true,
      // Only a real scroll by the reader skips the year counter: the first refresh reports a
      // tiny non-zero progress, which used to end the preloader before it was ever seen.
      onUpdate:s=>{ car.heroP=s.progress; if(scrollY>8 && intro.progress()<1)finish(); }
    }});
    // First clear the type, then let the sheet settle before it leaves the frame.
    tl.to('.hero__meta',{opacity:0,yPercent:35,duration:.16},0)
      .to('.giant--kafer .ch',{yPercent:-104,duration:.23,stagger:.022,ease:'power3.inOut'},0)
      .to(page,{scale:.82,duration:.64},.09)
      .fromTo(photo,{'--plate':1},{'--plate':0,duration:.09,ease:'power1.inOut'},0)
      .fromTo('.car-canvas',{opacity:0},{opacity:.40,duration:.09,ease:'power1.inOut'},0)
      .to('.car-canvas',{opacity:1,duration:.29},.09)
      .to(photo,{opacity:1,scale:()=>measure()*.224/photo.clientWidth,x:()=>measure()*.32,duration:.34},0)
      .to(photo,{y:()=>page.clientHeight*.5-trim.clientHeight*.34-photo.offsetTop,duration:.35},.29)
      .to(photo,{x:()=>measure()*-.22,duration:.36},.53)
      .to('.hero__title',{scale:(_,e)=>Math.min(measure()*.42/e.offsetWidth,trim.clientHeight*.081/e.offsetHeight),x:(_,e)=>page.clientWidth*.5-e.offsetLeft-e.offsetWidth/2,duration:.32},0)
      .to('.hero__title',{y:(_,e)=>page.clientHeight*.5+trim.clientHeight*.292-e.offsetTop-e.offsetHeight/2,duration:.39},.22)
      .to(el,{backgroundColor:'var(--leaf)',duration:.7},0)
      .fromTo(page,{'--cut':0},{'--cut':1,duration:.51},.24)
      .fromTo(trim,{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)',duration:.27,ease:'power2.out'},.69)
      .to(page,{rotation:-2.1,duration:.4},.57)
      .to({},{duration:.18});
  });
  TS.carZone(90,c=>{
    const r=photo.getBoundingClientRect();
    // Stay in charge (printed at zero) until the page has gone, so the car never
    // falls back to the hero pose off to the right and sweeps across the screen.
    if(r.bottom<-c.vh)return null;
    return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width*.95,
      yaw:-.035-c.smooth(0,.8,car.heroP)*.93,pitch:.055,reveal:car.intro*c.smooth(0,r.height*.35,r.bottom),weight:1};
  });
})();

/* The cover reduces to a single print. Both the mesh and its paper substitute
   follow the same physical rectangle, including on portrait screens. */
(() => {
  const { $, car, reduce } = TS;
  const page = $('.hero__page'), photo = $('.hero__car');
  TS.section('hero', el => {
    const proof = $('.hero__proof'), skip = $('.skip-intro');
    const year = { n: 1938 }, digits = $('.loader__count span');
    const intro = gsap.timeline({onComplete: () => { proof.hidden = true; }});
    const finish = () => intro.progress(1);
    // Start reading immediately on scroll, click or keyboard input.
    skip.addEventListener('click',finish);
    gsap.set(proof,{display:'block'});
    proof.removeAttribute('aria-hidden');
    intro.from('.proof-cars img',{xPercent:-470,stagger:.11,duration:1.38,ease:'power3.out'},0)
      .from(digits,{yPercent:105,duration:.55,ease:'expo.out'},0)
      .to(year,{n:1959,duration:1.6,ease:'power2.inOut',onUpdate:()=>digits.textContent=Math.round(year.n)},.1)
      .to(proof,{clipPath:'inset(0 0 100% 0)',duration:.6,ease:'power3.inOut'},1.75)
      .from(page,{clipPath:'inset(100% 0 0 0)',duration:.6,ease:'power3.inOut'},1.75)
      .from('.hero__title',{yPercent:50,duration:1,ease:'expo.out'},1.86)
      .from(photo,{xPercent:110,duration:1.25,ease:'expo.out'},2.04)
      .to(car,{intro:1,duration:.36},2.08);
    if (location.hash || scrollY>0) finish();
    const tl=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{
      trigger:el,start:'top top',end:'+=130%',pin:true,scrub:.6,invalidateOnRefresh:true,
      onUpdate:s=>{ car.heroP=s.progress; if(s.progress && intro.progress()<1)finish(); }
    }});
    tl.to(['.hero__lead','.hero__byline','.hero__start'],{opacity:0,duration:.24},0)
      .to(page,{scale:.42,boxShadow:'0 2px 3px #10151c44, 0 28px 54px #10151c26',duration:.82},0)
      .to(photo,{scale:.24,x:()=>page.clientWidth*.85-photo.offsetLeft-photo.offsetWidth/2,duration:.34},0)
      .to(photo,{y:()=>page.clientHeight*.25-photo.offsetTop-photo.offsetHeight/2,duration:.35},.29)
      .to(photo,{x:()=>page.clientWidth*.26-photo.offsetLeft-photo.offsetWidth/2,duration:.42},.58)
      .to('.hero__title',{scale:.48,duration:.32},0)
      .to('.hero__title',{y:(_,e)=>page.clientHeight*.72-e.offsetTop-e.offsetHeight/2,duration:.39},.22)
      .to(el,{backgroundColor:'var(--blue)',duration:.7},0)
      .to(page,{rotationY:-14,rotationX:6,transformPerspective:1400,duration:.3},.7);
  });
  TS.carZone(90,c=>{
    const r=photo.getBoundingClientRect();
    if (r.bottom<0) return null;
    const t=reduce?0:car.heroP;
    return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width*.95,
      yaw:-.1-c.smooth(0,.8,t)*.87,pitch:.07,reveal:car.intro,weight:1};
  });
})();

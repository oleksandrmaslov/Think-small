/* Each move is tied to a physical object. Leave the text still while it can be read. */
(() => {
  const { $, $$, section }=TS;
  const meter=$('.meter');
  const digits=Array.from(meter.textContent,Number);
  meter.replaceChildren(...digits.map(n=>{
    const window=document.createElement('span'), reel=document.createElement('i');
    for(let i=0;i<5;i++){
      const number=document.createElement('b');
      number.textContent=(n+i+6)%10;
      reel.appendChild(number);
    }
    gsap.set(reel,{yPercent:-80});
    window.appendChild(reel);
    return window;
  }));
  section('alien',el=>{
    gsap.from('.chrome-strip img',{xPercent:16,stagger:.15,ease:'power2.out',
      scrollTrigger:{trigger:'.chrome-strip',start:'top 89%',end:'bottom 48%',scrub:.38}});
    const images=$$('.contrast-photo img',el);
    const tl=gsap.timeline({scrollTrigger:{trigger:$('.contrast-photo',el),start:'top bottom',end:'center 45%',scrub:.6}});
    tl.from(images[0],{scale:1.36,xPercent:-13,ease:'power2.out'},0)
      .from(images[1],{scale:1.36,xPercent:13,ease:'power2.out'},.07);
  });
  section('boom',el=>{
    const sheet=$('.boom__sheet',el);
    gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{
      trigger:sheet,start:'top bottom',end:'top 16%',scrub:.36
    }})
      .from(sheet,{rotation:9,yPercent:8,duration:.65,ease:'power2.out'},0)
      .fromTo('.boom__exposure',{scale:2},{scale:1,duration:.71},.24)
      .set('.boom__exposure',{visibility:'hidden'},.95)
      .to({},{duration:.08});
  });
  section('boom-after',el=>{
    gsap.from('.boom--after .sort',{y:TS.typeOut(1),stagger:.13,ease:'power2.out',
      scrollTrigger:{trigger:'.boom--after .small',start:'top 94%',end:'center 78%',scrub:.2}});
    // Price first. The small change clicks into the raised column a beat later.
    gsap.timeline({defaults:{ease:'power3.out'},scrollTrigger:{
      trigger:'.parts',start:'top 95%',end:'bottom 82%',scrub:.26
    }})
      .from('.parts dd',{clipPath:'inset(0 100% 0 0)',stagger:.33,duration:.65},0)
      .from('.parts sup',{yPercent:76,stagger:.33,duration:.42},.29);
    gsap.from('.fender img',{yPercent:-12,ease:'none',scrollTrigger:{
      trigger:'.fender',start:'top bottom',end:'bottom top',scrub:true
    }});
  });
  section('rumors-out',el=>{
    gsap.from('.stature',{clipPath:'inset(0 100% 0 0)',ease:'power2.out',
      scrollTrigger:{trigger:el,start:'top 92%',end:'center 54%',scrub:.45}});
  });
  if(!TS.reduce)window.addEventListener('load',()=>{
    gsap.fromTo('.meter i',{yPercent:0,y:0},{yPercent:-80,y:0,ease:'power2.inOut',stagger:.07,
      scrollTrigger:{trigger:meter,start:'top 95%',end:'bottom 72%',scrub:.35}});
  });
})();

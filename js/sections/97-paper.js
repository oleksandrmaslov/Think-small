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
    const images=$$('.contrast-photo img',el);
    const tl=gsap.timeline({scrollTrigger:{trigger:$('.contrast-photo',el),start:'top bottom',end:'center 45%',scrub:.6}});
    tl.from(images[0],{scale:1.36,xPercent:-13,ease:'power2.out'},0)
      .from(images[1],{scale:1.36,xPercent:13,ease:'power2.out'},.07);
  });
  section('boom',el=>{
    gsap.from('.boom__sheet',{transformPerspective:1250,rotationY:53,rotation:12,yPercent:12,ease:'power2.out',
      scrollTrigger:{trigger:$('.boom__sheet',el),start:'top bottom',end:'center 68%',scrub:.65}});
  });
  section('boom-after',el=>{
    gsap.from('.price',{clipPath:'inset(-5% -12% 94% -12%)',yPercent:-12,ease:'power2.out',
      scrollTrigger:{trigger:el,start:'top 92%',end:'top 22%',scrub:.48}});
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

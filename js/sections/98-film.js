(() => {
  const {section,$}=TS;
  // This stretch is a photographic proof. Keep the GL model off the printed photographs.
  const strip=$('.details'), end=$('.small');
  TS.carZone(690, c=>{
    const top=strip.getBoundingClientRect().top;
    if(top>c.vh*1.35 || end.getBoundingClientRect().bottom<0)return null;
    return {x:c.vw*.5,y:top,w:240*c.u,yaw:0,reveal:0,weight:1};
  });
  section('bold',el=>{
    gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{trigger:el,start:'top top',end:'+=108%',pin:true,scrub:.4}})
      .from('.composition h2 em',{clipPath:'inset(0% 100% 0% 0%)',duration:.62},.16)
      .from('.composition .proof-car',{xPercent:105,duration:.7},0)
      .from('.composition p',{clipPath:'inset(0 0 100% 0)',duration:.36},.57)
      .from('.composition button',{clipPath:'inset(100% 0 0 0)',duration:.44},.51)
      .to({},{duration:.16});
  });
  if(TS.reduce)return;
  // Hold a photograph against the moving edge of its paper, then let it leave at reading speed.
  function registerCuts(){
    if(!$('.finale').parentElement.classList.contains('pin-spacer'))return;
    ScrollTrigger.removeEventListener('refresh',registerCuts);
    gsap.from('.details img',{yPercent:6,stagger:.09,ease:'power2.out',scrollTrigger:{trigger:strip,start:'top bottom',end:'top 30%',scrub:.38}});
    gsap.from('.details figure div',{clipPath:'inset(0% 0% 70% 0%)',stagger:.08,scrollTrigger:{trigger:strip,start:'top bottom',end:'top 30%',scrub:.32}});
    gsap.from('.wilt',{clipPath:'inset(0 0 0 76%)',ease:'power2.out',scrollTrigger:{trigger:'.wilt',start:'top 94%',end:'top 28%',scrub:.32}});
    // A masked crop opens out from the text column. Its lower edge becomes New York.
    gsap.from('.arrival',{marginLeft:'25.7%',marginRight:'1.4%',ease:'none',
      scrollTrigger:{trigger:$('.war-next').parentElement,start:'top bottom',end:'top top',scrub:true}});
    // Let each pinned spread linger beneath the leading edge of the next page.
    // The spacer remains the measuring surface so reverse scrolling matches the forward cut.
    const cuts=[
      ['hero','.stage',.27], ['horizon-line','.horizon-line__img',.22],
      ['war-next','.arrival-page',.25], ['parking','.parking__page',.22],
      ['bold','.composition',.22], ['success','.scale-ad',.25],
      ['small','.question',.24], ['lemon','.stage',.14], ['rumors','.tall',.3],
      ['shapes','.shapes-print',.23], ['finale','.stage',.35]
    ];
    for(const [name,target,drift] of cuts){
      const scene=$('[data-section="'+name+'"]');
      const surface=scene.parentElement;
      if(!surface.classList.contains('pin-spacer'))continue;
      gsap.to($(target,scene),{y:()=>innerHeight*drift,ease:'none',scrollTrigger:{
        trigger:surface,start:'bottom bottom',end:'bottom top',scrub:true,invalidateOnRefresh:true
      }});
    }
    requestAnimationFrame(()=>ScrollTrigger.refresh());
  }
  ScrollTrigger.addEventListener('refresh',registerCuts);
})();
